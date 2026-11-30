package org.example.garageservicebackend.dto.request;

import java.math.BigDecimal;

public record CreateServiceTypeRequest(
        String serviceName,
        String description,
        Integer estimatedDurationMinutes,
        BigDecimal price
) {
}