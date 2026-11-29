package org.example.garageservicebackend.event;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.example.garageservicebackend.entity.Booking.BookingStatus;

import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class BookingStatusEvent {

    private UUID bookingId;
    private UUID customerId;
    private UUID vehicleId;
    private UUID slotId;
    private BookingStatus status;
    private String rejectionReason;
}