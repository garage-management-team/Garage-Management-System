package com.gms.customer_backend.booking.service;

import com.gms.customer_backend.booking.entity.Booking;
import com.gms.customer_backend.booking.entity.BookingStatus;
import com.gms.customer_backend.booking.kafka.producer.BookingKafkaProducer;
import com.gms.customer_backend.booking.repository.BookingRepository;
import com.gms.customer_backend.booking.grpc.GarageAvailabilityGrpcClient;
import com.gms.customer_backend.booking.grpc.GarageServicesGrpcClient;
import com.gms.customer_backend.customer.repository.CustomerRepository;
import com.gms.customer_backend.vehicle.repository.VehicleRepository;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class BookingServiceTest {

    @Test
    void recalculatesDatesForAcceptedBookingsUsingTheUpdatedInterval() {
        BookingRepository bookingRepository = mock(BookingRepository.class);
        BookingService bookingService = new BookingService(
                mock(VehicleRepository.class),
                mock(GarageAvailabilityGrpcClient.class),
                mock(GarageServicesGrpcClient.class),
                bookingRepository,
                mock(CustomerRepository.class),
                mock(BookingKafkaProducer.class)
        );

        UUID vehicleId = UUID.randomUUID();
        Booking acceptedBooking = new Booking();
        acceptedBooking.setBookingDate(LocalDate.of(2026, 12, 1));
        acceptedBooking.setStatus(BookingStatus.ACCEPT);

        Booking rejectedBooking = new Booking();
        rejectedBooking.setBookingDate(LocalDate.of(2026, 12, 1));
        rejectedBooking.setNextServiceDate(LocalDate.of(2027, 3, 1));
        rejectedBooking.setStatus(BookingStatus.REJECT);

        when(bookingRepository.findAllByVehicle_VehicleIdAndStatus(
                vehicleId,
                BookingStatus.ACCEPT
        )).thenReturn(List.of(acceptedBooking));

        bookingService.recalculateNextServiceDatesForVehicle(vehicleId, 60);
        assertEquals(
                LocalDate.of(2027, 1, 30),
                acceptedBooking.getNextServiceDate()
        );
        assertEquals(
                LocalDate.of(2027, 3, 1),
                rejectedBooking.getNextServiceDate()
        );

        bookingService.recalculateNextServiceDatesForVehicle(vehicleId, 120);
        assertEquals(
                LocalDate.of(2027, 3, 31),
                acceptedBooking.getNextServiceDate()
        );

        verify(bookingRepository, org.mockito.Mockito.times(2))
                .findAllByVehicle_VehicleIdAndStatus(
                        vehicleId,
                        BookingStatus.ACCEPT
                );
        verify(bookingRepository, org.mockito.Mockito.times(2))
                .saveAll(List.of(acceptedBooking));
    }

    @Test
    void completesWhenVehicleHasNoAcceptedBookings() {
        BookingRepository bookingRepository = mock(BookingRepository.class);
        BookingService bookingService = new BookingService(
                mock(VehicleRepository.class),
                mock(GarageAvailabilityGrpcClient.class),
                mock(GarageServicesGrpcClient.class),
                bookingRepository,
                mock(CustomerRepository.class),
                mock(BookingKafkaProducer.class)
        );
        UUID vehicleId = UUID.randomUUID();

        when(bookingRepository.findAllByVehicle_VehicleIdAndStatus(
                vehicleId,
                BookingStatus.ACCEPT
        )).thenReturn(List.of());

        bookingService.recalculateNextServiceDatesForVehicle(vehicleId, 60);

        verify(bookingRepository).saveAll(List.of());
    }
}
