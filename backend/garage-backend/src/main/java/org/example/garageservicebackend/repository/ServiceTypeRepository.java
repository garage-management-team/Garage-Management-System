package org.example.garageservicebackend.repository;

import org.example.garageservicebackend.entity.ServiceType;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ServiceTypeRepository
        extends JpaRepository<ServiceType, UUID> {

    // Retrieve all active service versions
    List<ServiceType> findByActiveTrue();

    // Find the currently active version of a service
    Optional<ServiceType> findByServiceGroupIdAndActiveTrue(UUID serviceGroupId);

    // Find the latest version number
    Optional<ServiceType> findTopByServiceGroupIdOrderByVersionDesc(UUID serviceGroupId);

    // Check whether another active service uses the same name
    boolean existsByServiceNameIgnoreCaseAndActiveTrue(String serviceName);

    boolean existsByServiceNameIgnoreCaseAndActiveTrueAndServiceGroupIdNot(
            String serviceName,
            UUID serviceGroupId
    );
}