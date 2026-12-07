package org.example.garageservicebackend.service;

import com.gms.grpc.customer.BookingCustomerRequest;
import com.gms.grpc.customer.BookingCustomerResponse;
import com.gms.grpc.customer.CustomerInformationServiceGrpc;
import org.example.garageservicebackend.dto.response.CustomerInformationDTO;
import org.example.garageservicebackend.dto.response.VehicleInformationDTO;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
public class CustomerInformationService {

    private final CustomerInformationServiceGrpc.CustomerInformationServiceBlockingStub customerInformationStub;

    public CustomerInformationService(
            CustomerInformationServiceGrpc.CustomerInformationServiceBlockingStub customerInformationStub) {
        this.customerInformationStub = customerInformationStub;
    }

    public CustomerVehicleDetailsDTO getCustomerAndVehicleDetails(
            UUID customerId,
            UUID vehicleId) {

        BookingCustomerRequest request = BookingCustomerRequest.newBuilder()
                .setCustomerId(customerId.toString())
                .setVehicleId(vehicleId.toString())
                .build();

        BookingCustomerResponse response =
                customerInformationStub.getBookingCustomerDetails(request);

        CustomerInformationDTO customer = new CustomerInformationDTO(
                response.getCustomer().getName(),
                response.getCustomer().getEmail(),
                response.getCustomer().getPhone()
        );

        VehicleInformationDTO vehicle = new VehicleInformationDTO(
                response.getVehicle().getRegistrationNumber(),
                response.getVehicle().getModel(),
                response.getVehicle().getVehicleType(),
                response.getVehicle().getManufactureYear()
        );

        return new CustomerVehicleDetailsDTO(customer, vehicle);
    }

    public record CustomerVehicleDetailsDTO(
            CustomerInformationDTO customer,
            VehicleInformationDTO vehicle) {
    }
}