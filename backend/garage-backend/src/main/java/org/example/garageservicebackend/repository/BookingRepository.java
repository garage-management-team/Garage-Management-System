package org.example.garageservicebackend.repository;

import org.example.garageservicebackend.entity.Booking;
import org.example.garageservicebackend.entity.Booking.BookingStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.Optional;
import org.example.garageservicebackend.entity.ServiceSlot;

import java.util.List;
import java.util.UUID;

public interface BookingRepository
        extends JpaRepository<Booking, UUID> {

    List<Booking> findBySlotSlotId(UUID slotId);

    List<Booking> findByBookingStatus(BookingStatus bookingStatus);

    List<Booking> findByCustomerId(UUID customerId);

    boolean existsBySlotSlotIdAndCustomerId(UUID slotId, UUID customerId);

    // Count bookings for a particular service slot by status
    long countBySlotSlotIdAndBookingStatusIn(
            UUID slotId,
            List<BookingStatus> bookingStatuses
    );

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT s FROM ServiceSlot s WHERE s.slotId = :slotId")
    Optional<ServiceSlot> findByIdWithLock(
            @Param("slotId") UUID slotId
    );

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT b FROM Booking b WHERE b.bookingId = :bookingId")
    Optional<Booking> findBookingByIdWithLock(
            @Param("bookingId") UUID bookingId
    );
}