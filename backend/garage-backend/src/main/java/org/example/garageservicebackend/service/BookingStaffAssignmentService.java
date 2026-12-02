package org.example.garageservicebackend.service;

import lombok.RequiredArgsConstructor;
import org.example.garageservicebackend.dto.StaffAvailabilityResponse;
import org.example.garageservicebackend.entity.Booking;
import org.example.garageservicebackend.entity.Booking.BookingStatus;
import org.example.garageservicebackend.entity.BookingStaffAssignment;
import org.example.garageservicebackend.entity.GarageStaff;
import org.example.garageservicebackend.repository.BookingRepository;
import org.example.garageservicebackend.repository.BookingStaffAssignmentRepository;
import org.example.garageservicebackend.repository.GarageStaffRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class BookingStaffAssignmentService {

    private final BookingRepository bookingRepository;
    private final BookingStaffAssignmentRepository assignmentRepository;
    private final GarageStaffRepository garageStaffRepository;

    @Transactional(readOnly = true)
    public List<StaffAvailabilityResponse> getAvailableStaff(UUID bookingId) {

        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() ->
                        new RuntimeException("Booking not found"));

        if (booking.getBookingStatus() != BookingStatus.PENDING) {
            throw new RuntimeException(
                    "Staff can only be assigned to pending bookings");
        }

        if (assignmentRepository.existsByBookingBookingId(bookingId)) {
            throw new IllegalStateException(
                    "A staff member is already assigned to this booking"
            );
        }

        var slot = booking.getSlot();

        List<BookingStatus> blockingStatuses = List.of(
                BookingStatus.PENDING,
                BookingStatus.CONFIRMED
        );

        return garageStaffRepository.findByPersonnelActiveTrue()
                .stream()
                .filter(staff -> !assignmentRepository.existsOverlappingAssignment(
                        staff.getStaffId(),
                        bookingId,
                        blockingStatuses,
                        slot.getSlotDate(),
                        slot.getStartTime(),
                        slot.getEndTime()
                ))
                .map(staff -> new StaffAvailabilityResponse(
                        staff.getStaffId(),
                        staff.getPersonnel().getPersonnelId(),
                        staff.getPersonnel().getFullName(),
                        staff.getPersonnel().getEmail(),
                        staff.getSpecialization()
                ))
                .toList();
    }


    @Transactional
    public void assignStaff(UUID bookingId, UUID staffId) {

        Booking booking = bookingRepository.findBookingByIdWithLock(bookingId)
                .orElseThrow(() ->
                        new RuntimeException("Booking not found"));

        if (booking.getBookingStatus() != BookingStatus.PENDING) {
            throw new RuntimeException(
                    "Staff can only be assigned to pending bookings");
        }

        if (assignmentRepository.existsByBookingBookingId(bookingId)) {
            throw new IllegalStateException(
                    "A staff member is already assigned to this booking"
            );
        }

        GarageStaff staff = garageStaffRepository
                .findByStaffIdAndPersonnelActiveTrue(staffId)
                .orElseThrow(() ->
                        new RuntimeException("Active staff member not found"));

        var slot = booking.getSlot();

        List<BookingStatus> blockingStatuses = List.of(
                BookingStatus.PENDING,
                BookingStatus.CONFIRMED
        );

        boolean hasConflict = assignmentRepository.existsOverlappingAssignment(
                staffId,
                bookingId,
                blockingStatuses,
                slot.getSlotDate(),
                slot.getStartTime(),
                slot.getEndTime()
        );

        if (hasConflict) {
            throw new RuntimeException(
                    "This staff member already has another booking during this time");
        }

        BookingStaffAssignment assignment = new BookingStaffAssignment();
        assignment.setBooking(booking);
        assignment.setStaff(staff);
        assignment.setAssignedAt(java.time.OffsetDateTime.now());

        assignmentRepository.save(assignment);
    }
}