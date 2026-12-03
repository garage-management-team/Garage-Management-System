package com.gms.customer_backend.kafka.consumer;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.gms.customer_backend.booking.kafka.event.BookingStatusEvent;
import com.gms.customer_backend.notification.dto.NotificationMessage;
import com.gms.customer_backend.notification.service.NotificationService;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class NotificationEventConsumer {

    private final ObjectMapper objectMapper;
    private final NotificationService notificationService;

    @KafkaListener(
            topics = {
                    "booking.pending",
                    "booking.confirmed",
                    "booking.rejected"
            },
            groupId = "notification-service-group"
    )
    public void consumeBookingStatus(String message) {

        try {

            log.info("Received booking notification event: {}", message);

            // Convert JSON into BookingStatusEvent
            BookingStatusEvent event =
                    objectMapper.readValue(
                            message,
                            BookingStatusEvent.class
                    );

            // Generate notification
            NotificationMessage notification =
                    notificationService.createNotification(event);

            if (notification != null) {
                notificationService.sendNotification(notification);
            }

        } catch (Exception exception) {

            log.error(
                    "Failed to process notification event: {}",
                    message,
                    exception
            );

            throw new RuntimeException(
                    "Failed to process notification event",
                    exception
            );
        }
    }
}