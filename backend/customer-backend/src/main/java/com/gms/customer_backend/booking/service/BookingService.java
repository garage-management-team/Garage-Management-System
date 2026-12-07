package com.gms.customer_backend.booking.service;

import com.gms.customer_backend.booking.kafka.event.BookingCreatedEvent;
import com.gms.customer_backend.booking.kafka.event.BookingStatusEvent;
import com.gms.customer_backend.booking.kafka.producer.BookingKafkaProducer;
import com.gms.customer_backend.booking.dto.request.BookingCreateRequest;
import com.gms.customer_backend.booking.dto.response.BookingResponse;
import com.gms.customer_backend.booking.entity.Booking;
import com.gms.customer_backend.booking.entity.BookingStatus;
import com.gms.customer_backend.booking.repository.BookingRepository;
import com.gms.customer_backend.customer.entity.Customer;
import com.gms.customer_backend.customer.repository.CustomerRepository;
import com.gms.customer_backend.booking.dto.request.AvailableSlotRequest;
import com.gms.customer_backend.booking.dto.response.AvailableSlotResponse;
import com.gms.customer_backend.vehicle.entity.Vehicle;
import com.gms.customer_backend.vehicle.repository.VehicleRepository;
import com.gms.customer_backend.booking.grpc.GarageAvailabilityGrpcClient;
import com.gms.customer_backend.booking.dto.response.GarageServiceResponse;
import com.gms.customer_backend.booking.grpc.GarageServicesGrpcClient;
import lombok.RequiredArgsConstructor;
import com.gms.customer_backend.booking.dto.response.UpcomingServiceResponse;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import java.time.temporal.ChronoUnit;

@Service
@RequiredArgsConstructor
public class BookingService {

    private final VehicleRepository vehicleRepository;
    private final GarageAvailabilityGrpcClient garageAvailabilityGrpcClient;
    private final GarageServicesGrpcClient garageServicesGrpcClient;
    private final BookingRepository bookingRepository;
    private final CustomerRepository customerRepository;
    private final BookingKafkaProducer bookingKafkaProducer;

    @Transactional(readOnly = true)
    public List<AvailableSlotResponse> getAvailableSlots(
            UUID customerId,
            AvailableSlotRequest request
    ) {

        // 1. Validate vehicle ownership
        Vehicle vehicle = vehicleRepository
                .findByVehicleIdAndCustomer_CustomerId(
                        request.getVehicleId(),
                        customerId
                )
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Vehicle not found for this customer"
                        )
                );

        // 2. Request available slots from Garage Backend using gRPC
        return garageAvailabilityGrpcClient.getAvailableSlots(
                request.getServiceId(),
                request.getDate()
        );
    }

    public List<GarageServiceResponse> getActiveServices() {
        return garageServicesGrpcClient.getActiveServices();
    }

    //Booking Creation

    @Transactional
    public BookingResponse createBooking(
            UUID customerId,
            BookingCreateRequest request) {

        // 1. Find customer
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() ->
                        new RuntimeException("Customer not found"));

        // 2. Verify vehicle ownership
        Vehicle vehicle = vehicleRepository
                .findByVehicleIdAndCustomer_CustomerId(
                        request.getVehicleId(),
                        customerId
                )
                .orElseThrow(() ->
                        new RuntimeException(
                                "Vehicle not found or does not belong to this customer"));

        // 3. Retrieve active services through gRPC
        GarageServiceResponse garageService =
                garageServicesGrpcClient.getActiveServices()
                        .stream()
                        .filter(service ->
                                service.getServiceId()
                                        .equals(request.getServiceId()))
                        .findFirst()
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Selected garage service not found or inactive"));


        // Validate selected booking slot
        AvailableSlotResponse availableSlot =
                validateBookingSlot(request);


        // 4. Create booking entity
        Booking booking = new Booking();

        booking.setCustomer(customer);
        booking.setVehicle(vehicle);

        booking.setServiceId(garageService.getServiceId());
        booking.setServiceName(garageService.getServiceName());

        booking.setGarageSlotId(availableSlot.getSlotId());

        booking.setBookingDate(availableSlot.getDate());
        booking.setStartTime(availableSlot.getStartTime());
        booking.setEndTime(availableSlot.getEndTime());

        booking.setCustomerNote(request.getCustomerNote());

        // Initial booking status
        booking.setStatus(BookingStatus.PROCESSING);

        // 5. Save booking in Customer Database
        Booking savedBooking = bookingRepository.save(booking);


        // 6. Create Kafka event
        BookingCreatedEvent event = new BookingCreatedEvent(
                savedBooking.getBookingId(),
                savedBooking.getCustomer().getCustomerId(),
                savedBooking.getVehicle().getVehicleId(),
                savedBooking.getGarageSlotId(),
                savedBooking.getCustomerNote()
        );

// 7. Publish booking request to Kafka
        bookingKafkaProducer.sendBookingRequest(event);

        // 8. Return response
                return mapToResponse(savedBooking);
    }

    private BookingResponse mapToResponse(Booking booking) {

        return new BookingResponse(
                booking.getBookingId(),
                booking.getVehicle().getVehicleId(),
                booking.getServiceId(),
                booking.getServiceName(),
                booking.getGarageSlotId(),
                booking.getBookingDate(),
                booking.getNextServiceDate(),
                booking.getStartTime(),
                booking.getEndTime(),
                booking.getStatus(),
                booking.getCustomerNote(),
                booking.getRejectionReason(),
                booking.getCancellationReason(),
                booking.getCreatedAt(),
                booking.getUpdatedAt()
        );
    }

    private AvailableSlotResponse validateBookingSlot(
            BookingCreateRequest request) {

        // Retrieve available slots from Garage Backend using gRPC
        List<AvailableSlotResponse> availableSlots =
                garageAvailabilityGrpcClient.getAvailableSlots(
                        request.getServiceId(),
                        request.getBookingDate()
                );

        // Find the slot selected by the customer
        return availableSlots.stream()
                .filter(slot ->
                        slot.getSlotId().equals(request.getSlotId())
                )
                .filter(slot ->
                        slot.getServiceId().equals(request.getServiceId())
                )
                .filter(slot ->
                        slot.getDate().equals(request.getBookingDate())
                )
                .filter(slot ->
                        slot.getStartTime().equals(request.getStartTime())
                )
                .filter(slot ->
                        slot.getEndTime().equals(request.getEndTime())
                )
                .filter(slot ->
                        slot.getAvailableCapacity() != null
                                && slot.getAvailableCapacity() > 0
                )
                .findFirst()
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Selected booking slot is unavailable or invalid."
                        )
                );
    }


    // ==========================================
    // UPDATE BOOKING STATUS FROM GARAGE BACKEND
    // ==========================================

    @Transactional
    public void updateBookingStatus(BookingStatusEvent event) {

        // 1. Find booking using common booking ID
        Booking booking = bookingRepository.findById(event.bookingId())
                .orElseThrow(() ->
                        new RuntimeException(
                                "Booking not found: " + event.bookingId()
                        )
                );

        // 2. Verify event belongs to the existing booking
        if (!booking.getCustomer().getCustomerId()
                .equals(event.customerId())) {
            throw new IllegalArgumentException(
                    "Customer ID does not match booking"
            );
        }

        if (!booking.getVehicle().getVehicleId()
                .equals(event.vehicleId())) {
            throw new IllegalArgumentException(
                    "Vehicle ID does not match booking"
            );
        }

        if (!booking.getGarageSlotId().equals(event.slotId())) {
            throw new IllegalArgumentException(
                    "Slot ID does not match booking"
            );
        }

        // 3. Map Garage Backend status to Customer Backend status
        BookingStatus customerStatus = switch (
                event.status().toUpperCase()
                ) {
            case "PENDING" -> BookingStatus.PENDING;

            case "CONFIRMED" -> BookingStatus.ACCEPT;

            case "REJECTED" -> BookingStatus.REJECT;

            default -> throw new IllegalArgumentException(
                    "Unknown booking status: " + event.status()
            );
        };

        // 4. Update booking status
        booking.setStatus(customerStatus);


        // 5. Calculate or clear next service date
        if (customerStatus == BookingStatus.ACCEPT) {

            Vehicle vehicle = booking.getVehicle();

            Integer intervalDays = vehicle.getServiceIntervalDays();

            if (intervalDays == null || intervalDays <= 0) {
                throw new IllegalStateException(
                        "Service interval is not configured for vehicle: "
                                + vehicle.getVehicleId()
                );
            }

            LocalDate nextServiceDate =
                    booking.getBookingDate().plusDays(intervalDays);

            booking.setNextServiceDate(nextServiceDate);

            booking.setRejectionReason(null);

        } else if (customerStatus == BookingStatus.REJECT) {

            // If previously accepted, remove the calculated date
            booking.setNextServiceDate(null);

            booking.setRejectionReason(event.rejectionReason());
        }

        // 6. Save updated booking
        bookingRepository.save(booking);

        System.out.println(
                "Booking status updated successfully. Booking ID: "
                        + booking.getBookingId()
                        + ", Status: "
                        + booking.getStatus()
        );
    }

    // Get all bookings belonging to a customer
    @Transactional(readOnly = true)
    public List<BookingResponse> getMyBookings(UUID customerId) {

        List<Booking> bookings =
                bookingRepository.findAllByCustomer_CustomerId(customerId);

        return bookings.stream()
                .map(this::mapToResponse)
                .toList();
    }

    // Get upcoming vehicle services for Dashboard
    @Transactional(readOnly = true)
    public List<UpcomingServiceResponse> getUpcomingServices(UUID customerId) {

        LocalDate today = LocalDate.now();

        LocalDate reminderEndDate = today.plusDays(7);

        List<Booking> bookings =
                bookingRepository
                        .findAllByCustomer_CustomerIdAndStatusAndNextServiceDateBetweenOrderByNextServiceDateAsc(
                                customerId,
                                BookingStatus.ACCEPT,
                                today,
                                reminderEndDate
                        );

        return bookings.stream()
                .map(booking -> {

                    Vehicle vehicle = booking.getVehicle();

                    return new UpcomingServiceResponse(
                            booking.getBookingId(),
                            vehicle.getVehicleId(),
                            vehicle.getRegistrationNumber(),
                            vehicle.getBrand(),
                            vehicle.getModel(),
                            booking.getServiceName(),
                            booking.getBookingDate(),
                            booking.getNextServiceDate(),
                            ChronoUnit.DAYS.between(
                                    today,
                                    booking.getNextServiceDate()
                            )
                    );
                })
                .toList();
    }

    @Transactional
    public void recalculateNextServiceDatesForVehicle(
            UUID vehicleId,
            Integer serviceIntervalDays
    ) {
        List<Booking> acceptedBookings =
                bookingRepository.findAllByVehicle_VehicleIdAndStatus(
                        vehicleId,
                        BookingStatus.ACCEPT
                );

        acceptedBookings.forEach(booking ->
                booking.setNextServiceDate(
                        booking.getBookingDate().plusDays(serviceIntervalDays)
                )
        );

        bookingRepository.saveAll(acceptedBookings);
    }


    // Get a specific booking belonging to the authenticated customer
    @Transactional(readOnly = true)
    public BookingResponse getBookingDetails(
            UUID customerId,
            UUID bookingId
    ) {
        Booking booking = bookingRepository
                .findByBookingIdAndCustomer_CustomerId(
                        bookingId,
                        customerId
                )
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Booking not found for this customer"
                        )
                );

        return mapToResponse(booking);
    }

}