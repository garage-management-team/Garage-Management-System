package com.gms.customer_backend.auth.dto;

import com.gms.customer_backend.customer.entity.Customer;

public record RefreshTokenRotationResult(
        Customer customer,
        String refreshToken
) {
}