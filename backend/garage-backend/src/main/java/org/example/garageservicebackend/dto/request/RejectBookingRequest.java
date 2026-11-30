package org.example.garageservicebackend.dto.request;

public record RejectBookingRequest(
        String rejectionReason
) {
}