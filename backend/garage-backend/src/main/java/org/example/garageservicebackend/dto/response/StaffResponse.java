package org.example.garageservicebackend.dto.response;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.UUID;

@Getter
@AllArgsConstructor
public class StaffResponse {

    private UUID staffId;
    private UUID personnelId;
    private String fullName;
    private String email;
    private String phoneNumber;
    private String specialization;
    private boolean active;
}