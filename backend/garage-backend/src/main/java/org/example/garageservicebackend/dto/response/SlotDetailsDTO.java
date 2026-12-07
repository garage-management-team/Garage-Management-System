package org.example.garageservicebackend.dto.response;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.UUID;

public record SlotDetailsDTO(
        UUID slotId,
        UUID serviceTypeId,
        UUID serviceGroupId,
        String serviceName,
        String description,
        BigDecimal price,
        Integer estimatedDurationMinutes,
        LocalDate slotDate,
        LocalTime startTime,
        LocalTime endTime
) {
}