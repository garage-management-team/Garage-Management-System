package org.example.garageservicebackend.repository;

import org.example.garageservicebackend.entity.ManagerRefreshToken;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface ManagerRefreshTokenRepository
        extends JpaRepository<ManagerRefreshToken, UUID> {

    Optional<ManagerRefreshToken> findByToken(String token);

    void deleteByToken(String token);

    void deleteByManager_ManagerId(UUID managerId);
}
