package org.example.garageservicebackend.mapper;

import org.example.garageservicebackend.dto.response.BookingResponseDTO;
import org.example.garageservicebackend.dto.response.SlotDetailsDTO;
import org.example.garageservicebackend.entity.Booking;
import org.example.garageservicebackend.entity.ServiceSlot;
import org.springframework.stereotype.Component;

@Component
public class BookingMapper {

    public BookingResponseDTO toResponseDTO(Booking booking) {

        ServiceSlot slot = booking.getSlot();

        SlotDetailsDTO slotDetails = new SlotDetailsDTO(
                slot.getSlotId(),
                slot.getServiceType().getServiceTypeId(),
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
                booking.getBookingStatus(),
                booking.getCustomerNote(),
                booking.getRejectionReason(),
                slotDetails,
                booking.getCreatedAt(),
                booking.getUpdatedAt()
        );
    }
}