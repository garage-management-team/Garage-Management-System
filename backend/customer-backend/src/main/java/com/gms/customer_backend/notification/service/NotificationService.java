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

        String status = event.status() == null
                ? ""
                : event.status().trim().toUpperCase();

        switch (status) {

            case "PENDING" -> {
                type = "PENDING";
                title = "Booking Pending";
                message = "Your booking is waiting for manager approval.";
            }

            case "ACCEPTED", "ACCEPT","CONFIRMED" -> {
                type = "ACCEPT";
                title = "Booking Accepted";
                message = "Your booking has been accepted!";
            }

            case "REJECTED", "REJECT" -> {
                type = "REJECT";
                title = "Booking Rejected";
                message = "Your booking has been rejected.";

                if (event.rejectionReason() != null &&
                        !event.rejectionReason().isBlank()) {
                    message += " Reason: " + event.rejectionReason();
                }
            }

            default -> throw new IllegalArgumentException(
                    "Unsupported booking status: " + event.status()
            );
        }

        NotificationMessage notification = NotificationMessage.builder()
                .bookingId(event.bookingId())
                .customerId(event.customerId())
                .type(type)
                .title(title)
                .message(message)
                .timestamp(LocalDateTime.now())
                .build();

        log.info("Created notification: type={}, bookingId={}, customerId={}",
                type, event.bookingId(), event.customerId());

        return notification;
    }

    public void sendNotification(NotificationMessage notification) {

        String customerId = notification.getCustomerId().toString();

        log.info("Sending notification to customer: {}", customerId);

        messagingTemplate.convertAndSendToUser(
                customerId,
                "/queue/notifications",
                notification
        );

        log.info("Notification sent successfully to customer: {}", customerId);
    }
}