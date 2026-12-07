package com.gms.customer_backend.ai.tools;

import com.gms.customer_backend.booking.dto.response.GarageServiceResponse;
import com.gms.customer_backend.booking.service.BookingService;

import org.springframework.ai.tool.annotation.Tool;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class GarageInformationTools {

    private final BookingService bookingService;

    public GarageInformationTools(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @Tool(description = """
            Retrieve all active services offered by the garage.

            Use this tool when a customer asks about:
            - Available garage services
            - Service names
            - Service descriptions
            - Service prices
            - Estimated service durations

            Always use the returned information.
            Never invent service names, prices, or durations.
            """)
    public String getGarageServices() {

        List<GarageServiceResponse> services =
                bookingService.getActiveServices();

        if (services == null || services.isEmpty()) {
            return "Currently, no active garage services are available.";
        }

        StringBuilder result = new StringBuilder();

        result.append("Active Garage Services:\n\n");

        for (GarageServiceResponse service : services) {

            result.append("Service: ")
                    .append(service.getServiceName())
                    .append("\n");

            result.append("Description: ")
                    .append(service.getDescription())
                    .append("\n");

            result.append("Price: ")
                    .append(service.getPrice())
                    .append("\n");

            result.append("Estimated Duration: ")
                    .append(service.getEstimatedDurationMinutes())
                    .append(" minutes\n\n");
        }

        return result.toString();
    }
}