package com.gms.customer_backend.auth.entity;

import com.gms.customer_backend.customer.entity.Customer;
import jakarta.persistence.*;

import lombok.Getter;
import lombok.Setter;


import java.time.Instant;
@Getter
@Setter
@Entity
@Table(name = "password_reset_tokens")
public class PasswordResetToken {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(
            name = "customer_id",
            nullable = false
    )
    private Customer customer;

    @Column(
            name = "token_hash",
            nullable = false,
            unique = true,
            length = 255
    )
    private String tokenHash;

    @Column(name = "expires_at", nullable = false)
    private Instant expiresAt;

    @Column(name = "used", nullable = false)
    private boolean used = false;

    @Column(
            name = "created_at",
            nullable = false,
            updatable = false
    )
    private Instant createdAt;

    public PasswordResetToken() {
    }

    @PrePersist
    protected void onCreate() {
        createdAt = Instant.now();
    }

}