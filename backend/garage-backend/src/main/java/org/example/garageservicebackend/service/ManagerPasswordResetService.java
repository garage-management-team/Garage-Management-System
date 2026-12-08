package org.example.garageservicebackend.service;

import org.example.garageservicebackend.dto.request.ResetPasswordRequest;
import org.example.garageservicebackend.entity.GarageManager;
import org.example.garageservicebackend.entity.ManagerPasswordResetToken;
import org.example.garageservicebackend.repository.GarageManagerRepository;
import org.example.garageservicebackend.repository.ManagerPasswordResetTokenRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.OffsetDateTime;
import java.util.Base64;

@Service
public class ManagerPasswordResetService {

    private static final int TOKEN_EXPIRATION_MINUTES = 15;
    private static final int TOKEN_BYTE_LENGTH = 32;

    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    private final GarageManagerRepository garageManagerRepository;
    private final ManagerPasswordResetTokenRepository resetTokenRepository;
    private final ManagerEmailService managerEmailService;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.frontend.url:http://localhost:5173}")
    private String frontendUrl;

    public ManagerPasswordResetService(
            GarageManagerRepository garageManagerRepository,
            ManagerPasswordResetTokenRepository resetTokenRepository,
            ManagerEmailService managerEmailService,
            PasswordEncoder passwordEncoder) {

        this.garageManagerRepository = garageManagerRepository;
        this.resetTokenRepository = resetTokenRepository;
        this.managerEmailService = managerEmailService;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public void sendPasswordResetEmail(String email) {

        garageManagerRepository.findManagerByEmail(email)
                .ifPresent(manager -> {

                    String token = generateSecureToken();

                    OffsetDateTime now = OffsetDateTime.now();

                    ManagerPasswordResetToken resetToken =
                            new ManagerPasswordResetToken();

                    resetToken.setToken(token);
                    resetToken.setManager(manager);
                    resetToken.setCreatedAt(now);
                    resetToken.setExpiresAt(
                            now.plusMinutes(TOKEN_EXPIRATION_MINUTES)
                    );
                    resetToken.setUsed(false);

                    resetTokenRepository.save(resetToken);

                    String resetLink =
                            frontendUrl + "/reset-password?token=" + token;

                    managerEmailService.sendPasswordResetEmail(
                            manager.getPersonnel().getEmail(),
                            resetLink
                    );
                });
    }

    @Transactional
    public void resetPassword(ResetPasswordRequest request) {

        ManagerPasswordResetToken resetToken =
                resetTokenRepository.findByToken(request.getToken())
                        .orElseThrow(() ->
                                new IllegalArgumentException(
                                        "Invalid password reset token"
                                )
                        );

        validateResetToken(resetToken);

        GarageManager manager = resetToken.getManager();

        manager.setPasswordHash(
                passwordEncoder.encode(request.getPassword())
        );

        resetToken.setUsed(true);

        garageManagerRepository.save(manager);
        resetTokenRepository.save(resetToken);
    }

    private void validateResetToken(
            ManagerPasswordResetToken resetToken) {

        if (resetToken.isUsed()) {
            throw new IllegalArgumentException(
                    "Password reset token has already been used"
            );
        }

        if (resetToken.getExpiresAt().isBefore(OffsetDateTime.now())) {
            throw new IllegalArgumentException(
                    "Password reset token has expired"
            );
        }
    }

    private String generateSecureToken() {

        byte[] randomBytes = new byte[TOKEN_BYTE_LENGTH];

        SECURE_RANDOM.nextBytes(randomBytes);

        return Base64.getUrlEncoder()
                .withoutPadding()
                .encodeToString(randomBytes);
    }
}