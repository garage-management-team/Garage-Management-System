package org.example.garageservicebackend.event;

import org.example.garageservicebackend.service.BookingService;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Component
public class BookingEventConsumer {

    private final BookingService bookingService;

    public BookingEventConsumer(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @KafkaListener(
            topics = "booking.requested",
            groupId = "garage-booking-group"
    )
    public void consumeBookingRequest(BookingRequestedEvent event) {

        bookingService.processBookingRequest(event);
    }
}