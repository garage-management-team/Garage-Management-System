package org.example.garageservicebackend.service;

import lombok.RequiredArgsConstructor;

import org.example.garageservicebackend.dto.request.CreateServiceSlotRequest;
import org.example.garageservicebackend.dto.request.UpdateServiceSlotRequest;
import org.example.garageservicebackend.dto.response.ServiceSlotResponse;

import org.example.garageservicebackend.entity.GarageManager;
import org.example.garageservicebackend.entity.ServiceSlot;
import org.example.garageservicebackend.entity.ServiceType;
import org.example.garageservicebackend.entity.Booking;

import org.example.garageservicebackend.mapper.ServiceSlotMapper;

import org.example.garageservicebackend.repository.GarageManagerRepository;
import org.example.garageservicebackend.repository.ServiceSlotRepository;
import org.example.garageservicebackend.repository.ServiceTypeRepository;
import org.example.garageservicebackend.repository.BookingRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;

import java.util.UUID;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ServiceSlotService {

    private final ServiceSlotRepository serviceSlotRepository;
    private final ServiceTypeRepository serviceTypeRepository;
    private final GarageManagerRepository garageManagerRepository;
    private final BookingRepository bookingRepository;
    private final ServiceSlotMapper serviceSlotMapper;

    @Transactional
    public ServiceSlotResponse createServiceSlot(
            CreateServiceSlotRequest request,
            UUID managerId) {

        // 1. Find the service type
        ServiceType serviceType = serviceTypeRepository
                .findById(request.getServiceTypeId())
                .orElseThrow(() ->
                        new IllegalArgumentException("Service type not found"));

        // 2. Find the garage manager
        GarageManager manager = garageManagerRepository
                .findById(managerId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Garage manager not found"));

        // 3. Check whether the service type is active
        if (!serviceType.isActive()) {
            throw new IllegalArgumentException(
                    "Cannot create a slot for an inactive service type");
        }

        // 4. Validate service duration
        Integer duration = serviceType.getEstimatedDurationMinutes();

        if (duration == null || duration <= 0) {
            throw new IllegalArgumentException(
                    "Service duration must be greater than zero");
        }

        // 5. Validate that the start time is not in the past
        if (request.getSlotDate().isEqual(
                LocalDate.now(ZoneId.of("Asia/Colombo")))
                && request.getStartTime().isBefore(
                LocalTime.now(ZoneId.of("Asia/Colombo")))) {

            throw new IllegalArgumentException(
                    "Start time cannot be in the past");
        }

        // 6. Calculate end time automatically
        LocalTime endTime = request.getStartTime().plusMinutes(duration);

        if (!endTime.isAfter(request.getStartTime())) {
            throw new IllegalArgumentException(
                    "Service slot end time must be after start time.");
        }

        // 7. Check overlapping slots
        boolean slotOverlaps =
                serviceSlotRepository
                        .existsBySlotDateAndActiveTrueAndStartTimeLessThanAndEndTimeGreaterThan(
                                request.getSlotDate(),
                                endTime,
                                request.getStartTime()
                        );

        if (slotOverlaps) {
            throw new IllegalArgumentException(
                    "Another active slot already exists during the selected time");
        }

        // 8. Set timestamps
        OffsetDateTime now = OffsetDateTime.now(ZoneOffset.UTC);

        // 9. Create service slot
        ServiceSlot slot = new ServiceSlot();

        slot.setServiceType(serviceType);
        slot.setCreatedBy(manager);
        slot.setSlotDate(request.getSlotDate());
        slot.setStartTime(request.getStartTime());
        slot.setEndTime(endTime);
        slot.setVehicleCapacity(request.getVehicleCapacity());
        slot.setActive(true);
        slot.setCreatedAt(now);
        slot.setUpdatedAt(now);

        // 10. Save service slot
        ServiceSlot savedSlot = serviceSlotRepository.save(slot);

        // 11. Convert entity into response DTO
        return mapToResponse(savedSlot);
    }

    // Reusable method to count pending and confirmed bookings
    private long getBookedVehicles(UUID slotId) {

        return bookingRepository.countBySlotSlotIdAndBookingStatusIn(
                slotId,
                List.of(
                        Booking.BookingStatus.PENDING,
                        Booking.BookingStatus.CONFIRMED
                )
        );
    }

    // Convert ServiceSlot entity into response DTO
    private ServiceSlotResponse mapToResponse(ServiceSlot slot) {

        // 1. Count booked vehicles
        long bookedVehicles = getBookedVehicles(slot.getSlotId());

        // 2. Calculate remaining spaces
        long availableSpaces = Math.max(
                0,
                slot.getVehicleCapacity() - bookedVehicles
        );

        // 3. Determine availability status
        String availabilityStatus;

        if (!slot.isActive()) {
            availabilityStatus = "INACTIVE";
        } else if (availableSpaces == 0) {
            availabilityStatus = "FULLY_BOOKED";
        } else if (bookedVehicles == 0) {
            availabilityStatus = "AVAILABLE";
        } else {
            availabilityStatus = "PARTIALLY_BOOKED";
        }

        // 4. Delegate entity-to-DTO conversion to mapper
        return serviceSlotMapper.toResponse(
                slot,
                bookedVehicles,
                availableSpaces,
                availabilityStatus
        );
    }

    @Transactional(readOnly = true)
    public List<ServiceSlotResponse> getAllServiceSlots() {

        return serviceSlotRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public ServiceSlotResponse getServiceSlotById(UUID slotId) {

        ServiceSlot slot = serviceSlotRepository.findById(slotId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Service slot not found"));

        return mapToResponse(slot);
    }

    // Update service slot
    @Transactional
    public ServiceSlotResponse updateServiceSlot(
            UUID slotId,
            UpdateServiceSlotRequest request) {

        // 1. Find existing service slot
        ServiceSlot slot = serviceSlotRepository.findById(slotId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Service slot not found"));

        // 2. Check whether the service type has changed
        boolean serviceTypeChanged =
                !slot.getServiceType().getServiceTypeId()
                        .equals(request.getServiceTypeId());

        // 3. Count existing bookings
        long bookedVehicles = getBookedVehicles(slotId);

        boolean hasBookings = bookedVehicles > 0;

        // 4. Prevent important changes when the slot has existing bookings
        if (hasBookings) {

            boolean dateChanged =
                    !slot.getSlotDate().equals(request.getSlotDate());

            boolean startTimeChanged =
                    !slot.getStartTime().equals(request.getStartTime());

            if (serviceTypeChanged || dateChanged || startTimeChanged) {
                throw new IllegalArgumentException(
                        "Cannot change service type, date or start time because this slot has existing bookings");
            }
        }

        // 5. Find the requested service type
        ServiceType serviceType = serviceTypeRepository
                .findById(request.getServiceTypeId())
                .orElseThrow(() ->
                        new IllegalArgumentException("Service type not found"));

        // 6. Only require an active service type when changing the service type
        if (serviceTypeChanged && !serviceType.isActive()) {
            throw new IllegalArgumentException(
                    "Cannot change slot to an inactive service type");
        }

        // 7. Validate service duration
        Integer duration = serviceType.getEstimatedDurationMinutes();

        if (duration == null || duration <= 0) {
            throw new IllegalArgumentException(
                    "Service duration must be greater than zero");
        }

        // 8. Validate that the start time is not in the past
        LocalDate today = LocalDate.now(ZoneId.of("Asia/Colombo"));

        if (request.getSlotDate().isEqual(today)
                && request.getStartTime().isBefore(
                LocalTime.now(ZoneId.of("Asia/Colombo")))) {

            throw new IllegalArgumentException(
                    "Start time cannot be in the past");
        }

        // 9. Calculate end time automatically
        LocalTime endTime = request.getStartTime().plusMinutes(duration);

        if (!endTime.isAfter(request.getStartTime())) {
            throw new IllegalArgumentException(
                    "Service slot end time must be after start time. Slots cannot extend beyond midnight");
        }

        // 10. Check overlapping slots
        boolean slotOverlaps =
                serviceSlotRepository
                        .existsBySlotDateAndActiveTrueAndStartTimeLessThanAndEndTimeGreaterThanAndSlotIdNot(
                                request.getSlotDate(),
                                endTime,
                                request.getStartTime(),
                                slotId
                        );

        if (slotOverlaps) {
            throw new IllegalArgumentException(
                    "Another active slot already exists during the selected time");
        }

        // 11. Prevent reducing capacity below existing bookings
        if (request.getVehicleCapacity() < bookedVehicles) {
            throw new IllegalArgumentException(
                    "Vehicle capacity cannot be less than the number of existing bookings");
        }

        // 12. Update service slot
        slot.setServiceType(serviceType);
        slot.setSlotDate(request.getSlotDate());
        slot.setStartTime(request.getStartTime());
        slot.setEndTime(endTime);
        slot.setVehicleCapacity(request.getVehicleCapacity());
        slot.setUpdatedAt(OffsetDateTime.now(ZoneOffset.UTC));

        // 13. Save updated slot
        ServiceSlot updatedSlot = serviceSlotRepository.save(slot);

        return mapToResponse(updatedSlot);
    }

    @Transactional
    public void deactivateServiceSlot(UUID slotId) {

        // 1. Find service slot
        ServiceSlot slot = serviceSlotRepository.findById(slotId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Service slot not found"));

        // 2. Check whether the slot is already inactive
        if (!slot.isActive()) {
            throw new IllegalArgumentException(
                    "Service slot is already inactive");
        }

        // 3. Count existing bookings
        long bookedVehicles = getBookedVehicles(slotId);

        // 4. Prevent deactivation when bookings exist
        if (bookedVehicles > 0) {
            throw new IllegalArgumentException(
                    "Cannot deactivate a service slot with existing pending or confirmed bookings");
        }

        // 5. Deactivate service slot
        slot.setActive(false);
        slot.setUpdatedAt(OffsetDateTime.now(ZoneOffset.UTC));

        serviceSlotRepository.save(slot);
    }

    @Transactional
    public void activateServiceSlot(UUID slotId) {

        // 1. Find the service slot
        ServiceSlot slot = serviceSlotRepository.findById(slotId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Service slot not found"));

        // 2. Check whether the slot is already active
        if (slot.isActive()) {
            throw new IllegalArgumentException(
                    "Service slot is already active");
        }

        // 3. Check whether the service type is active
        if (!slot.getServiceType().isActive()) {
            throw new IllegalArgumentException(
                    "Cannot activate a slot for an inactive service type");
        }

        // 4. Validate that the slot is not in the past
        LocalDate today = LocalDate.now(ZoneId.of("Asia/Colombo"));
        LocalTime currentTime = LocalTime.now(ZoneId.of("Asia/Colombo"));

        if (slot.getSlotDate().isBefore(today)
                || (slot.getSlotDate().isEqual(today)
                && slot.getStartTime().isBefore(currentTime))) {

            throw new IllegalArgumentException(
                    "Cannot activate a service slot in the past");
        }

        // 5. Check existing bookings against capacity
        long bookedVehicles = getBookedVehicles(slotId);

        if (slot.getVehicleCapacity() < bookedVehicles) {
            throw new IllegalArgumentException(
                    "Vehicle capacity cannot be less than existing bookings");
        }

        // 6. Check for overlapping active slots
        boolean slotOverlaps =
                serviceSlotRepository
                        .existsBySlotDateAndActiveTrueAndStartTimeLessThanAndEndTimeGreaterThanAndSlotIdNot(
                                slot.getSlotDate(),
                                slot.getEndTime(),
                                slot.getStartTime(),
                                slotId
                        );

        if (slotOverlaps) {
            throw new IllegalArgumentException(
                    "Another active slot already exists during the selected time");
        }

        // 7. Activate the service slot
        slot.setActive(true);
        slot.setUpdatedAt(OffsetDateTime.now(ZoneOffset.UTC));

        // 8. Save the updated slot
        serviceSlotRepository.save(slot);
    }

    @Transactional(readOnly = true)
    public List<ServiceSlotResponse> getAvailableServiceSlots(
            UUID serviceTypeId,
            LocalDate slotDate) {

        // 1. Find the requested service type
        ServiceType serviceType = serviceTypeRepository
                .findById(serviceTypeId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Service type not found"));

        // 2. Only allow active service type versions
        if (!serviceType.isActive()) {
            throw new IllegalArgumentException(
                    "Cannot retrieve available slots for an inactive service type");
        }

        // 3. Get current date and time
        LocalDate today = LocalDate.now(ZoneId.of("Asia/Colombo"));
        LocalTime currentTime = LocalTime.now(ZoneId.of("Asia/Colombo"));

        // 4. Retrieve available slots
        return serviceSlotRepository
                .findByServiceTypeServiceTypeIdAndSlotDateAndActiveTrue(
                        serviceTypeId,
                        slotDate
                )
                .stream()
                .map(this::mapToResponse)
                .filter(slot -> slot.getAvailableSpaces() > 0)
                .filter(slot -> {
                    if (slotDate.isEqual(today)) {
                        return slot.getStartTime().isAfter(currentTime);
                    }

                    return slotDate.isAfter(today);
                })
                .toList();
    }
}