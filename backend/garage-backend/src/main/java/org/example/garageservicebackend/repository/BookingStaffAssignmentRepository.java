package org.example.garageservicebackend.repository;

import org.example.garageservicebackend.entity.BookingStaffAssignment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.example.garageservicebackend.entity.Booking.BookingStatus;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.time.LocalTime;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface BookingStaffAssignmentRepository
        extends JpaRepository<BookingStaffAssignment, UUID> {

    Optional<BookingStaffAssignment> findByBookingBookingId(UUID bookingId);

    List<BookingStaffAssignment> findByStaffStaffId(UUID staffId);

    boolean existsByBookingBookingId(UUID bookingId);

    @Query("""
        SELECT CASE WHEN COUNT(a) > 0 THEN true ELSE false END
        FROM BookingStaffAssignment a
        JOIN a.booking existingBooking
        JOIN existingBooking.slot existingSlot
        JOIN a.staff staff
        WHERE staff.staffId = :staffId
          AND existingBooking.bookingId <> :bookingId
          AND existingBooking.bookingStatus IN :statuses
          AND existingSlot.slotDate = :slotDate
          AND existingSlot.startTime < :requestedEnd
          AND existingSlot.endTime > :requestedStart
        """)
    boolean existsOverlappingAssignment(
            @Param("staffId") UUID staffId,
            @Param("bookingId") UUID bookingId,
            @Param("statuses") List<BookingStatus> statuses,
            @Param("slotDate") LocalDate slotDate,
            @Param("requestedStart") LocalTime requestedStart,
            @Param("requestedEnd") LocalTime requestedEnd
    );
}