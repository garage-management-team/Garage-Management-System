package org.example.garageservicebackend.dto.response;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.UUID;

public record ServiceTypeResponseDTO(
        UUID serviceTypeId,
        UUID serviceGroupId,
        String serviceName,
        String description,
        Integer estimatedDurationMinutes,
        BigDecimal price,
        Integer version,
        boolean active,
        OffsetDateTime createdAt,
        OffsetDateTime updatedAt
) {
}