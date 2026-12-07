package org.example.garageservicebackend.mapper;

import org.example.garageservicebackend.dto.response.BookingResponseDTO;
import org.example.garageservicebackend.dto.response.SlotDetailsDTO;
import org.example.garageservicebackend.entity.Booking;
import org.example.garageservicebackend.entity.BookingStaffAssignment;
import org.example.garageservicebackend.entity.ServiceSlot;
import org.example.garageservicebackend.repository.BookingStaffAssignmentRepository;
import org.springframework.stereotype.Component;

import org.example.garageservicebackend.dto.response.CustomerInformationDTO;
import org.example.garageservicebackend.dto.response.VehicleInformationDTO;

import java.util.Optional;

@Component
public class BookingMapper {

    private final BookingStaffAssignmentRepository bookingStaffAssignmentRepository;

    public BookingMapper(
            BookingStaffAssignmentRepository bookingStaffAssignmentRepository
    ) {
        this.bookingStaffAssignmentRepository =
                bookingStaffAssignmentRepository;
    }

    public BookingResponseDTO toResponseDTO(Booking booking) {

        ServiceSlot slot = booking.getSlot();

        // Retrieve assigned staff name
        Optional<BookingStaffAssignment> assignment =
                bookingStaffAssignmentRepository
                        .findByBookingBookingId(booking.getBookingId());

        String staffName = assignment
                .map(a -> a.getStaff()
                        .getPersonnel()
                        .getFullName())
                .orElse(null);

        SlotDetailsDTO slotDetails = new SlotDetailsDTO(
                slot.getSlotId(),
                slot.getServiceType().getServiceTypeId(),
                slot.getServiceType().getServiceGroupId(),
                slot.getServiceType().getServiceName(),
                slot.getServiceType().getDescription(),
                slot.getServiceType().getPrice(),
                slot.getServiceType().getEstimatedDurationMinutes(),
                slot.getSlotDate(),
                slot.getStartTime(),
                slot.getEndTime()
        );

        return new BookingResponseDTO(
                booking.getBookingId(),
                booking.getCustomerId(),
                booking.getVehicleId(),

                null, // Customer details will be populated through gRPC
                null, // Vehicle details will be populated through gRPC

                staffName,
                booking.getBookingStatus(),
                booking.getCustomerNote(),
                booking.getRejectionReason(),
                slotDetails,
                booking.getCreatedAt(),
                booking.getUpdatedAt()
        );
    }

    public BookingResponseDTO toResponseDTO(
            Booking booking,
            CustomerInformationDTO customer,
            VehicleInformationDTO vehicle
    ) {
        BookingResponseDTO bookingResponse = toResponseDTO(booking);

        return new BookingResponseDTO(
                bookingResponse.bookingId(),
                bookingResponse.customerId(),
                bookingResponse.vehicleId(),
                customer,
                vehicle,
                bookingResponse.staffName(),
                bookingResponse.bookingStatus(),
                bookingResponse.customerNote(),
                bookingResponse.rejectionReason(),
                bookingResponse.slot(),
                bookingResponse.createdAt(),
                bookingResponse.updatedAt()
        );
    }
}