package com.gms.customer_backend.ai.dto;

public record ChatRequest(
        String conversationId,
        String message
) {
}