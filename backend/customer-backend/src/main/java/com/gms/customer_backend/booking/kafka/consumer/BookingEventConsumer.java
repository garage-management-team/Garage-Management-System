package com.gms.customer_backend.booking.kafka.consumer;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.gms.customer_backend.booking.kafka.event.BookingStatusEvent;
import com.gms.customer_backend.booking.service.BookingService;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class BookingEventConsumer {

    private final ObjectMapper objectMapper;
    private final BookingService bookingService;

    // ==========================================
    // PENDING BOOKING
    // ==========================================

    @KafkaListener(
            topics = "booking.pending",
            groupId = "customer-booking-status-group"
    )
    public void consumePendingBooking(String message) {

        log.info("Received booking.pending event: {}", message);

        processBookingStatus(message);
    }


    // ==========================================
    // CONFIRMED BOOKING
    // ==========================================

    @KafkaListener(
            topics = "booking.confirmed",
            groupId = "customer-booking-status-group"
    )
    public void consumeConfirmedBooking(String message) {

        log.info("Received booking.confirmed event: {}", message);

        processBookingStatus(message);
    }


    // ==========================================
    // REJECTED BOOKING
    // ==========================================

    @KafkaListener(
            topics = "booking.rejected",
            groupId = "customer-booking-status-group"
    )
    public void consumeRejectedBooking(String message) {

        log.info("Received booking.rejected event: {}", message);

        processBookingStatus(message);
    }


    // ==========================================
    // COMMON EVENT PROCESSING
    // ==========================================

    private void processBookingStatus(String message) {

        try {

            // Convert JSON string into BookingStatusEvent
            BookingStatusEvent event =
                    objectMapper.readValue(
                            message,
                            BookingStatusEvent.class
                    );

            log.info(
                    "Processing booking status. Booking ID: {}, Status: {}",
                    event.bookingId(),
                    event.status()
            );

            // Update Customer Database
            bookingService.updateBookingStatus(event);

        } catch (Exception exception) {

            log.error(
                    "Failed to process booking status event: {}",
                    message,
                    exception
            );

            throw new RuntimeException(
                    "Failed to process booking status event",
                    exception
            );
        }
    }
}