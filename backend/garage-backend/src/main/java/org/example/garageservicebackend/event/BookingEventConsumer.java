package org.example.garageservicebackend.event;

import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Component
public class BookingEventConsumer {

    @KafkaListener(
            topics = "booking.requested",
            groupId = "garage-booking-group"
    )
    public void consumeBookingRequest(BookingRequestedEvent event) {

        System.out.println("Received booking request: "
                + event.getBookingId());
    }
}