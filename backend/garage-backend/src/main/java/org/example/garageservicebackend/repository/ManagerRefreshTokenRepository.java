package org.example.garageservicebackend.repository;

import org.example.garageservicebackend.entity.ManagerRefreshToken;
import org.springframework.data.jpa.repository.JpaRepository;

import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import java.util.UUID;

import java.util.Optional;
import java.util.UUID;

public interface ManagerRefreshTokenRepository
        extends JpaRepository<ManagerRefreshToken, UUID> {

    Optional<ManagerRefreshToken> findByToken(String token);

    void deleteByToken(String token);

    void deleteByManager_ManagerId(UUID managerId);

    @Modifying
    @Query("""
    UPDATE ManagerRefreshToken t
    SET t.revoked = true
    WHERE t.manager.managerId = :managerId
    AND t.revoked = false
""")
    void revokeByManagerId(UUID managerId);
}
