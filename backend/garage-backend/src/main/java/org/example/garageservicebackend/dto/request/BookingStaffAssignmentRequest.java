package org.example.garageservicebackend.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Getter
@Setter
public class BookingStaffAssignmentRequest {

    @NotNull(message = "Staff ID is required")
    private UUID staffId;
}