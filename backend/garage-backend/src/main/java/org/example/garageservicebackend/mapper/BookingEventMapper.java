package org.example.garageservicebackend.mapper;

import org.example.garageservicebackend.entity.Booking;
import org.example.garageservicebackend.event.BookingStatusEvent;
import org.springframework.stereotype.Component;

@Component
public class BookingEventMapper {

    public BookingStatusEvent toStatusEvent(Booking booking) {

        return new BookingStatusEvent(
                booking.getBookingId(),
                booking.getCustomerId(),
                booking.getVehicleId(),
                booking.getSlot().getSlotId(),
                booking.getBookingStatus(),
                booking.getRejectionReason()
        );
    }
}