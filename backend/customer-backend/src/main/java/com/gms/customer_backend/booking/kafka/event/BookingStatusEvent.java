package com.gms.customer_backend.booking.kafka.event;

import java.util.UUID;

public record BookingStatusEvent(
        UUID bookingId,
        UUID customerId,
        UUID vehicleId,
        UUID slotId,
        String status,
        String rejectionReason
) {
}