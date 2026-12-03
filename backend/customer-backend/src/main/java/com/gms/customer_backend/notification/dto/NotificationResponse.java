package com.gms.customer_backend.notification.dto;

import com.gms.customer_backend.notification.dto.NotificationType;
import lombok.Builder;
import lombok.Getter;

import java.time.OffsetDateTime;
import java.util.UUID;

@Getter
@Builder
public class NotificationResponse {

    private UUID notificationId;

    private UUID bookingId;

    private NotificationType type;

    private String title;

    private String message;

    private Boolean isRead;

    private OffsetDateTime createdAt;

    private OffsetDateTime readAt;
}