package org.example.garageservicebackend.dto.response;

public record VehicleInformationDTO(
        String registrationNumber,
        String model,
        String vehicleType,
        int manufactureYear
) {
}