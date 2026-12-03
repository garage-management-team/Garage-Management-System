package org.example.garageservicebackend.dto.response;

import org.example.garageservicebackend.entity.Booking.BookingStatus;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.UUID;

public record DashboardResponseDTO(

        // Summary cards
        long totalBookings,
        long pendingBookings,
        long confirmedBookings,
        long availableServiceSlots,

        // Booking overview chart
        List<MonthlyBookingDTO> monthlyBookings,

        // Booking status chart
        List<BookingStatusCountDTO> bookingStatusDistribution,

        // Recent bookings table
        List<DashboardBookingDTO> recentBookings,

        // Upcoming appointments
        List<DashboardBookingDTO> upcomingAppointments

) {

    public record MonthlyBookingDTO(
            String month,
            long bookingCount
    ) {}

    public record BookingStatusCountDTO(
            BookingStatus status,
            long count
    ) {}

    public record DashboardBookingDTO(
            UUID bookingId,
            String serviceName,
            LocalDate slotDate,
            LocalTime startTime,
            BookingStatus bookingStatus
    ) {}
}