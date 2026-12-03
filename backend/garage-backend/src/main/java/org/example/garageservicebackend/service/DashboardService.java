package org.example.garageservicebackend.service;

import lombok.RequiredArgsConstructor;

import org.example.garageservicebackend.dto.response.DashboardResponseDTO;
import org.example.garageservicebackend.dto.response.ServiceSlotResponse;
import org.example.garageservicebackend.entity.Booking;
import org.example.garageservicebackend.entity.Booking.BookingStatus;
import org.example.garageservicebackend.repository.BookingRepository;

import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.OffsetDateTime;
import java.time.YearMonth;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DashboardService {

    private static final ZoneId ZONE = ZoneId.of("Asia/Colombo");

    private final BookingRepository bookingRepository;
    private final ServiceSlotService serviceSlotService;

    public DashboardResponseDTO getDashboardData() {

        // 1. Calculate summary statistics
        long totalBookings = bookingRepository.count();

        long pendingBookings =
                bookingRepository.countByBookingStatus(BookingStatus.PENDING);

        long confirmedBookings =
                bookingRepository.countByBookingStatus(BookingStatus.CONFIRMED);

        long availableServiceSlots = getAvailableServiceSlotCount();

        // 2. Get monthly booking statistics
        List<DashboardResponseDTO.MonthlyBookingDTO> monthlyBookings =
                getMonthlyBookings();

        // 3. Get booking status distribution
        List<DashboardResponseDTO.BookingStatusCountDTO> statusDistribution =
                getBookingStatusDistribution();

        // 4. Get recent bookings
        List<DashboardResponseDTO.DashboardBookingDTO> recentBookings =
                bookingRepository.findTop5ByOrderByCreatedAtDesc()
                        .stream()
                        .map(this::mapToDashboardBooking)
                        .toList();

        // 5. Get upcoming appointments
        LocalDate today = LocalDate.now(ZONE);
        LocalTime currentTime = LocalTime.now(ZONE);

        List<DashboardResponseDTO.DashboardBookingDTO> upcomingAppointments =
                bookingRepository.findUpcomingBookings(
                                BookingStatus.CONFIRMED,
                                today,
                                currentTime,
                                PageRequest.of(0, 5)
                        )
                        .getContent()
                        .stream()
                        .map(this::mapToDashboardBooking)
                        .toList();

        // 6. Return complete dashboard response
        return new DashboardResponseDTO(
                totalBookings,
                pendingBookings,
                confirmedBookings,
                availableServiceSlots,
                monthlyBookings,
                statusDistribution,
                recentBookings,
                upcomingAppointments
        );
    }

    // Calculate available service slots
    private long getAvailableServiceSlotCount() {

        LocalDate today = LocalDate.now(ZONE);
        LocalTime currentTime = LocalTime.now(ZONE);

        return serviceSlotService.getAllServiceSlots()
                .stream()
                .filter(ServiceSlotResponse::isActive)
                .filter(slot ->
                        slot.getSlotDate().isAfter(today)
                                || (slot.getSlotDate().isEqual(today)
                                && slot.getStartTime().isAfter(currentTime))
                )
                .filter(slot ->
                        !"FULLY_BOOKED".equals(slot.getAvailabilityStatus())
                )
                .count();
    }

    // Calculate bookings for the last six months
    private List<DashboardResponseDTO.MonthlyBookingDTO> getMonthlyBookings() {

        YearMonth currentMonth = YearMonth.now(ZONE);
        YearMonth startMonth = currentMonth.minusMonths(5);

        OffsetDateTime startDate = startMonth
                .atDay(1)
                .atStartOfDay(ZONE)
                .toOffsetDateTime();

        Map<YearMonth, Long> monthlyCounts = new HashMap<>();

        // Initialize all six months with zero bookings
        for (int i = 0; i < 6; i++) {
            YearMonth month = startMonth.plusMonths(i);
            monthlyCounts.put(month, 0L);
        }

        // Retrieve bookings created during the six-month period
        List<Booking> bookings =
                bookingRepository.findByCreatedAtGreaterThanEqualOrderByCreatedAtAsc(
                        startDate
                );

        // Group bookings by their creation month
        for (Booking booking : bookings) {

            YearMonth bookingMonth = YearMonth.from(
                    booking.getCreatedAt()
                            .atZoneSameInstant(ZONE)
            );

            if (monthlyCounts.containsKey(bookingMonth)) {
                monthlyCounts.merge(bookingMonth, 1L, Long::sum);
            }
        }

        // Convert the results into DTOs
        DateTimeFormatter formatter =
                DateTimeFormatter.ofPattern("MMM yyyy");

        List<DashboardResponseDTO.MonthlyBookingDTO> result =
                new ArrayList<>();

        for (int i = 0; i < 6; i++) {

            YearMonth month = startMonth.plusMonths(i);

            result.add(
                    new DashboardResponseDTO.MonthlyBookingDTO(
                            month.format(formatter),
                            monthlyCounts.get(month)
                    )
            );
        }

        return result;
    }

    // Calculate booking status distribution
    private List<DashboardResponseDTO.BookingStatusCountDTO>
    getBookingStatusDistribution() {

        List<DashboardResponseDTO.BookingStatusCountDTO> result =
                new ArrayList<>();

        for (BookingStatus status : BookingStatus.values()) {

            long count = bookingRepository.countByBookingStatus(status);

            result.add(
                    new DashboardResponseDTO.BookingStatusCountDTO(
                            status,
                            count
                    )
            );
        }

        return result;
    }

    // Convert Booking entity into Dashboard DTO
    private DashboardResponseDTO.DashboardBookingDTO
    mapToDashboardBooking(Booking booking) {

        return new DashboardResponseDTO.DashboardBookingDTO(
                booking.getBookingId(),
                booking.getSlot().getServiceType().getServiceName(),
                booking.getSlot().getSlotDate(),
                booking.getSlot().getStartTime(),
                booking.getBookingStatus()
        );
    }
}