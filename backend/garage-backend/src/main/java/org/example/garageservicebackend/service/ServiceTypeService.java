package org.example.garageservicebackend.service;

import org.example.garageservicebackend.dto.request.CreateServiceTypeRequest;
import org.example.garageservicebackend.dto.request.UpdateServiceTypeRequest;
import org.example.garageservicebackend.dto.response.ServiceTypeResponseDTO;
import org.example.garageservicebackend.entity.ServiceType;
import org.example.garageservicebackend.mapper.ServiceTypeMapper;
import org.example.garageservicebackend.repository.ServiceTypeRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class ServiceTypeService {

    private final ServiceTypeRepository serviceTypeRepository;
    private final ServiceTypeMapper serviceTypeMapper;

    public ServiceTypeService(
            ServiceTypeRepository serviceTypeRepository,
            ServiceTypeMapper serviceTypeMapper
    ) {
        this.serviceTypeRepository = serviceTypeRepository;
        this.serviceTypeMapper = serviceTypeMapper;
    }

    // Create a new service type
    @Transactional
    public ServiceTypeResponseDTO createServiceType(
            CreateServiceTypeRequest request
    ) {
        validateServiceTypeDetails(
                request.serviceName(),
                request.estimatedDurationMinutes(),
                request.price()
        );

        if (serviceTypeRepository
                .existsByServiceNameIgnoreCaseAndActiveTrue(
                        request.serviceName().trim()
                )) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "An active service type with this name already exists"
            );
        }

        ServiceType serviceType = new ServiceType();

        serviceType.setServiceGroupId(UUID.randomUUID());
        serviceType.setVersion(1);

        serviceType.setServiceName(request.serviceName().trim());
        serviceType.setDescription(request.description());
        serviceType.setEstimatedDurationMinutes(
                request.estimatedDurationMinutes()
        );
        serviceType.setPrice(request.price());
        serviceType.setActive(true);

        OffsetDateTime now = OffsetDateTime.now();

        serviceType.setCreatedAt(now);
        serviceType.setUpdatedAt(now);

        ServiceType savedServiceType =
                serviceTypeRepository.save(serviceType);

        return serviceTypeMapper.toResponseDTO(savedServiceType);
    }

    // Update an existing service by creating a new version
    @Transactional
    public ServiceTypeResponseDTO updateServiceType(
            UUID serviceTypeId,
            UpdateServiceTypeRequest request
    ) {
        validateServiceTypeDetails(
                request.serviceName(),
                request.estimatedDurationMinutes(),
                request.price()
        );

        // Find the existing service version
        ServiceType previousVersion = findServiceTypeById(serviceTypeId);

        if (!previousVersion.isActive()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only the active service version can be updated"
            );
        }

        UUID serviceGroupId = previousVersion.getServiceGroupId();

        // Check whether another service uses the requested name
        if (serviceTypeRepository
                .existsByServiceNameIgnoreCaseAndActiveTrueAndServiceGroupIdNot(
                        request.serviceName().trim(),
                        serviceGroupId
                )) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Another active service already uses this name"
            );
        }

        // Find the latest version
        ServiceType latestVersion = serviceTypeRepository
                .findTopByServiceGroupIdOrderByVersionDesc(serviceGroupId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Service version not found"
                ));

        OffsetDateTime now = OffsetDateTime.now();

        // Deactivate the previous version
        // Deactivate previous version
        previousVersion.setActive(false);
        previousVersion.setUpdatedAt(now);

        serviceTypeRepository.saveAndFlush(previousVersion);

        // Create a new version
        ServiceType newVersion = new ServiceType();

        newVersion.setServiceGroupId(serviceGroupId);
        newVersion.setVersion(latestVersion.getVersion() + 1);

        newVersion.setServiceName(request.serviceName().trim());
        newVersion.setDescription(request.description());
        newVersion.setEstimatedDurationMinutes(
                request.estimatedDurationMinutes()
        );
        newVersion.setPrice(request.price());

        newVersion.setActive(true);
        newVersion.setCreatedAt(now);
        newVersion.setUpdatedAt(now);

        ServiceType savedVersion =
                serviceTypeRepository.save(newVersion);

        return serviceTypeMapper.toResponseDTO(savedVersion);
    }

    // Activate or deactivate a service type
    @Transactional
    public ServiceTypeResponseDTO updateServiceTypeStatus(
            UUID serviceTypeId,
            boolean active
    ) {
        ServiceType serviceType = findServiceTypeById(serviceTypeId);

        serviceType.setActive(active);
        serviceType.setUpdatedAt(OffsetDateTime.now());

        ServiceType updatedServiceType =
                serviceTypeRepository.save(serviceType);

        return serviceTypeMapper.toResponseDTO(updatedServiceType);
    }

    // Retrieve all service types
    @Transactional(readOnly = true)
    public List<ServiceTypeResponseDTO> getAllServiceTypes() {

        return serviceTypeRepository.findAll()
                .stream()
                .map(serviceTypeMapper::toResponseDTO)
                .toList();
    }

    // Retrieve a service type by ID
    @Transactional(readOnly = true)
    public ServiceTypeResponseDTO getServiceTypeById(UUID serviceTypeId) {

        ServiceType serviceType = findServiceTypeById(serviceTypeId);

        return serviceTypeMapper.toResponseDTO(serviceType);
    }

    // Retrieve only active service types
    @Transactional(readOnly = true)
    public List<ServiceType> getActiveServices() {

        return serviceTypeRepository.findByActiveTrue();
    }

    // Find service type by ID
    private ServiceType findServiceTypeById(UUID serviceTypeId) {

        return serviceTypeRepository.findById(serviceTypeId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Service type not found with ID: " + serviceTypeId
                        ));
    }

    // Validate service type details
    private void validateServiceTypeDetails(
            String serviceName,
            Integer estimatedDurationMinutes,
            java.math.BigDecimal price
    ) {
        if (serviceName == null || serviceName.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Service name is required"
            );
        }

        if (estimatedDurationMinutes == null
                || estimatedDurationMinutes <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Estimated duration must be greater than zero"
            );
        }

        if (price == null || price.signum() < 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Price cannot be negative or null"
            );
        }
    }
}