package com.gms.customer_backend.auth.service;

import com.gms.customer_backend.auth.entity.PasswordResetToken;
import com.gms.customer_backend.auth.repository.PasswordResetTokenRepository;
import com.gms.customer_backend.customer.entity.Customer;
import com.gms.customer_backend.customer.repository.CustomerRepository;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.Base64;
import java.util.UUID;

@Service
public class PasswordResetService {

    private final PasswordResetTokenRepository tokenRepository;
    private final CustomerRepository customerRepository;
    private final PasswordEncoder passwordEncoder;
    private final RefreshTokenService refreshTokenService;

    private final SecureRandom secureRandom = new SecureRandom();

    private static final long TOKEN_EXPIRATION_MINUTES = 15;

    public PasswordResetService(
            PasswordResetTokenRepository tokenRepository,
            CustomerRepository customerRepository,
            PasswordEncoder passwordEncoder,
            RefreshTokenService refreshTokenService
    ) {
        this.tokenRepository = tokenRepository;
        this.customerRepository = customerRepository;
        this.passwordEncoder = passwordEncoder;
        this.refreshTokenService = refreshTokenService;
    }

    // Generate secure random token
    private String generateSecureToken() {

        byte[] randomBytes = new byte[32];

        secureRandom.nextBytes(randomBytes);

        return Base64.getUrlEncoder()
                .withoutPadding()
                .encodeToString(randomBytes);
    }

    // Hash token using SHA-256
    private String hashToken(String token) {

        try {

            MessageDigest digest =
                    MessageDigest.getInstance("SHA-256");

            byte[] hashedBytes = digest.digest(
                    token.getBytes(StandardCharsets.UTF_8)
            );

            return Base64.getEncoder()
                    .encodeToString(hashedBytes);

        } catch (NoSuchAlgorithmException e) {

            throw new IllegalStateException(
                    "SHA-256 algorithm unavailable", e
            );
        }
    }

    // Create password reset token
    @Transactional
    public String createResetToken(Customer customer) {

        tokenRepository.deleteByCustomer_CustomerId(
                customer.getCustomerId()
        );

        String rawToken = generateSecureToken();

        String tokenHash = hashToken(rawToken);

        PasswordResetToken resetToken =
                new PasswordResetToken();

        resetToken.setCustomer(customer);
        resetToken.setTokenHash(tokenHash);

        resetToken.setExpiresAt(
                Instant.now().plusSeconds(
                        TOKEN_EXPIRATION_MINUTES * 60
                )
        );

        resetToken.setUsed(false);

        tokenRepository.save(resetToken);

        return rawToken;
    }

    // Validate and consume reset token, update password
    @Transactional
    public void resetPassword(
            String rawToken,
            String newPassword
    ) {

        String tokenHash = hashToken(rawToken);

        PasswordResetToken resetToken =
                tokenRepository.findByTokenHashForUpdate(tokenHash)
                        .orElseThrow(() ->
                                new IllegalArgumentException(
                                        "Invalid password reset token"
                                )
                        );

        if (resetToken.isUsed()) {
            throw new IllegalArgumentException(
                    "Password reset token has already been used"
            );
        }

        if (!resetToken.getExpiresAt().isAfter(Instant.now())) {
            throw new IllegalArgumentException(
                    "Password reset token has expired"
            );
        }

        Customer customer = resetToken.getCustomer();

        // Hash the new password using BCrypt
        customer.setPasswordHash(
                passwordEncoder.encode(newPassword)
        );

        customerRepository.save(customer);

        // Mark token as used
        resetToken.setUsed(true);

        tokenRepository.save(resetToken);

        // Revoke all existing refresh tokens
        refreshTokenService.revokeAllCustomerTokens(
                customer.getCustomerId()
        );
    }
}