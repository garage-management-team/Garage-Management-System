package org.example.garageservicebackend.mapper;

import org.example.garageservicebackend.dto.response.ServiceTypeResponseDTO;
import org.example.garageservicebackend.entity.ServiceType;
import org.springframework.stereotype.Component;

@Component
public class ServiceTypeMapper {

    public ServiceTypeResponseDTO toResponseDTO(ServiceType serviceType) {

        return new ServiceTypeResponseDTO(
                serviceType.getServiceTypeId(),
                serviceType.getServiceGroupId(),
                serviceType.getServiceName(),
                serviceType.getDescription(),
                serviceType.getEstimatedDurationMinutes(),
                serviceType.getPrice(),
                serviceType.getVersion(),
                serviceType.isActive(),
                serviceType.getCreatedAt(),
                serviceType.getUpdatedAt()
        );
    }
}