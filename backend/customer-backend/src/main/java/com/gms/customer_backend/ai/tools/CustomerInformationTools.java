package com.gms.customer_backend.ai.tools;

import com.gms.customer_backend.customer.dto.CustomerProfileResponse;
import com.gms.customer_backend.customer.service.CustomerService;
import com.gms.customer_backend.vehicle.dto.VehicleResponse;
import com.gms.customer_backend.vehicle.service.VehicleService;

import org.springframework.ai.tool.annotation.Tool;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class CustomerInformationTools {

    private final CustomerService customerService;
    private final VehicleService vehicleService;

    public CustomerInformationTools(
            CustomerService customerService,
            VehicleService vehicleService
    ) {
        this.customerService = customerService;
        this.vehicleService = vehicleService;
    }

    @Tool(description = """
            Retrieve the personal profile information of the currently
            authenticated customer.

            Use this tool when the customer asks about:
            - Their name
            - Their email address
            - Their phone number
            - Their personal profile information

            Only retrieve information belonging to the currently
            authenticated customer.
            Never request or expose password information.
            """)
    public CustomerProfileResponse getMyPersonalInformation() {

        return customerService.getCurrentCustomerProfile();
    }

    @Tool(description = """
            Retrieve all vehicles registered under the currently
            authenticated customer's account.

            Use this tool when the customer asks about:
            - Their registered vehicles
            - Their vehicle count
            - Their vehicle registration numbers
            - Vehicle brands and models
            - Vehicle manufacture years
            - Vehicle types and colours

            Only return vehicles belonging to the currently
            authenticated customer.

            Never invent vehicle information.
            """)
    public List<VehicleResponse> getMyVehicles() {

        return vehicleService.getMyVehicles();
    }
}