package com.gms.customer_backend.ai.service;

import java.util.ArrayList;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import com.gms.customer_backend.ai.tools.BookingInformationTools;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.memory.ChatMemory;
import org.springframework.ai.chat.messages.AssistantMessage;
import org.springframework.ai.chat.messages.Message;
import org.springframework.ai.chat.messages.SystemMessage;
import org.springframework.ai.chat.messages.UserMessage;
import com.gms.customer_backend.ai.tools.GarageInformationTools;
import org.springframework.stereotype.Service;
import com.gms.customer_backend.ai.tools.CustomerInformationTools;
import com.gms.customer_backend.customer.service.CustomerService;

@Service
public class AiChatService {

    private static final Logger log =
            LoggerFactory.getLogger(AiChatService.class);

    private final ChatClient chatClient;
    private final ChatMemory chatMemory;
    private final GarageInformationTools garageInformationTools;
    private final CustomerInformationTools customerInformationTools;
    private final CustomerService customerService;
    private final BookingInformationTools bookingInformationTools;

    private static final String SYSTEM_PROMPT = """
            You are the AI assistant for a Garage Management System.

            Your responsibility is to help customers with vehicle
            maintenance, garage services, and booking assistance.

            Instructions:

            1. Be friendly and professional.
            2. Use simple English.
            3. Help customers understand common vehicle problems.
            4. Never invent garage services or prices.
            5. Never invent available booking slots.
            6. Never claim a booking is confirmed unless the
               application confirms it.
            7. Remember relevant information from the conversation.
            8. If information is unavailable, explain that clearly.
            9. When customers ask about their personal information,
               use getMyPersonalInformation().
            
            10. When customers ask about their registered vehicles,
                use getMyVehicles().
            
            11. Never guess or invent customer information.
            
            12. Never expose another customer's personal information.
            
            13. Use only information returned by the backend tools
                for customer-specific questions.
            Your goal is to provide accurate and helpful assistance.
            """;

    public AiChatService(
            ChatClient chatClient,
            ChatMemory chatMemory,
            GarageInformationTools garageInformationTools,
            CustomerInformationTools customerInformationTools,
            CustomerService customerService,
            BookingInformationTools bookingInformationTools
    ) {
        this.chatClient = chatClient;
        this.chatMemory = chatMemory;
        this.garageInformationTools = garageInformationTools;
        this.customerInformationTools = customerInformationTools;
        this.customerService = customerService;
        this.bookingInformationTools = bookingInformationTools;
    }

    public String chat(String message, String conversationId) {

        String memoryId = createMemoryId(conversationId);

        if (message == null || message.isBlank()) {
            throw new IllegalArgumentException(
                    "Message cannot be empty"
            );
        }

        if (conversationId == null || conversationId.isBlank()) {
            throw new IllegalArgumentException(
                    "Conversation ID cannot be empty"
            );
        }

        try {

            log.info(
                    "Processing conversation: {}",
                    conversationId
            );



            // 1. Retrieve previous conversation messages
            List<Message> conversationMessages =
                    new ArrayList<>();

            // 2. Add system instructions
            conversationMessages.add(
                    new SystemMessage(SYSTEM_PROMPT)
            );

            // 3. Add previous conversation history
            conversationMessages.addAll(
                    chatMemory.get(memoryId)
            );

            // 4. Add current customer message
            UserMessage userMessage = new UserMessage(message);

            conversationMessages.add(userMessage);

            // 5. Send complete conversation to Groq
            String response = chatClient
                    .prompt()
                    .messages(conversationMessages)
                    .tools(garageInformationTools,customerInformationTools,bookingInformationTools)
                    .call()
                    .content();

            // 6. Create a clean assistant message
            AssistantMessage assistantMessage =
                    new AssistantMessage(response);

            // 7. Save only normal user and assistant messages
            chatMemory.add(
                    memoryId,
                    List.of(userMessage, assistantMessage)
            );

            log.info(
                    "Conversation memory updated: {}",
                    memoryId
            );

            return response;

        } catch (Exception e) {

            log.error(
                    "Error processing conversation: {}",
                    memoryId,
                    e
            );

            throw e;
        }
    }

    private String createMemoryId(String conversationId) {

        if (conversationId == null || conversationId.isBlank()) {
            throw new IllegalArgumentException(
                    "Conversation ID cannot be empty"
            );
        }

        if (conversationId.length() > 100) {
            throw new IllegalArgumentException(
                    "Invalid conversation ID"
            );
        }

        String customerId = customerService.getCurrentCustomerId();

        return customerId + ":" + conversationId;
    }
}