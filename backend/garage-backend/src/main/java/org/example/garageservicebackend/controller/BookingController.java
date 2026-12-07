package org.example.garageservicebackend.controller;

import org.example.garageservicebackend.dto.request.RejectBookingRequest;
import org.example.garageservicebackend.dto.response.BookingResponseDTO;
import org.example.garageservicebackend.service.BookingService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.example.garageservicebackend.entity.Booking;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    // Get all bookings or filter by status and service type
    @GetMapping
    public ResponseEntity<List<BookingResponseDTO>> getAllBookings(
            @RequestParam(required = false) Booking.BookingStatus status,
            @RequestParam(required = false) UUID serviceTypeId
    ) {
        return ResponseEntity.ok(
                bookingService.getAllBookings(status, serviceTypeId)
        );
    }

    // Get booking by ID
    @GetMapping("/{bookingId}")
    public ResponseEntity<BookingResponseDTO> getBookingById(
            @PathVariable UUID bookingId
    ) {
        return ResponseEntity.ok(
                bookingService.getBookingById(bookingId)
        );
    }

    // Confirm booking
    @PatchMapping("/{bookingId}/confirm")
    public ResponseEntity<BookingResponseDTO> confirmBooking(
            @PathVariable UUID bookingId
    ) {
        return ResponseEntity.ok(
                bookingService.confirmBooking(bookingId)
        );
    }

    // Reject booking
    @PatchMapping("/{bookingId}/reject")
    public ResponseEntity<BookingResponseDTO> rejectBooking(
            @PathVariable UUID bookingId,
            @RequestBody RejectBookingRequest request
    ) {
        return ResponseEntity.ok(
                bookingService.rejectBooking(
                        bookingId,
                        request.rejectionReason()
                )
        );
    }


}