package org.example.garageservicebackend.dto.response;

public record CustomerInformationDTO(
        String name,
        String email,
        String phone
) {
}