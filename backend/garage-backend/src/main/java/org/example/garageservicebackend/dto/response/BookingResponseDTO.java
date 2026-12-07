package org.example.garageservicebackend.dto.response;

import org.example.garageservicebackend.entity.Booking.BookingStatus;

import java.time.OffsetDateTime;
import java.util.UUID;

public record BookingResponseDTO(
        UUID bookingId,
        UUID customerId,
        UUID vehicleId,

        CustomerInformationDTO customer,
        VehicleInformationDTO vehicle,

        String staffName,
        BookingStatus bookingStatus,
        String customerNote,
        String rejectionReason,
        SlotDetailsDTO slot,
        OffsetDateTime createdAt,
        OffsetDateTime updatedAt
) {
}