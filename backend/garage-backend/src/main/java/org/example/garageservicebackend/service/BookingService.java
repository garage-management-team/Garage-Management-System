package org.example.garageservicebackend.service;

import org.example.garageservicebackend.dto.response.BookingResponseDTO;
import org.example.garageservicebackend.entity.Booking;
import org.example.garageservicebackend.entity.Booking.BookingStatus;
import org.example.garageservicebackend.entity.ServiceSlot;
import org.example.garageservicebackend.event.BookingEventProducer;
import org.example.garageservicebackend.event.BookingRequestedEvent;
import org.example.garageservicebackend.event.BookingStatusEvent;
import org.example.garageservicebackend.mapper.BookingEventMapper;
import org.example.garageservicebackend.mapper.BookingMapper;
import org.example.garageservicebackend.repository.BookingRepository;
import org.example.garageservicebackend.repository.ServiceSlotRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.example.garageservicebackend.repository.BookingStaffAssignmentRepository;
import org.example.garageservicebackend.service.CustomerInformationService;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class BookingService {

    private final BookingRepository bookingRepository;
    private final ServiceSlotRepository serviceSlotRepository;
    private final BookingEventProducer bookingEventProducer;
    private final BookingMapper bookingMapper;
    private final BookingEventMapper bookingEventMapper;
    private final BookingStaffAssignmentRepository assignmentRepository;
    private final CustomerInformationService customerInformationService;

    public BookingService(
            BookingRepository bookingRepository,
            ServiceSlotRepository serviceSlotRepository,
            BookingEventProducer bookingEventProducer,
            BookingMapper bookingMapper,
            BookingEventMapper bookingEventMapper,
            BookingStaffAssignmentRepository assignmentRepository,
            CustomerInformationService customerInformationService
    ) {
        this.bookingRepository = bookingRepository;
        this.serviceSlotRepository = serviceSlotRepository;
        this.bookingEventProducer = bookingEventProducer;
        this.bookingMapper = bookingMapper;
        this.bookingEventMapper = bookingEventMapper;
        this.assignmentRepository = assignmentRepository;
        this.customerInformationService = customerInformationService;
    }

    /**
     * Processes a booking request received through Kafka.
     */
    @Transactional
    public Booking processBookingRequest(BookingRequestedEvent event) {

        // Check whether this booking has already been processed.
        if (bookingRepository.existsById(event.getBookingId())) {
            return bookingRepository.findById(event.getBookingId())
                    .orElseThrow();
        }

        // Retrieve and lock the requested service slot.
        ServiceSlot slot = serviceSlotRepository.findByIdWithLock(event.getSlotId())
                .orElseThrow(() ->
                        new IllegalArgumentException("Requested service slot does not exist"));

        // Check again after acquiring the lock to prevent duplicate processing.
        if (bookingRepository.existsById(event.getBookingId())) {
            return bookingRepository.findById(event.getBookingId())
                    .orElseThrow();
        }

        // Create the booking using the ID received from Customer Backend.
        Booking booking = new Booking();

        booking.setBookingId(event.getBookingId());
        booking.setSlot(slot);
        booking.setCustomerNote(event.getCustomerNote());
        booking.setCustomerId(event.getCustomerId());
        booking.setVehicleId(event.getVehicleId());

        OffsetDateTime now = OffsetDateTime.now();

        booking.setCreatedAt(now);
        booking.setUpdatedAt(now);

        // Validate slot availability and vehicle capacity.
        if (!slot.isActive()) {

            booking.setBookingStatus(BookingStatus.REJECTED);
            booking.setRejectionReason(
                    "The requested service slot is inactive"
            );

        } else {

            long currentBookings =
                    bookingRepository.countBySlotSlotIdAndBookingStatusIn(
                            slot.getSlotId(),
                            List.of(
                                    BookingStatus.PENDING,
                                    BookingStatus.CONFIRMED
                            )
                    );

            if (currentBookings >= slot.getVehicleCapacity()) {

                booking.setBookingStatus(BookingStatus.REJECTED);
                booking.setRejectionReason(
                        "The requested service slot has reached its vehicle capacity"
                );

            } else {

                booking.setBookingStatus(BookingStatus.PENDING);
                booking.setRejectionReason(null);
            }
        }

        // Save the booking in the database.
        Booking savedBooking = bookingRepository.save(booking);

        // Publish the booking status event to Kafka.
        BookingStatusEvent statusEvent =
                bookingEventMapper.toStatusEvent(savedBooking);

        bookingEventProducer.publishBookingStatus(statusEvent);

        return savedBooking;
    }

    /**
     * Retrieves all bookings.
     */
    @Transactional(readOnly = true)
    public List<BookingResponseDTO> getAllBookings(
            BookingStatus status,
            UUID serviceTypeId
    ) {
        List<Booking> bookings;

        if (status != null && serviceTypeId != null) {

            bookings = bookingRepository
                    .findByBookingStatusAndSlot_ServiceType_ServiceTypeId(
                            status,
                            serviceTypeId
                    );

        } else if (status != null) {

            bookings = bookingRepository.findByBookingStatus(status);

        } else if (serviceTypeId != null) {

            bookings = bookingRepository
                    .findBySlot_ServiceType_ServiceTypeId(serviceTypeId);

        } else {

            bookings = bookingRepository.findAll();
        }

        return bookings.stream()
                .map(bookingMapper::toResponseDTO)
                .toList();
    }

    /**
     * Retrieves a booking using its ID.
     */
    @Transactional(readOnly = true)
    public BookingResponseDTO getBookingById(UUID bookingId) {

        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Booking not found with ID: " + bookingId
                        ));

        // Get customer and vehicle details through gRPC
        CustomerInformationService.CustomerVehicleDetailsDTO details =
                customerInformationService.getCustomerAndVehicleDetails(
                        booking.getCustomerId(),
                        booking.getVehicleId()
                );

        // Use BookingMapper to map the complete booking response
        return bookingMapper.toResponseDTO(
                booking,
                details.customer(),
                details.vehicle()
        );
    }

    /**
     * Confirms a pending booking.
     */
    @Transactional
    public BookingResponseDTO confirmBooking(UUID bookingId) {

        Booking booking = bookingRepository.findBookingByIdWithLock(bookingId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Booking not found with ID: " + bookingId
                        ));

        if (booking.getBookingStatus() != BookingStatus.PENDING) {
            throw new IllegalStateException(
                    "Only pending bookings can be confirmed"
            );
        }

        if (!assignmentRepository.existsByBookingBookingId(bookingId)) {
            throw new IllegalStateException(
                    "Cannot confirm booking without assigning a staff member"
            );
        }

        booking.setBookingStatus(BookingStatus.CONFIRMED);
        booking.setRejectionReason(null);
        booking.setUpdatedAt(OffsetDateTime.now());

        Booking updatedBooking = bookingRepository.save(booking);

        // Notify Customer Backend about the confirmed booking.
        BookingStatusEvent statusEvent =
                bookingEventMapper.toStatusEvent(updatedBooking);

        bookingEventProducer.publishBookingStatus(statusEvent);

        return bookingMapper.toResponseDTO(updatedBooking);
    }

    /**
     * Rejects a pending booking with a reason.
     */
    @Transactional
    public BookingResponseDTO rejectBooking(
            UUID bookingId,
            String rejectionReason
    ) {

        if (rejectionReason == null || rejectionReason.isBlank()) {
            throw new IllegalArgumentException(
                    "Rejection reason is required"
            );
        }

        Booking booking = bookingRepository.findBookingByIdWithLock(bookingId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Booking not found with ID: " + bookingId
                        ));

        if (booking.getBookingStatus() != BookingStatus.PENDING) {
            throw new IllegalStateException(
                    "Only pending bookings can be rejected"
            );
        }

        booking.setBookingStatus(BookingStatus.REJECTED);
        booking.setRejectionReason(rejectionReason);
        booking.setUpdatedAt(OffsetDateTime.now());

        Booking updatedBooking = bookingRepository.save(booking);

        // Notify Customer Backend about the rejected booking.
        BookingStatusEvent statusEvent =
                bookingEventMapper.toStatusEvent(updatedBooking);

        bookingEventProducer.publishBookingStatus(statusEvent);

        return bookingMapper.toResponseDTO(updatedBooking);
    }


}