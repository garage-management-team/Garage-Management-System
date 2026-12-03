package org.example.garageservicebackend.controller;

import lombok.RequiredArgsConstructor;

import org.example.garageservicebackend.dto.response.DashboardResponseDTO;
import org.example.garageservicebackend.service.DashboardService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping
    public ResponseEntity<DashboardResponseDTO> getDashboardData() {

        DashboardResponseDTO response =
                dashboardService.getDashboardData();

        return ResponseEntity.ok(response);
    }
}