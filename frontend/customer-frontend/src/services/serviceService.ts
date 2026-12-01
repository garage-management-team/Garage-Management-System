import api from './api';
import type { GarageService, ApiResponse } from '../types/service.types';

export const getActiveServices = async (): Promise<ApiResponse<GarageService[]>> => {
    const response = await api.get('/bookings/services');
    return response.data;
};