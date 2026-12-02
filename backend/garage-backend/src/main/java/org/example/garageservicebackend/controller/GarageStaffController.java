package org.example.garageservicebackend.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.example.garageservicebackend.dto.request.CreateStaffRequest;
import org.example.garageservicebackend.service.GarageStaffService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.example.garageservicebackend.dto.response.StaffResponse;
import java.util.List;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/staff")
@RequiredArgsConstructor
public class GarageStaffController {

    private final GarageStaffService staffService;

    @PostMapping
    public ResponseEntity<Map<String, Object>> createStaff(
            @Valid @RequestBody CreateStaffRequest request
    ) {
        UUID staffId = staffService.createStaff(request);

        return ResponseEntity.status(HttpStatus.CREATED).body(
                Map.of(
                        "message", "Staff created successfully",
                        "staffId", staffId
                )
        );
    }

    @GetMapping
    public ResponseEntity<List<StaffResponse>> getAllStaff() {
        return ResponseEntity.ok(staffService.getAllStaff());
    }

    @GetMapping("/{staffId}")
    public ResponseEntity<StaffResponse> getStaffById(
            @PathVariable UUID staffId
    ) {
        return ResponseEntity.ok(staffService.getStaffById(staffId));
    }


}