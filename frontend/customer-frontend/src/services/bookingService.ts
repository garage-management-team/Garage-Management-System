import api from './api';

import type {
    AvailableSlotRequest,
    AvailableSlotResponse,
    BookingCreateRequest,
    BookingResponse,
} from '../types/booking.types';

import type { ApiResponse } from '../types/service.types';

// Get available time slots
export const getAvailableSlots = async (
    params: AvailableSlotRequest
): Promise<ApiResponse<AvailableSlotResponse[]>> => {

    const response = await api.get('/bookings/available-slots', {
        params,
    });

    return response.data;
};

// Create booking
export const createBooking = async (
    data: BookingCreateRequest
): Promise<ApiResponse<BookingResponse>> => {

    const response = await api.post('/bookings', data);

    return response.data;
};

// Get bookings belonging to the logged-in customer
export const getMyBookings = async (): Promise<ApiResponse<BookingResponse[]>> => {
    const response = await api.get('/bookings');
    return response.data;
};