package org.example.garageservicebackend.event;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class BookingRequestedEvent {

    private UUID bookingId;
    private UUID customerId;
    private UUID vehicleId;
    private UUID slotId;
    private String customerNote;
}