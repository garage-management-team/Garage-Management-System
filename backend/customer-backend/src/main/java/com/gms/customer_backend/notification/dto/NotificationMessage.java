package com.gms.customer_backend.notification.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.UUID;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class NotificationMessage {

    private UUID notificationId;

    private UUID bookingId;

    private UUID customerId;

    private NotificationType type;

    private String title;

    private String message;

    private LocalDateTime timestamp;
}