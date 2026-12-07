package org.example.garageservicebackend.controller;

import jakarta.validation.Valid;
import org.example.garageservicebackend.dto.request.ManagerRegistrationRequest;
import org.example.garageservicebackend.dto.response.ManagerRegistrationResponse;
import org.example.garageservicebackend.service.ManagerAuthService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.example.garageservicebackend.dto.request.ManagerLoginRequest;
import org.example.garageservicebackend.dto.response.ManagerLoginResponse;
import org.example.garageservicebackend.dto.request.RefreshTokenRequest;
import org.example.garageservicebackend.dto.response.RefreshTokenResponse;
import org.example.garageservicebackend.dto.request.LogoutRequest;


@RestController
@RequestMapping("/api/auth")
public class ManagerAuthController {

    private final ManagerAuthService managerAuthService;

    public ManagerAuthController(ManagerAuthService managerAuthService) {
        this.managerAuthService = managerAuthService;
    }

    @PostMapping("/register")
    public ResponseEntity<ManagerRegistrationResponse> registerManager(
            @Valid @RequestBody ManagerRegistrationRequest request
    ) {

        ManagerRegistrationResponse response =
                managerAuthService.registerManager(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    @PostMapping("/login")
    public ResponseEntity<ManagerLoginResponse> loginManager(
            @Valid @RequestBody ManagerLoginRequest request
    ) {

        ManagerLoginResponse response =
                managerAuthService.loginManager(request);

        return ResponseEntity.ok(response);
    }

    @PostMapping("/logout")
    public ResponseEntity<String> logout(
            @Valid @RequestBody LogoutRequest request) {

        managerAuthService.logout(request.getRefreshToken());

        return ResponseEntity.ok("Logged out successfully.");
    }

    @PostMapping("/refresh")
    public ResponseEntity<RefreshTokenResponse> refreshAccessToken(
            @Valid @RequestBody RefreshTokenRequest request) {

        RefreshTokenResponse response = managerAuthService.refreshAccessToken(request);

        return ResponseEntity.ok(response);
    }
}