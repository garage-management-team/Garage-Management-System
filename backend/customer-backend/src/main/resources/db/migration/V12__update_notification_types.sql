-- Remove the old notification type constraint
ALTER TABLE notifications
DROP CONSTRAINT chk_notification_type;

-- Add the new notification types
ALTER TABLE notifications
    ADD CONSTRAINT chk_notification_type
        CHECK (
            notification_type IN (
                                  'PENDING',
                                  'ACCEPT',
                                  'REJECT'
                )
            );