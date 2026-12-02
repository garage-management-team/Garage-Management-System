package org.example.garageservicebackend.controller;

import lombok.RequiredArgsConstructor;
import org.example.garageservicebackend.dto.StaffAvailabilityResponse;
import org.example.garageservicebackend.service.BookingStaffAssignmentService;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;
import org.example.garageservicebackend.dto.BookingStaffAssignmentRequest;
import org.springframework.http.ResponseEntity;


import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/bookings")
@RequiredArgsConstructor
public class BookingStaffAssignmentController {

    private final BookingStaffAssignmentService assignmentService;

    @GetMapping("/{bookingId}/available-staff")
    public List<StaffAvailabilityResponse> getAvailableStaff(
            @PathVariable UUID bookingId
    ) {
        return assignmentService.getAvailableStaff(bookingId);
    }

    @PostMapping("/{bookingId}/assign-staff")
    public ResponseEntity<String> assignStaff(
            @PathVariable UUID bookingId,
            @Valid @RequestBody BookingStaffAssignmentRequest request
    ) {
        assignmentService.assignStaff(
                bookingId,
                request.getStaffId()
        );

        return ResponseEntity.ok("Staff assigned successfully");
    }
}