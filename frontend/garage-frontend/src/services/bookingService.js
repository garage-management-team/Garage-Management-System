import api from "./api";

const BOOKING_URL = "/bookings";

export const getBookingById = async (bookingId) => {
  const response = await api.get(`${BOOKING_URL}/${bookingId}`);
  return response.data;
};

export const confirmBooking = async (bookingId) => {
  const response = await api.patch(
    `${BOOKING_URL}/${bookingId}/confirm`
  );
  return response.data;
};

export const rejectBooking = async (bookingId, rejectionReason) => {
  const response = await api.patch(
    `${BOOKING_URL}/${bookingId}/reject`,
    { rejectionReason }
  );
  return response.data;
};

export const getAvailableStaff = async (bookingId) => {
  const response = await api.get(
    `${BOOKING_URL}/${bookingId}/available-staff`
  );
  return response.data;
};

export const assignStaffToBooking = async (bookingId, staffId) => {
  const response = await api.post(
    `${BOOKING_URL}/${bookingId}/assign-staff`,
    { staffId }
  );
  return response.data;
};