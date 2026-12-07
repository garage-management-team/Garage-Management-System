package com.gms.customer_backend.auth.controller;

import com.gms.customer_backend.auth.dto.CustomerRegistrationRequest;
import com.gms.customer_backend.auth.dto.CustomerRegistrationResponse;
import com.gms.customer_backend.auth.dto.CustomerLoginRequest;
import com.gms.customer_backend.auth.dto.CustomerLoginResult;
import com.gms.customer_backend.auth.dto.CustomerLoginResponse;
import com.gms.customer_backend.auth.service.AuthService;
import com.gms.customer_backend.common.response.ApiResponse;
import com.gms.customer_backend.customer.entity.Customer;
import com.gms.customer_backend.auth.dto.ForgotPasswordRequest;
import com.gms.customer_backend.auth.dto.ResetPasswordRequest;
import jakarta.validation.Valid;
import com.gms.customer_backend.auth.dto.ChangePasswordRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import com.gms.customer_backend.auth.dto.ChangePasswordRequest;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import java.util.UUID;
import org.springframework.web.bind.annotation.CookieValue;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    public ResponseEntity<ApiResponse<CustomerRegistrationResponse>> registerCustomer(
            @Valid @RequestBody CustomerRegistrationRequest request) {

        Customer customer = authService.registerCustomer(request);

        CustomerRegistrationResponse registrationResponse =
                new CustomerRegistrationResponse(
                        customer.getCustomerId(),
                        customer.getFirstName(),
                        customer.getLastName(),
                        customer.getEmail(),
                        customer.getPhone()
                );

        ApiResponse<CustomerRegistrationResponse> response =
                new ApiResponse<>(
                        true,
                        "Customer registered successfully",
                        registrationResponse
                );

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }
    @PostMapping("/login")
    public ResponseEntity<ApiResponse<CustomerLoginResponse>> login(
            @Valid @RequestBody CustomerLoginRequest request) {

        CustomerLoginResult result = authService.loginCustomer(request);

        // Access token cookie
        ResponseCookie accessCookie = ResponseCookie.from(
                        "ACCESS_TOKEN",
                        result.getAccessToken())
                .httpOnly(true)
                .secure(false) // true in production with HTTPS
                .path("/")
                .maxAge(900)
                .sameSite("Lax")
                .build();

        // Refresh token cookie
        ResponseCookie refreshCookie = ResponseCookie.from(
                        "REFRESH_TOKEN",
                        result.getRefreshToken())
                .httpOnly(true)
                .secure(false) // true in production with HTTPS
                .path("/api/auth")
                .maxAge(604800)
                .sameSite("Lax")
                .build();

        ApiResponse<CustomerLoginResponse> response = new ApiResponse<>(
                true,
                "Login successful",
                result.getCustomer()
        );

        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, accessCookie.toString())
                .header(HttpHeaders.SET_COOKIE, refreshCookie.toString())
                .body(response);
    }
    @PostMapping("/logout")
    public ResponseEntity<ApiResponse<Void>> logoutCustomer(
            @CookieValue(
                    value = "REFRESH_TOKEN",
                    required = false
            ) String refreshToken) {

        // Revoke refresh token if available
        if (refreshToken != null && !refreshToken.isBlank()) {
            authService.logoutCustomer(refreshToken);
        }

        // Clear access token cookie
        ResponseCookie accessCookie = ResponseCookie.from(
                        "ACCESS_TOKEN", "")
                .httpOnly(true)
                .secure(false)
                .path("/")
                .maxAge(0)
                .sameSite("Lax")
                .build();

        // Clear refresh token cookie
        ResponseCookie refreshCookie = ResponseCookie.from(
                        "REFRESH_TOKEN", "")
                .httpOnly(true)
                .secure(false)
                .path("/api/auth")
                .maxAge(0)
                .sameSite("Lax")
                .build();

        ApiResponse<Void> response = new ApiResponse<>(
                true,
                "Logout successful",
                null
        );

        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, accessCookie.toString())
                .header(HttpHeaders.SET_COOKIE, refreshCookie.toString())
                .body(response);
    }

    @PostMapping("/refresh")
    public ResponseEntity<ApiResponse<CustomerLoginResponse>> refresh(
            @CookieValue(
                    value = "REFRESH_TOKEN",
                    required = false
            ) String refreshToken) {

        if (refreshToken == null || refreshToken.isBlank()) {

            ApiResponse<CustomerLoginResponse> response =
                    new ApiResponse<>(
                            false,
                            "Refresh token is missing",
                            null
                    );

            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(response);
        }

        try {

            CustomerLoginResult result =
                    authService.refreshCustomerSession(refreshToken);

            // New access token cookie
            ResponseCookie accessCookie = ResponseCookie.from(
                            "ACCESS_TOKEN",
                            result.getAccessToken())
                    .httpOnly(true)
                    .secure(false)
                    .path("/")
                    .maxAge(900)
                    .sameSite("Lax")
                    .build();

            // New refresh token cookie
            ResponseCookie refreshCookie = ResponseCookie.from(
                            "REFRESH_TOKEN",
                            result.getRefreshToken())
                    .httpOnly(true)
                    .secure(false)
                    .path("/api/auth")
                    .maxAge(604800)
                    .sameSite("Lax")
                    .build();

            ApiResponse<CustomerLoginResponse> response =
                    new ApiResponse<>(
                            true,
                            "Token refreshed successfully",
                            result.getCustomer()
                    );

            return ResponseEntity.ok()
                    .header(HttpHeaders.SET_COOKIE, accessCookie.toString())
                    .header(HttpHeaders.SET_COOKIE, refreshCookie.toString())
                    .body(response);

        } catch (IllegalArgumentException e) {

            ApiResponse<CustomerLoginResponse> response =
                    new ApiResponse<>(
                            false,
                            "Invalid or expired refresh token. Please log in again.",
                            null
                    );

            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(response);
        }
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<ApiResponse<Void>> forgotPassword(
            @Valid @RequestBody ForgotPasswordRequest request) {

        authService.forgotPassword(request.getEmail());

        ApiResponse<Void> response = new ApiResponse<>(
                true,
                "If the email is registered, a password reset link will be sent.",
                null
        );

        return ResponseEntity.ok(response);
    }

    @PostMapping("/reset-password")
    public ResponseEntity<ApiResponse<Void>> resetPassword(
            @Valid @RequestBody ResetPasswordRequest request) {

        authService.resetPassword(
                request.getToken(),
                request.getNewPassword()
        );

        ApiResponse<Void> response = new ApiResponse<>(
                true,
                "Password reset successfully",
                null
        );

        return ResponseEntity.ok(response);
    }
    @PostMapping("/change-password")
    public ResponseEntity<ApiResponse<Void>> changePassword(
            @Valid @RequestBody ChangePasswordRequest request) {

        // 1. Get authenticated customer
        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        // 2. Extract customer ID from JWT principal
        UUID customerId = UUID.fromString(
                authentication.getPrincipal().toString()
        );

        // 3. Change password
        authService.changePassword(
                customerId,
                request.currentPassword(),
                request.newPassword()
        );

        // 4. Clear access token cookie
        ResponseCookie accessCookie = ResponseCookie.from(
                        "ACCESS_TOKEN", "")
                .httpOnly(true)
                .secure(false)
                .path("/")
                .maxAge(0)
                .sameSite("Lax")
                .build();

        // 5. Clear refresh token cookie
        ResponseCookie refreshCookie = ResponseCookie.from(
                        "REFRESH_TOKEN", "")
                .httpOnly(true)
                .secure(false)
                .path("/api/auth")
                .maxAge(0)
                .sameSite("Lax")
                .build();

        // 6. Return response
        ApiResponse<Void> response = new ApiResponse<>(
                true,
                "Password changed successfully. Please log in again.",
                null
        );

        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, accessCookie.toString())
                .header(HttpHeaders.SET_COOKIE, refreshCookie.toString())
                .body(response);
    }
}