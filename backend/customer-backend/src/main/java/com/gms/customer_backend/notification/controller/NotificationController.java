package com.gms.customer_backend.notification.controller;

import com.gms.customer_backend.notification.dto.NotificationResponse;
import com.gms.customer_backend.notification.service.NotificationService;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;

    // Get all notifications
    @GetMapping
    public ResponseEntity<List<NotificationResponse>> getNotifications(
            Principal principal) {

        UUID customerId = getCustomerId(principal);

        return ResponseEntity.ok(
                notificationService.getNotifications(customerId)
        );
    }

    // Get unread notification count
    @GetMapping("/unread-count")
    public ResponseEntity<Map<String, Long>> getUnreadCount(
            Principal principal) {

        UUID customerId = getCustomerId(principal);

        long count = notificationService.getUnreadCount(customerId);

        return ResponseEntity.ok(
                Map.of("unreadCount", count)
        );
    }

    // Mark one notification as read
    @PatchMapping("/{notificationId}/read")
    public ResponseEntity<Map<String, String>> markAsRead(
            @PathVariable UUID notificationId,
            Principal principal) {

        UUID customerId = getCustomerId(principal);

        boolean updated = notificationService.markAsRead(
                notificationId,
                customerId
        );

        if (!updated) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of(
                            "message",
                            "Notification not found or already read."
                    ));
        }

        return ResponseEntity.ok(
                Map.of("message", "Notification marked as read.")
        );
    }

    // Mark all notifications as read
    @PatchMapping("/read-all")
    public ResponseEntity<Map<String, Object>> markAllAsRead(
            Principal principal) {

        UUID customerId = getCustomerId(principal);

        int updated = notificationService.markAllAsRead(customerId);

        return ResponseEntity.ok(
                Map.of(
                        "message", "All notifications marked as read.",
                        "updatedCount", updated
                )
        );
    }

    private UUID getCustomerId(Principal principal) {

        if (principal == null || principal.getName() == null) {
            throw new IllegalStateException("Customer is not authenticated.");
        }

        return UUID.fromString(principal.getName());
    }
}