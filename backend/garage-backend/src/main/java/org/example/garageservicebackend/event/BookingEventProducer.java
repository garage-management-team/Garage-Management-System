package org.example.garageservicebackend.event;

import lombok.extern.slf4j.Slf4j;
import org.example.garageservicebackend.entity.Booking.BookingStatus;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;

@Component
@Slf4j
public class BookingEventProducer {

    private static final String PENDING_TOPIC = "booking.pending";
    private static final String CONFIRMED_TOPIC = "booking.confirmed";
    private static final String REJECTED_TOPIC = "booking.rejected";

    private final KafkaTemplate<String, BookingStatusEvent> kafkaTemplate;

    public BookingEventProducer(
            KafkaTemplate<String, BookingStatusEvent> kafkaTemplate
    ) {
        this.kafkaTemplate = kafkaTemplate;
    }

    public void publishBookingStatus(BookingStatusEvent event) {

        String topic = switch (event.getStatus()) {
            case PENDING -> PENDING_TOPIC;
            case CONFIRMED -> CONFIRMED_TOPIC;
            case REJECTED -> REJECTED_TOPIC;
        };

        kafkaTemplate.send(
                topic,
                event.getBookingId().toString(),
                event
        ).whenComplete((result, exception) -> {

            if (exception == null) {
                log.info(
                        "Successfully published booking status. Topic: {}, Booking ID: {}",
                        topic,
                        event.getBookingId()
                );
            } else {
                log.error(
                        "Failed to publish booking status. Topic: {}, Booking ID: {}",
                        topic,
                        event.getBookingId(),
                        exception
                );
            }
        });
    }
}