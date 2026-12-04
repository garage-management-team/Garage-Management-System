package com.gms.customer_backend.booking.dto.response;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.LocalDate;
import java.util.UUID;

@Getter
@AllArgsConstructor
public class UpcomingServiceResponse {

    private UUID bookingId;

    private UUID vehicleId;

    private String registrationNumber;

    private String brand;

    private String model;

    private String serviceName;

    private LocalDate bookingDate;

    private LocalDate nextServiceDate;

    private long daysUntilService;
}