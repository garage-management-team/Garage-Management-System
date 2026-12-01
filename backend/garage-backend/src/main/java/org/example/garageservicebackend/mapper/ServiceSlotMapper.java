package org.example.garageservicebackend.mapper;

import org.example.garageservicebackend.dto.response.ServiceSlotResponse;
import org.example.garageservicebackend.entity.ServiceSlot;
import org.springframework.stereotype.Component;

@Component
public class ServiceSlotMapper {

    public ServiceSlotResponse toResponse(
            ServiceSlot slot,
            long bookedVehicles,
            long availableSpaces,
            String availabilityStatus) {

        return ServiceSlotResponse.builder()
                .slotId(slot.getSlotId())
                .serviceTypeId(slot.getServiceType().getServiceTypeId())
                .serviceTypeName(slot.getServiceType().getServiceName())
                .serviceGroupId(slot.getServiceType().getServiceGroupId())
                .serviceTypeVersion(slot.getServiceType().getVersion())
                .slotDate(slot.getSlotDate())
                .startTime(slot.getStartTime())
                .endTime(slot.getEndTime())
                .vehicleCapacity(slot.getVehicleCapacity())
                .bookedVehicles(bookedVehicles)
                .availableSpaces(availableSpaces)
                .availabilityStatus(availabilityStatus)
                .active(slot.isActive())
                .createdAt(slot.getCreatedAt())
                .updatedAt(slot.getUpdatedAt())
                .build();
    }
}