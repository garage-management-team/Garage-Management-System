package com.gms.customer_backend.ai.tools;

import com.gms.customer_backend.booking.dto.request.AvailableSlotRequest;
import com.gms.customer_backend.booking.dto.response.AvailableSlotResponse;
import com.gms.customer_backend.booking.dto.response.GarageServiceResponse;
import com.gms.customer_backend.booking.service.BookingService;
import com.gms.customer_backend.customer.service.CustomerService;

import org.springframework.ai.tool.annotation.Tool;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Component
public class GarageInformationTools {

    private final BookingService bookingService;
    private final CustomerService customerService;

    public GarageInformationTools(
            BookingService bookingService,
            CustomerService customerService
    ) {
        this.bookingService = bookingService;
        this.customerService = customerService;
    }

    @Tool(description = """
        Retrieve all active services offered by the garage.

        Use this tool when a customer asks about:
        - Available garage services
        - Service names
        - Service descriptions
        - Service prices
        - Estimated service durations

        IMPORTANT:
        When a customer wants to check available slots,
        retrieve the service ID from this tool.

        Match the customer's requested service name
        with the returned service information.

        Never invent service IDs or service information.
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
            result.append("Service ID: ")
                    .append(service.getServiceId())
                    .append("\n");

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

    @Tool(description = """
            Retrieve available booking slots for the authenticated customer.

            Required parameters:
            - vehicleId
            - serviceId
            - date

            Use this tool when a customer wants to find available
            appointment slots for a garage service.

            The vehicle must belong to the authenticated customer.

            Only return slots provided by the backend.
            Never invent available slots.
            """)
    public List<AvailableSlotResponse> getAvailableSlots(
            UUID vehicleId,
            UUID serviceId,
            LocalDate date
    ) {

        if (vehicleId == null || serviceId == null || date == null) {
            throw new IllegalArgumentException(
                    "Vehicle ID, service ID and date are required."
            );
        }

        AvailableSlotRequest request = new AvailableSlotRequest();

        request.setVehicleId(vehicleId);
        request.setServiceId(serviceId);
        request.setDate(date);

        UUID customerId = UUID.fromString(
                customerService.getCurrentCustomerId()
        );

        return bookingService.getAvailableSlots(
                customerId,
                request
        );
    }
}