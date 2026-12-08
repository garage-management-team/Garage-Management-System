package com.gms.customer_backend.common.exception;

public class VehicleHasBookingsException extends RuntimeException {

    public VehicleHasBookingsException(String message) {
        super(message);
    }
}