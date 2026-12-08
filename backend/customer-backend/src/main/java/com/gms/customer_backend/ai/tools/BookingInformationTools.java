package com.gms.customer_backend.ai.tools;

import com.gms.customer_backend.booking.dto.response.BookingResponse;
import com.gms.customer_backend.booking.dto.response.UpcomingServiceResponse;
import com.gms.customer_backend.booking.service.BookingService;
import com.gms.customer_backend.customer.service.CustomerService;

import org.springframework.ai.tool.annotation.Tool;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.UUID;

import org.springframework.ai.tool.annotation.Tool;

import com.gms.customer_backend.booking.dto.request.BookingCreateRequest;
import com.gms.customer_backend.booking.dto.response.BookingResponse;


import java.util.List;
import java.util.UUID;

@Component
public class BookingInformationTools {

    private final BookingService bookingService;
    private final CustomerService customerService;

    public BookingInformationTools(
            BookingService bookingService,
            CustomerService customerService
    ) {
        this.bookingService = bookingService;
        this.customerService = customerService;
    }

    /**
     * Get authenticated customer ID.
     */
    private UUID getCurrentCustomerId() {
        return UUID.fromString(
                customerService.getCurrentCustomerId()
        );
    }

    /**
     * Retrieve all bookings belonging to the authenticated customer.
     */
    @Tool(description = """
            Retrieve all bookings belonging to the currently authenticated customer.

            Use this tool when the customer asks:
            - Show my bookings.
            - What are my bookings?
            - List my booking history.
            - Show all my garage appointments.

            Never retrieve another customer's bookings.
            Never invent booking information.
            """)
    public List<BookingResponse> getMyBookings() {

        UUID customerId = getCurrentCustomerId();

        return bookingService.getMyBookings(customerId);
    }

    /**
     * Retrieve upcoming service reminders.
     */
    @Tool(description = """
            Retrieve the authenticated customer's upcoming vehicle service reminders.

            This tool returns accepted bookings with next service dates
            between today and the next seven days.
            sometimes this called upcoming bookings.
            Use when the customer asks:
            - What services are coming up?
            - Do I have any upcoming service reminders?
            - Which vehicle needs servicing soon?

            Do not describe these reminders as confirmed future appointments.
            They represent next-service reminders calculated from accepted bookings.
            """)
    public List<UpcomingServiceResponse> getMyUpcomingServices() {

        UUID customerId = getCurrentCustomerId();

        return bookingService.getUpcomingServices(customerId);
    }

    /**
     * Retrieve details of a particular booking.
     */
    @Tool(description = """
            Retrieve details of a specific booking belonging to the
            currently authenticated customer.

            The booking ID must be supplied by the customer or obtained
            from the customer's booking history.

            Use when the customer asks:
            - Show details of my booking.
            - Tell me about a particular booking.
            - What date is my booking?
            - Which service did I book?

            Never retrieve another customer's booking.
            """)
    public BookingResponse getBookingDetails(UUID bookingId) {

        UUID customerId = getCurrentCustomerId();

        return bookingService.getBookingDetails(
                customerId,
                bookingId
        );
    }

    /**
     * Retrieve the current status of a particular booking.
     */
    @Tool(description = """
            Check the current status of a booking belonging to
            the currently authenticated customer.

            Use when the customer asks:
            - What is my booking status?
            - Is my booking accepted?
            - Has my booking been rejected?
            - Is my booking still processing?

            Use the actual status returned by the backend.
            Never guess or invent a booking status.
            """)
    public String getBookingStatus(UUID bookingId) {

        UUID customerId = getCurrentCustomerId();

        BookingResponse booking =
                bookingService.getBookingDetails(
                        customerId,
                        bookingId
                );

        return "Booking ID: " + booking.getBookingId()
                + "\nBooking Status: " + booking.getStatus();
    }

    @Tool(description = """
    Create a garage service booking for the authenticated customer.

    Required information:
    - vehicleId
    - serviceId
    - slotId
    - bookingDate
    - startTime
    - endTime

    Only create a booking after the customer explicitly confirms
    the booking summary.

    Never invent IDs, dates, or times.
    Use only information retrieved from backend tools.
    """)
    public BookingResponse createBooking(
            UUID vehicleId,
            UUID serviceId,
            UUID slotId,
            LocalDate bookingDate,
            LocalTime startTime,
            LocalTime endTime,
            String customerNote,
            boolean customerConfirmed) {

        if (!customerConfirmed) {
            throw new IllegalArgumentException(
                    "Customer confirmation is required before booking.");
        }

        BookingCreateRequest request = new BookingCreateRequest();
        request.setVehicleId(vehicleId);
        request.setServiceId(serviceId);
        request.setSlotId(slotId);
        request.setBookingDate(bookingDate);
        request.setStartTime(startTime);
        request.setEndTime(endTime);
        request.setCustomerNote(customerNote);

        UUID customerId = getCurrentCustomerId();

        return bookingService.createBooking(customerId, request);
    }
}