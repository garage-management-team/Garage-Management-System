package com.gms.customer_backend.booking.repository;

import com.gms.customer_backend.booking.entity.Booking;
import com.gms.customer_backend.booking.entity.BookingStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.time.LocalDate;

@Repository
public interface BookingRepository extends JpaRepository<Booking, UUID> {

    // Get all bookings belonging to a customer
    List<Booking> findAllByCustomer_CustomerId(UUID customerId);

    // Find a particular booking belonging to a customer
    Optional<Booking> findByBookingIdAndCustomer_CustomerId(
            UUID bookingId,
            UUID customerId
    );

    // Get customer bookings by status
    List<Booking> findAllByCustomer_CustomerIdAndStatus(
            UUID customerId,
            BookingStatus status
    );

    List<Booking> findAllByVehicle_VehicleIdAndStatus(
            UUID vehicleId,
            BookingStatus status
    );

    // Check whether a booking belongs to a customer
    boolean existsByBookingIdAndCustomer_CustomerId(
            UUID bookingId,
            UUID customerId
    );

    // Get accepted bookings with upcoming service dates
    List<Booking>
    findAllByCustomer_CustomerIdAndStatusAndNextServiceDateBetweenOrderByNextServiceDateAsc(
            UUID customerId,
            BookingStatus status,
            LocalDate startDate,
            LocalDate endDate
    );
    boolean existsByVehicle_VehicleId(UUID vehicleId);
}