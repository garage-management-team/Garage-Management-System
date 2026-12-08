package org.example.garageservicebackend.repository;

import org.example.garageservicebackend.entity.ManagerPasswordResetToken;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import jakarta.persistence.LockModeType;

import java.util.Optional;

public interface ManagerPasswordResetTokenRepository
        extends JpaRepository<ManagerPasswordResetToken, Long> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
            SELECT t
            FROM ManagerPasswordResetToken t
            WHERE t.token = :token
            """)
    Optional<ManagerPasswordResetToken> findByToken(
            @Param("token") String token
    );
}