package com.gms.customer_backend.auth.service;

import com.gms.customer_backend.auth.entity.RefreshToken;
import com.gms.customer_backend.auth.repository.RefreshTokenRepository;
import com.gms.customer_backend.customer.entity.Customer;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.Base64;
import java.util.UUID;
import com.gms.customer_backend.auth.dto.RefreshTokenRotationResult;

@Service
public class RefreshTokenService {

    private final RefreshTokenRepository refreshTokenRepository;

    @Value("${jwt.refresh-expiration}")
    private long refreshExpiration;

    private final SecureRandom secureRandom = new SecureRandom();

    public RefreshTokenService(
            RefreshTokenRepository refreshTokenRepository
    ) {
        this.refreshTokenRepository = refreshTokenRepository;
    }

    // 1. Generate a secure random refresh token
    @Transactional
    public String createRefreshToken(Customer customer) {

        byte[] randomBytes = new byte[32];
        secureRandom.nextBytes(randomBytes);

        String rawToken = Base64.getUrlEncoder()
                .withoutPadding()
                .encodeToString(randomBytes);

        // Store only the SHA-256 hash
        String tokenHash = hashToken(rawToken);

        RefreshToken refreshToken = new RefreshToken();

        refreshToken.setCustomer(customer);
        refreshToken.setTokenHash(tokenHash);
        refreshToken.setExpiresAt(
                Instant.now().plusMillis(refreshExpiration)
        );
        refreshToken.setRevoked(false);

        refreshTokenRepository.save(refreshToken);

        // Return original token to the controller
        return rawToken;
    }

    // 2. Validate refresh token
    @Transactional(readOnly = true)
    public RefreshToken validateRefreshToken(String rawToken) {

        String tokenHash = hashToken(rawToken);

        RefreshToken refreshToken = refreshTokenRepository
                .findByTokenHashAndRevokedFalse(tokenHash)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Invalid refresh token"
                        )
                );

        if (refreshToken.getExpiresAt().isBefore(Instant.now())) {
            throw new IllegalArgumentException(
                    "Refresh token has expired"
            );
        }

        return refreshToken;
    }

    // 3. Revoke a refresh token
    @Transactional
    public void revokeToken(String rawToken) {

        String tokenHash = hashToken(rawToken);

        refreshTokenRepository
                .findByTokenHashAndRevokedFalse(tokenHash)
                .ifPresent(token -> {
                    token.setRevoked(true);
                    refreshTokenRepository.save(token);
                });
    }

    // 4. Hash token using SHA-256
    private String hashToken(String token) {

        try {
            MessageDigest digest =
                    MessageDigest.getInstance("SHA-256");

            byte[] hashBytes = digest.digest(
                    token.getBytes(StandardCharsets.UTF_8)
            );

            return Base64.getEncoder()
                    .encodeToString(hashBytes);

        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(
                    "SHA-256 algorithm is unavailable", e
            );
        }
    }

    @Transactional
    public RefreshTokenRotationResult rotateRefreshToken(String rawToken) {

        // 1. Hash the received refresh token
        String tokenHash = hashToken(rawToken);

        // 2. Find and lock the token record
        RefreshToken oldToken = refreshTokenRepository
                .findByTokenHashForUpdate(tokenHash)
                .orElseThrow(() ->
                        new IllegalArgumentException("Invalid refresh token")
                );

        // 3. Check expiration
        if (!oldToken.getExpiresAt().isAfter(Instant.now())) {
            throw new IllegalArgumentException("Refresh token has expired");
        }

        // 4. Get the customer
        Customer customer = oldToken.getCustomer();

        // 5. Revoke the old token
        oldToken.setRevoked(true);
        refreshTokenRepository.save(oldToken);

        // 6. Generate a new random token
        byte[] randomBytes = new byte[32];
        secureRandom.nextBytes(randomBytes);

        String newRawToken = Base64.getUrlEncoder()
                .withoutPadding()
                .encodeToString(randomBytes);

        // 7. Hash the new token
        String newTokenHash = hashToken(newRawToken);

        // 8. Create a new database record
        RefreshToken newToken = new RefreshToken();

        newToken.setCustomer(customer);
        newToken.setTokenHash(newTokenHash);
        newToken.setExpiresAt(
                Instant.now().plusMillis(refreshExpiration)
        );
        newToken.setRevoked(false);

        refreshTokenRepository.save(newToken);

        // 9. Return the customer and new raw token
        return new RefreshTokenRotationResult(
                customer,
                newRawToken
        );
    }

    @Transactional
    public void revokeAllCustomerTokens(UUID customerId) {

        refreshTokenRepository.revokeAllByCustomerId(customerId);

    }
}