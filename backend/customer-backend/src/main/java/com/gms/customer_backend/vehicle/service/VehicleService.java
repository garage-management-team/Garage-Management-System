package com.gms.customer_backend.vehicle.service;

import com.gms.customer_backend.customer.entity.Customer;
import com.gms.customer_backend.customer.service.CustomerService;
import com.gms.customer_backend.vehicle.dto.VehicleCreateRequest;
import com.gms.customer_backend.vehicle.dto.VehicleResponse;
import com.gms.customer_backend.vehicle.entity.Vehicle;
import com.gms.customer_backend.vehicle.repository.VehicleRepository;
import com.gms.customer_backend.booking.repository.BookingRepository;
import com.gms.customer_backend.common.exception.VehicleNotFoundException;
import com.gms.customer_backend.common.exception.VehicleHasBookingsException;
import com.gms.customer_backend.vehicle.dto.VehicleUpdateRequest;
import com.gms.customer_backend.booking.service.BookingService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import lombok.AllArgsConstructor;
import java.util.List;
import java.util.UUID;

@Service
@AllArgsConstructor
public class VehicleService {

    private final BookingRepository bookingRepository;
    private final VehicleRepository vehicleRepository;
    private final CustomerService customerService;
    private final BookingService bookingService;

    // Add new vehicle
    public VehicleResponse addVehicle(VehicleCreateRequest request) {

        Customer customer = customerService.getCurrentCustomer();

        String registrationNumber =
                request.getRegistrationNumber().trim().toUpperCase();

        if (vehicleRepository.existsByRegistrationNumber(registrationNumber)) {
            throw new IllegalArgumentException(
                    "Vehicle registration number already exists"
            );
        }

        Vehicle vehicle = new Vehicle();

        vehicle.setCustomer(customer);
        vehicle.setRegistrationNumber(registrationNumber);
        vehicle.setBrand(request.getBrand().trim());
        vehicle.setModel(request.getModel().trim());
        vehicle.setManufactureYear(request.getManufactureYear());
        vehicle.setVehicleType(request.getVehicleType());
        vehicle.setColor(request.getColor());
        vehicle.setServiceIntervalDays(request.getServiceIntervalDays());
        Vehicle savedVehicle = vehicleRepository.save(vehicle);

        return mapToResponse(savedVehicle);
    }

    // Get all vehicles belonging to logged-in customer
    public List<VehicleResponse> getMyVehicles() {

        Customer customer = customerService.getCurrentCustomer();

        List<Vehicle> vehicles =
                vehicleRepository.findAllByCustomer_CustomerId(
                        customer.getCustomerId()
                );

        return vehicles.stream()
                .map(this::mapToResponse)
                .toList();
    }


    public VehicleResponse getVehicleById(UUID vehicleId) {

        Customer customer = customerService.getCurrentCustomer();

        Vehicle vehicle = vehicleRepository
                .findByVehicleIdAndCustomer_CustomerId(
                        vehicleId,
                        customer.getCustomerId()
                )
                .orElseThrow(() -> new VehicleNotFoundException(
                        "Vehicle not found"
                ));

        return mapToResponse(vehicle);
    }

    // Convert Vehicle entity into VehicleResponse
    private VehicleResponse mapToResponse(Vehicle vehicle) {

        return new VehicleResponse(
                vehicle.getVehicleId(),
                vehicle.getRegistrationNumber(),
                vehicle.getBrand(),
                vehicle.getModel(),
                vehicle.getManufactureYear(),
                vehicle.getVehicleType(),
                vehicle.getColor(),
                vehicle.getServiceIntervalDays(),
                vehicle.getCreatedAt(),
                vehicle.getUpdatedAt()
        );
    }

    @Transactional
    public VehicleResponse updateVehicle(
            UUID vehicleId,
            VehicleUpdateRequest request) {

        Customer customer = customerService.getCurrentCustomer();

        Vehicle vehicle = vehicleRepository
                .findByVehicleIdAndCustomer_CustomerId(
                        vehicleId,
                        customer.getCustomerId()
                )
                .orElseThrow(() -> new VehicleNotFoundException(
                        "Vehicle not found"
                ));

        vehicle.setBrand(request.getBrand().trim());
        vehicle.setModel(request.getModel().trim());
        vehicle.setManufactureYear(request.getManufactureYear());
        vehicle.setVehicleType(request.getVehicleType());
        vehicle.setColor(request.getColor());
        vehicle.setServiceIntervalDays(request.getServiceIntervalDays());

        Vehicle updatedVehicle = vehicleRepository.save(vehicle);
        bookingService.recalculateNextServiceDatesForVehicle(
                vehicleId,
                request.getServiceIntervalDays()
        );

        return mapToResponse(updatedVehicle);
    }

    public void deleteVehicle(UUID vehicleId) {

        Customer customer = customerService.getCurrentCustomer();

        Vehicle vehicle = vehicleRepository
                .findByVehicleIdAndCustomer_CustomerId(
                        vehicleId,
                        customer.getCustomerId()
                )
                .orElseThrow(() -> new VehicleNotFoundException(
                        "Vehicle not found"
                ));

        if (bookingRepository.existsByVehicle_VehicleId(vehicleId)) {
            throw new VehicleHasBookingsException(
                    "This vehicle cannot be deleted because it has existing bookings."
            );
        }

        vehicleRepository.delete(vehicle);
    }

}