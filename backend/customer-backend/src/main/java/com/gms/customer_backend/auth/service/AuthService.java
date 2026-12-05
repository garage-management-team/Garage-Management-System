package com.gms.customer_backend.auth.service;

import com.gms.customer_backend.auth.dto.CustomerRegistrationRequest;
import com.gms.customer_backend.auth.dto.CustomerLoginRequest;
import com.gms.customer_backend.auth.dto.CustomerLoginResponse;
import com.gms.customer_backend.auth.dto.CustomerLoginResult;
import com.gms.customer_backend.customer.entity.Customer;
import com.gms.customer_backend.customer.repository.CustomerRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import com.gms.customer_backend.auth.service.PasswordResetService;
import com.gms.customer_backend.auth.service.EmailService;
import com.gms.customer_backend.common.exception.EmailAlreadyExistsException;
import com.gms.customer_backend.common.exception.ResourceNotFoundException;
import com.gms.customer_backend.common.exception.InvalidCredentialsException;
import com.gms.customer_backend.auth.service.JwtService;
import lombok.RequiredArgsConstructor;
import com.gms.customer_backend.auth.dto.CustomerLoginResult;
import org.springframework.transaction.annotation.Transactional;
import java.util.UUID;
import com.gms.customer_backend.auth.dto.RefreshTokenRotationResult;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final CustomerRepository customerRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final RefreshTokenService refreshTokenService;
    private final PasswordResetService passwordResetService;
    private final EmailService emailService;

    public Customer registerCustomer(CustomerRegistrationRequest request) {

        // 1. Normalize email
        String normalizedEmail = request.getEmail().trim().toLowerCase();

        // 2. Check whether email already exists
        if (customerRepository.existsByEmail(normalizedEmail)) {
            throw new EmailAlreadyExistsException("Email is already registered");
        }

        // 3. Hash password
        String hashedPassword = passwordEncoder.encode(request.getPassword());

        // 4. Create Customer entity
        Customer customer = new Customer();
        customer.setFirstName(request.getFirstName().trim());
        customer.setLastName(request.getLastName().trim());
        customer.setEmail(normalizedEmail);
        customer.setPhone(request.getPhone());
        customer.setPasswordHash(hashedPassword);

        // 5. Save customer to database
        return customerRepository.save(customer);
    }
    public CustomerLoginResult loginCustomer(CustomerLoginRequest request) {

        String normalizedEmail = request.getEmail().trim().toLowerCase();

        Customer customer = customerRepository.findByEmail(normalizedEmail)
                .orElseThrow(() ->
                        new InvalidCredentialsException("Invalid email or password"));

        if (!passwordEncoder.matches(
                request.getPassword(),
                customer.getPasswordHash())) {

            throw new InvalidCredentialsException("Invalid email or password");
        }

        // Generate access token
        String accessToken = jwtService.generateToken(customer);

        // Generate refresh token
        String refreshToken = refreshTokenService.createRefreshToken(customer);

        // Create customer response
        CustomerLoginResponse customerResponse = new CustomerLoginResponse(
                customer.getFirstName(),
                customer.getLastName(),
                customer.getEmail()
        );

        // Return both tokens internally
        return new CustomerLoginResult(
                customerResponse,
                accessToken,
                refreshToken
        );
    }
    public CustomerLoginResult refreshCustomerSession(String rawRefreshToken) {

        // Rotate the refresh token
        RefreshTokenRotationResult result =
                refreshTokenService.rotateRefreshToken(rawRefreshToken);

        Customer customer = result.customer();

        // Generate a new access token
        String newAccessToken = jwtService.generateToken(customer);

        // Create customer response
        CustomerLoginResponse customerResponse = new CustomerLoginResponse(
                customer.getFirstName(),
                customer.getLastName(),
                customer.getEmail()
        );

        // Return both new tokens internally
        return new CustomerLoginResult(
                customerResponse,
                newAccessToken,
                result.refreshToken()
        );
    }

    public void logoutCustomer(String refreshToken) {
        refreshTokenService.revokeToken(refreshToken);
    }

    public void forgotPassword(String email) {

        String normalizedEmail = email.trim().toLowerCase();

        customerRepository.findByEmail(normalizedEmail)
                .ifPresent(customer -> {

                    String rawToken =
                            passwordResetService.createResetToken(customer);

                    emailService.sendPasswordResetEmail(
                            customer.getEmail(),
                            customer.getFirstName(),
                            rawToken
                    );
                });
    }

    public void resetPassword(String token, String newPassword) {

        passwordResetService.resetPassword(token, newPassword);

    }

    /**
     * Change customer password.
     */
    @Transactional
    public void changePassword(
            UUID customerId,
            String currentPassword,
            String newPassword
    ) {

        // 1. Find customer
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Customer not found")
                );

        // 2. Verify current password
        if (!passwordEncoder.matches(
                currentPassword,
                customer.getPasswordHash()
        )) {
            throw new InvalidCredentialsException(
                    "Current password is incorrect"
            );
        }

        // 3. Prevent using the same password
        if (passwordEncoder.matches(
                newPassword,
                customer.getPasswordHash()
        )) {
            throw new IllegalArgumentException(
                    "New password must be different from current password"
            );
        }

        // 4. Hash the new password using BCrypt
        String newPasswordHash = passwordEncoder.encode(newPassword);

        // 5. Update customer password
        customer.setPasswordHash(newPasswordHash);

        customerRepository.save(customer);

        // 6. Revoke all existing refresh tokens
        refreshTokenService.revokeAllCustomerTokens(customerId);
    }

}