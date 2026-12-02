package org.example.garageservicebackend.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.UUID;

@Getter
@AllArgsConstructor
public class StaffAvailabilityResponse {

    private UUID staffId;
    private UUID personnelId;
    private String fullName;
    private String email;
    private String specialization;
}