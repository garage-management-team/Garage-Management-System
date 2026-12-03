package org.example.garageservicebackend.controller;

import org.example.garageservicebackend.dto.request.CreateServiceTypeRequest;
import org.example.garageservicebackend.dto.request.UpdateServiceTypeRequest;
import org.example.garageservicebackend.dto.response.ServiceTypeResponseDTO;
import org.example.garageservicebackend.service.ServiceTypeService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/service-types")
public class ServiceTypeController {

    private final ServiceTypeService serviceTypeService;

    public ServiceTypeController(ServiceTypeService serviceTypeService) {
        this.serviceTypeService = serviceTypeService;
    }

    // Create a new service type
    @PostMapping
    public ResponseEntity<ServiceTypeResponseDTO> createServiceType(
            @RequestBody CreateServiceTypeRequest request
    ) {
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(serviceTypeService.createServiceType(request));
    }

    // Get all service types
    @GetMapping
    public ResponseEntity<List<ServiceTypeResponseDTO>> getAllServiceTypes() {
        return ResponseEntity.ok(
                serviceTypeService.getAllServiceTypes()
        );
    }

    // Get service type by ID
    @GetMapping("/{serviceTypeId}")
    public ResponseEntity<ServiceTypeResponseDTO> getServiceTypeById(
            @PathVariable UUID serviceTypeId
    ) {
        return ResponseEntity.ok(
                serviceTypeService.getServiceTypeById(serviceTypeId)
        );
    }

    // Update service type (creates a new version)
    @PutMapping("/{serviceTypeId}")
    public ResponseEntity<ServiceTypeResponseDTO> updateServiceType(
            @PathVariable UUID serviceTypeId,
            @RequestBody UpdateServiceTypeRequest request
    ) {
        return ResponseEntity.ok(
                serviceTypeService.updateServiceType(
                        serviceTypeId,
                        request
                )
        );
    }

    // Activate or deactivate a service type
    @PatchMapping("/{serviceTypeId}/status")
    public ResponseEntity<ServiceTypeResponseDTO> updateServiceTypeStatus(
            @PathVariable UUID serviceTypeId,
            @RequestParam boolean active
    ) {
        return ResponseEntity.ok(
                serviceTypeService.updateServiceTypeStatus(
                        serviceTypeId,
                        active
                )
        );
    }

}