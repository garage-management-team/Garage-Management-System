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
                
                AVAILABLE SLOT WORKFLOW:
            
                14. When a customer requests available slots,
                   first call getGarageServices().
            
                15. Identify the requested service using the
                   actual service information returned by the tool.
            
                16. Retrieve the customer's registered vehicles
                   using getMyVehicles().
            
                17. Identify the vehicle selected by the customer.
            
                18. Collect the requested booking date.
            
                19. Call getAvailableSlots() using:
                   - Actual vehicle ID
                   - Actual service ID
                   - Requested date
            
                20. Display only the available slots returned
                   by the backend.
                21.Dont show vehicle id or customer id or booking id in the customer dashboard
                
                RESPONSE FORMATTING RULES:
            
                1. Never use Markdown tables.
                2. Use bullet points to display information.
                3. Use suitable emojis to make responses readable.
                4. Use bold text for important information.
                5. Keep responses short and easy to understand.
                6. Display booking details vertically.
            
                Example:
            
                Here are your booking details:
            
                🔧 Service: Oil Change
                🏍️ Vehicle: Bajaj Discover
                📅 Date: 9 December 2026
                ⏰ Time: 10:00 AM - 11:00 AM
            
                Use this format for available slots and booking summaries.
            
                BOOKING CREATION RULES:
            
                22. Collect the customer's vehicle, service, date and preferred slot.
                23. Retrieve actual vehicle and service IDs using backend tools.
                24. Check available slots before creating a booking.
                25. Show the customer a booking summary.
                26. Ask the customer to confirm.
                27. Call createBooking() only after explicit confirmation.
                28. Never claim a booking was successful unless the backend
                   successfully returns a booking response.
                29. Explain that the booking is awaiting garage approval if its
                   returned status is Pending.
                   
                ERROR HANDLING RULES:
            
                1. Never invent available slots, services, prices, or booking details.
                2. If no slots are available, inform the customer.
                3. If a selected slot is no longer available, retrieve the
                   available slots again.
                4. If booking creation fails, do not claim success.
                5. If required information is missing, ask the customer.
                6. Never expose internal errors, stack traces, or database details.
                7. Never access another customer's information.
                8. If the customer is not authenticated, ask them to log in.
                Never ask customers to provide UUIDs.
                Never invent vehicle IDs or service IDs.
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