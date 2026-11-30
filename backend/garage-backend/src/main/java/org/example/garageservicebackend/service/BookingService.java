package org.example.garageservicebackend.service;

import org.example.garageservicebackend.entity.Booking;
import org.example.garageservicebackend.entity.Booking.BookingStatus;
import org.example.garageservicebackend.entity.ServiceSlot;
import org.example.garageservicebackend.event.BookingRequestedEvent;
import org.example.garageservicebackend.repository.BookingRepository;
import org.example.garageservicebackend.repository.ServiceSlotRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.example.garageservicebackend.event.BookingEventProducer;
import org.example.garageservicebackend.event.BookingStatusEvent;

import java.time.OffsetDateTime;
import java.util.List;

@Service
public class BookingService {

    private final BookingRepository bookingRepository;
    private final ServiceSlotRepository serviceSlotRepository;
    private final BookingEventProducer bookingEventProducer;

    public BookingService(
            BookingRepository bookingRepository,
            ServiceSlotRepository serviceSlotRepository,
            BookingEventProducer bookingEventProducer
    ) {
        this.bookingRepository = bookingRepository;
        this.serviceSlotRepository = serviceSlotRepository;
        this.bookingEventProducer = bookingEventProducer;
    }
    @Transactional
    public Booking processBookingRequest(BookingRequestedEvent event) {

        // 1. Check whether this booking has already been processed
        if (bookingRepository.existsById(event.getBookingId())) {
            return bookingRepository.findById(event.getBookingId())
                    .orElseThrow();
        }

        // 2. Retrieve and lock the requested service slot
        ServiceSlot slot = serviceSlotRepository
                .findByIdWithLock(event.getSlotId())
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Requested service slot does not exist"
                        )
                );

        // 3. Check again for duplicate booking after acquiring the lock
        if (bookingRepository.existsById(event.getBookingId())) {
            return bookingRepository.findById(event.getBookingId())
                    .orElseThrow();
        }

        // 4. Create a new booking
        Booking booking = new Booking();

        booking.setBookingId(event.getBookingId());
        booking.setSlot(slot);
        booking.setCustomerId(event.getCustomerId());
        booking.setVehicleId(event.getVehicleId());

        OffsetDateTime now = OffsetDateTime.now();

        booking.setCreatedAt(now);
        booking.setUpdatedAt(now);

        // 5. Check whether the service slot is active
        if (!slot.isActive()) {

            booking.setBookingStatus(BookingStatus.REJECTED);
            booking.setRejectionReason("The requested service slot is inactive");

        } else {

            // 6. Count existing active bookings
            long currentBookings = bookingRepository
                    .countBySlotSlotIdAndBookingStatusIn(
                            slot.getSlotId(),
                            List.of(
                                    BookingStatus.PENDING,
                                    BookingStatus.CONFIRMED
                            )
                    );

            // 7. Check vehicle capacity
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

        // 8. Save the booking
        // 8. Save the booking
        Booking savedBooking = bookingRepository.save(booking);

// 9. Create the booking status event
        BookingStatusEvent statusEvent = new BookingStatusEvent(
                savedBooking.getBookingId(),
                savedBooking.getCustomerId(),
                savedBooking.getVehicleId(),
                savedBooking.getSlot().getSlotId(),
                savedBooking.getBookingStatus(),
                savedBooking.getRejectionReason()
        );

// 10. Publish the event to Kafka
        bookingEventProducer.publishBookingStatus(statusEvent);

        return savedBooking;
    }
}