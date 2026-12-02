-- Remove the old slot-based staff assignment table
DROP TABLE IF EXISTS slot_staff_assignments;

-- Create booking-based staff assignment table
CREATE TABLE booking_staff_assignments (
                                           assignment_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

                                           booking_id UUID NOT NULL UNIQUE,

                                           staff_id UUID NOT NULL,

                                           assigned_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

                                           CONSTRAINT fk_booking_staff_assignment_booking
                                               FOREIGN KEY (booking_id)
                                                   REFERENCES bookings(booking_id),

                                           CONSTRAINT fk_booking_staff_assignment_staff
                                               FOREIGN KEY (staff_id)
                                                   REFERENCES garage_staff(staff_id)
);

-- Index for finding bookings assigned to a particular staff member
CREATE INDEX idx_booking_staff_assignments_staff_id
    ON booking_staff_assignments(staff_id);