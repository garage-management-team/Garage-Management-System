package com.gms.customer_backend.ai.controller;

import com.gms.customer_backend.ai.dto.ChatRequest;
import com.gms.customer_backend.ai.dto.ChatResponse;
import com.gms.customer_backend.ai.service.AiChatService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/ai")
public class AiChatController {

    private final AiChatService aiChatService;

    public AiChatController(AiChatService aiChatService) {
        this.aiChatService = aiChatService;
    }

    @PostMapping("/chat")
    public ResponseEntity<ChatResponse> chat(
            @RequestBody ChatRequest request
    ) {

        String response = aiChatService.chat(
                request.message(),
                request.conversationId()
        );

        return ResponseEntity.ok(
                new ChatResponse(
                        request.conversationId(),
                        response
                )
        );
    }
}