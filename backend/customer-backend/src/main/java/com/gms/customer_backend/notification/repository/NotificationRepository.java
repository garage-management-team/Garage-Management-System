package com.gms.customer_backend.notification.repository;

import com.gms.customer_backend.notification.entity.NotificationEntity;
import com.gms.customer_backend.notification.dto.NotificationType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.Optional;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

public interface NotificationRepository
        extends JpaRepository<NotificationEntity, UUID> {

    // Save notification only if it does not already exist
    @Modifying
    @Query(value = """
            INSERT INTO notifications (
                customer_id,
                booking_id,
                notification_type,
                title,
                message
            )
            VALUES (
                :customerId,
                :bookingId,
                :notificationType,
                :title,
                :message
            )
            ON CONFLICT (booking_id, notification_type)
            DO NOTHING
            """, nativeQuery = true)
    int insertIfNotExists(
            @Param("customerId") UUID customerId,
            @Param("bookingId") UUID bookingId,
            @Param("notificationType") String notificationType,
            @Param("title") String title,
            @Param("message") String message
    );

    // Get all notifications for a customer
    List<NotificationEntity>
    findByCustomerIdOrderByCreatedAtDesc(UUID customerId);

    // Count unread notifications
    long countByCustomerIdAndIsReadFalse(UUID customerId);

    // Mark one notification as read
    @Modifying
    @Query("""
            UPDATE NotificationEntity n
            SET n.isRead = true,
                n.readAt = :readAt
            WHERE n.notificationId = :notificationId
              AND n.customerId = :customerId
              AND n.isRead = false
            """)
    int markAsRead(
            @Param("notificationId") UUID notificationId,
            @Param("customerId") UUID customerId,
            @Param("readAt") OffsetDateTime readAt
    );

    // Mark all customer notifications as read
    @Modifying
    @Query("""
            UPDATE NotificationEntity n
            SET n.isRead = true,
                n.readAt = :readAt
            WHERE n.customerId = :customerId
              AND n.isRead = false
            """)
    int markAllAsRead(
            @Param("customerId") UUID customerId,
            @Param("readAt") OffsetDateTime readAt
    );

    Optional<NotificationEntity> findByBookingIdAndNotificationType(
            UUID bookingId,
            NotificationType notificationType
    );
}