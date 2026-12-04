export interface AvailableSlotRequest {
    vehicleId: string;
    serviceId: string;
    date: string;
}

export interface AvailableSlotResponse {
    slotId: string;
    serviceId: string;
    serviceName: string;
    date: string;
    startTime: string;
    endTime: string;
    availableCapacity: number;
}

export interface BookingCreateRequest {
    vehicleId: string;
    serviceId: string;
    slotId: string;
    bookingDate: string;
    startTime: string;
    endTime: string;
    customerNote?: string;
}

export interface BookingResponse {
    bookingId: string;
    vehicleId: string;
    serviceId: string;
    serviceName: string;
    garageSlotId: string;
    bookingDate: string;
    startTime: string;
    endTime: string;
    status: string;
    customerNote: string | null;
    rejectionReason: string | null;
    cancellationReason: string | null;
    createdAt: string;
    updatedAt: string;
}

export interface UpcomingServiceResponse {
    bookingId: string;
    vehicleId: string;
    registrationNumber: string;
    brand: string;
    model: string;
    serviceName: string;
    bookingDate: string;
    nextServiceDate: string;
    daysUntilService: number;
}