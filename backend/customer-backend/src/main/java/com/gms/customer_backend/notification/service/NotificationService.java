package com.gms.customer_backend.notification.service;

import com.gms.customer_backend.booking.kafka.event.BookingStatusEvent;
import com.gms.customer_backend.notification.dto.NotificationMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
public class NotificationService {

    private static final Logger log =
            LoggerFactory.getLogger(NotificationService.class);

    private final SimpMessagingTemplate messagingTemplate;

    public NotificationService(SimpMessagingTemplate messagingTemplate) {
        this.messagingTemplate = messagingTemplate;
    }

    public NotificationMessage createNotification(BookingStatusEvent event) {

        String type;
        String title;
        String message;

        switch (event.status().toUpperCase()) {

            case "PENDING" -> {
                type = "BOOKING_PENDING";
                title = "Booking Request Received";
                message = "Your booking request has been received and is waiting for approval.";
            }

            case "CONFIRMED" -> {
                type = "BOOKING_CONFIRMED";
                title = "Booking Confirmed";
                message = "Good news! Your booking has been confirmed.";
            }

            case "REJECTED" -> {
                type = "BOOKING_REJECTED";
                title = "Booking Rejected";
                message = "Sorry, your booking request has been rejected.";

                if (event.rejectionReason() != null &&
                        !event.rejectionReason().isBlank()) {
                    message += " Reason: " + event.rejectionReason();
                }
            }

            default -> throw new IllegalArgumentException(
                    "Unsupported booking status: " + event.status()
            );
        }

        return NotificationMessage.builder()
                .bookingId(event.bookingId())
                .customerId(event.customerId())
                .type(type)
                .title(title)
                .message(message)
                .timestamp(LocalDateTime.now())
                .build();
    }

    public void sendNotification(NotificationMessage notification) {

        String customerId = notification.getCustomerId().toString();

        messagingTemplate.convertAndSendToUser(
                customerId,
                "/queue/notifications",
                notification
        );

        log.info("Notification sent to customer: {}", customerId);
    }
}
