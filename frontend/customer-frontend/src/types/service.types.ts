export interface GarageService {
    serviceId: string;
    serviceName: string;
    description: string;
    estimatedDurationMinutes: number;
    price: number;
}

export interface ApiResponse<T> {
    success: boolean;
    message: string;
    data: T;
}