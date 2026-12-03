package org.example.garageservicebackend.repository;

import org.example.garageservicebackend.entity.ServiceSlot;
import org.springframework.data.jpa.repository.JpaRepository;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import java.time.LocalTime;

public interface ServiceSlotRepository
        extends JpaRepository<ServiceSlot, UUID> {

    List<ServiceSlot> findByServiceTypeServiceTypeId(UUID serviceTypeId);

    List<ServiceSlot> findBySlotDateAndActiveTrue(LocalDate slotDate);

    List<ServiceSlot> findByServiceTypeServiceTypeIdAndSlotDateAndActiveTrue(
            UUID serviceTypeId,
            LocalDate slotDate
    );

    boolean existsBySlotDateAndActiveTrueAndStartTimeLessThanAndEndTimeGreaterThan(
            LocalDate slotDate,
            LocalTime endTime,
            LocalTime startTime
    );

    boolean existsBySlotDateAndActiveTrueAndStartTimeLessThanAndEndTimeGreaterThanAndSlotIdNot(
            LocalDate slotDate,
            LocalTime endTime,
            LocalTime startTime,
            UUID slotId
    );
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT s FROM ServiceSlot s WHERE s.slotId = :slotId")
    Optional<ServiceSlot> findByIdWithLock(@Param("slotId") UUID slotId);

    // Dashboard: Retrieve active slots scheduled for today or in the future
    List<ServiceSlot> findByActiveTrueAndSlotDateGreaterThanEqual(
            LocalDate date
    );
}