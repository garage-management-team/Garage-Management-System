package com.gms.customer_backend.notification.service;

import com.gms.customer_backend.booking.kafka.event.BookingStatusEvent;
import com.gms.customer_backend.notification.dto.NotificationMessage;
import com.gms.customer_backend.notification.dto.NotificationType;
import com.gms.customer_backend.notification.repository.NotificationRepository;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.gms.customer_backend.notification.dto.NotificationResponse;
import com.gms.customer_backend.notification.entity.NotificationEntity;

import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.UUID;


import java.time.LocalDateTime;
import java.time.ZoneOffset;

@Service
public class NotificationService {

    private static final Logger log =
            LoggerFactory.getLogger(NotificationService.class);

    private final SimpMessagingTemplate messagingTemplate;
    private final NotificationRepository notificationRepository;

    public NotificationService(
            SimpMessagingTemplate messagingTemplate,
            NotificationRepository notificationRepository) {

        this.messagingTemplate = messagingTemplate;
        this.notificationRepository = notificationRepository;
    }

    @Transactional
    public NotificationMessage createNotification(BookingStatusEvent event) {

        NotificationType type;
        String title;
        String message;

        String status = event.status() == null
                ? ""
                : event.status().trim().toUpperCase();

        switch (status) {

            case "PENDING" -> {
                type = NotificationType.PENDING;
                title = "Booking Pending";
                message = "Your booking is waiting for manager approval.";
            }

            case "ACCEPTED", "ACCEPT", "CONFIRMED" -> {
                type = NotificationType.ACCEPT;
                title = "Booking Accepted";
                message = "Your booking has been accepted!";
            }

            case "REJECTED", "REJECT" -> {
                type = NotificationType.REJECT;
                title = "Booking Rejected";
                message = "Your booking has been rejected.";

                if (event.rejectionReason() != null
                        && !event.rejectionReason().isBlank()) {

                    message += " Reason: " + event.rejectionReason();
                }
            }

            default -> throw new IllegalArgumentException(
                    "Unsupported booking status: " + event.status()
            );
        }

        // Insert notification into PostgreSQL
        int inserted = notificationRepository.insertIfNotExists(
                event.customerId(),
                event.bookingId(),
                type.name(),
                title,
                message
        );

        // Prevent duplicate notification
        if (inserted == 0) {
            log.info(
                    "Duplicate notification skipped: bookingId={}, type={}",
                    event.bookingId(),
                    type
            );

            return null;
        }

        // Retrieve the saved notification
        NotificationEntity savedNotification =
                notificationRepository
                        .findByBookingIdAndNotificationType(
                                event.bookingId(),
                                type
                        )
                        .orElseThrow(() -> new IllegalStateException(
                                "Saved notification could not be retrieved"
                        ));

        log.info(
                "Notification saved: notificationId={}, bookingId={}",
                savedNotification.getNotificationId(),
                savedNotification.getBookingId()
        );

        // Return WebSocket notification using database values
        return NotificationMessage.builder()
                .notificationId(savedNotification.getNotificationId())
                .bookingId(savedNotification.getBookingId())
                .customerId(savedNotification.getCustomerId())
                .type(savedNotification.getNotificationType())
                .title(savedNotification.getTitle())
                .message(savedNotification.getMessage())
                .timestamp(savedNotification.getCreatedAt().toLocalDateTime())
                .build();
    }

    public void sendNotification(NotificationMessage notification) {

        if (notification == null) {
            return;
        }

        String customerId = notification.getCustomerId().toString();

        log.info("Sending notification to customer: {}", customerId);

        messagingTemplate.convertAndSendToUser(
                customerId,
                "/queue/notifications",
                notification
        );

        log.info(
                "Notification sent successfully to customer: {}",
                customerId
        );
    }
    // Get all notifications for a customer
    public List<NotificationResponse> getNotifications(UUID customerId) {

        return notificationRepository
                .findByCustomerIdOrderByCreatedAtDesc(customerId)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // Get unread notification count
    public long getUnreadCount(UUID customerId) {

        return notificationRepository
                .countByCustomerIdAndIsReadFalse(customerId);
    }

    // Mark one notification as read
    @Transactional
    public boolean markAsRead(UUID notificationId, UUID customerId) {

        int updated = notificationRepository.markAsRead(
                notificationId,
                customerId,
                OffsetDateTime.now(ZoneOffset.UTC)
        );

        return updated > 0;
    }

    // Mark all notifications as read
    @Transactional
    public int markAllAsRead(UUID customerId) {

        return notificationRepository.markAllAsRead(
                customerId,
                OffsetDateTime.now(ZoneOffset.UTC)
        );
    }

    // Convert database entity into response DTO
    private NotificationResponse mapToResponse(NotificationEntity entity) {

        return NotificationResponse.builder()
                .notificationId(entity.getNotificationId())
                .bookingId(entity.getBookingId())
                .type(entity.getNotificationType())
                .title(entity.getTitle())
                .message(entity.getMessage())
                .isRead(entity.getIsRead())
                .createdAt(entity.getCreatedAt())
                .readAt(entity.getReadAt())
                .build();
    }


}