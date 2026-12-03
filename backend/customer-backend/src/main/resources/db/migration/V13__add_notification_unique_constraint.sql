ALTER TABLE notifications
    ADD CONSTRAINT uk_notification_booking_type
        UNIQUE (booking_id, notification_type);