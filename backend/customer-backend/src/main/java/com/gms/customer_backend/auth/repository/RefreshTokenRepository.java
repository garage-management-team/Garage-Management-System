package com.gms.customer_backend.auth.repository;

import  com.gms.customer_backend.auth.entity.RefreshToken;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.Modifying;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface RefreshTokenRepository
        extends JpaRepository<RefreshToken, UUID> {

    Optional<RefreshToken> findByTokenHash(String tokenHash);

    Optional<RefreshToken> findByTokenHashAndRevokedFalse(String tokenHash);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
       SELECT rt
       FROM RefreshToken rt
       WHERE rt.tokenHash = :tokenHash
       AND rt.revoked = false
       """)
    Optional<RefreshToken> findByTokenHashForUpdate(
            @Param("tokenHash") String tokenHash
    );

    @Modifying(
            flushAutomatically = true,
            clearAutomatically = true
    )
    @Query("""
    UPDATE RefreshToken rt
    SET rt.revoked = true
    WHERE rt.customer.customerId = :customerId
    AND rt.revoked = false
    """)
    int revokeAllByCustomerId(
            @Param("customerId") UUID customerId
    );
}