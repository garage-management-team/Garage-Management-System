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
import org.example.garageservicebackend.dto.request.ForgotPasswordRequest;
import org.example.garageservicebackend.dto.request.ResetPasswordRequest;
import org.example.garageservicebackend.service.ManagerPasswordResetService;

@RestController
@RequestMapping("/api/auth")
public class ManagerAuthController {

    private final ManagerAuthService managerAuthService;
    private final ManagerPasswordResetService managerPasswordResetService;

    public ManagerAuthController(
            ManagerAuthService managerAuthService,
            ManagerPasswordResetService managerPasswordResetService) {
        this.managerAuthService = managerAuthService;
        this.managerPasswordResetService = managerPasswordResetService;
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


    @PostMapping("/forgot-password")
    public ResponseEntity<String> forgotPassword(
            @Valid @RequestBody ForgotPasswordRequest request) {

        managerPasswordResetService.sendPasswordResetEmail(
                request.getEmail()
        );

        return ResponseEntity.ok(
                "If the email is registered, a password reset link has been sent."
        );
    }

    @PostMapping("/reset-password")
    public ResponseEntity<String> resetPassword(
            @Valid @RequestBody ResetPasswordRequest request) {

        managerPasswordResetService.resetPassword(request);

        return ResponseEntity.ok(
                "Password has been reset successfully."
        );
    }

}