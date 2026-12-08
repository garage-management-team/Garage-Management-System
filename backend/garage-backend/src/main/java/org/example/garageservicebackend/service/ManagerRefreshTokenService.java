package org.example.garageservicebackend.service;

import org.example.garageservicebackend.entity.GarageManager;
import org.example.garageservicebackend.entity.ManagerRefreshToken;
import org.example.garageservicebackend.repository.ManagerRefreshTokenRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.OffsetDateTime;
import java.util.Base64;
import java.util.UUID;

@Service
public class ManagerRefreshTokenService {

    private final ManagerRefreshTokenRepository refreshTokenRepository;

    @Value("${app.jwt.refresh-expiration}")
    private long refreshTokenExpiration;

    public ManagerRefreshTokenService(
            ManagerRefreshTokenRepository refreshTokenRepository
    ) {
        this.refreshTokenRepository = refreshTokenRepository;
    }


    @Transactional
    public String createRefreshToken(GarageManager manager) {

        refreshTokenRepository.revokeByManagerId(
                manager.getManagerId()
        );

        String rawToken = UUID.randomUUID().toString();

        ManagerRefreshToken refreshToken = new ManagerRefreshToken();
        refreshToken.setManager(manager);
        refreshToken.setToken(hashToken(rawToken));
        refreshToken.setCreatedAt(OffsetDateTime.now());
        refreshToken.setExpiresAt(
                OffsetDateTime.now().plusNanos(
                        refreshTokenExpiration * 1_000_000
                )
        );
        refreshToken.setRevoked(false);

        refreshTokenRepository.save(refreshToken);

        return rawToken;
    }



    public ManagerRefreshToken verifyExpiration(
            ManagerRefreshToken refreshToken
    ) {
        if (refreshToken.isRevoked()) {
            throw new IllegalArgumentException(
                    "Refresh token has been revoked. Please login again."
            );
        }

        if (refreshToken.getExpiresAt().isBefore(OffsetDateTime.now())) {

            refreshTokenRepository.delete(refreshToken);

            throw new IllegalArgumentException(
                    "Refresh token has expired. Please login again."
            );
        }

        return refreshToken;
    }

    public ManagerRefreshToken findByToken(String token) {

        String hashedToken = hashToken(token);

        return refreshTokenRepository.findByToken(hashedToken)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Refresh token not found."
                ));
    }

    @Transactional
    public void deleteRefreshToken(String token) {

        String hashedToken = hashToken(token);

        refreshTokenRepository.deleteByToken(hashedToken);
    }

    private String hashToken(String token) {

        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");

            byte[] hash = digest.digest(
                    token.getBytes(StandardCharsets.UTF_8)
            );

            return Base64.getEncoder().encodeToString(hash);

        } catch (NoSuchAlgorithmException e) {

            throw new IllegalStateException(
                    "Unable to hash refresh token.", e
            );
        }
    }

    @Transactional
    public void revokeRefreshToken(String rawToken) {
        ManagerRefreshToken refreshToken = findByToken(rawToken);

        refreshToken.setRevoked(true);

        refreshTokenRepository.save(refreshToken);
    }
}
