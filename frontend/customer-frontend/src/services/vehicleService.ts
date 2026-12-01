import api from './api';
import type {
  VehicleCreateRequest,
  VehicleUpdateRequest,
} from '../types/vehicle.types';

// Add vehicle
export const addVehicle = async (data: VehicleCreateRequest) => {
  const response = await api.post('/vehicles', data);
  return response.data;
};

// Get all customer vehicles
export const getMyVehicles = async () => {
  const response = await api.get('/vehicles');
  return response.data;
};

// Get vehicle by ID
export const getVehicleById = async (vehicleId: string) => {
  const response = await api.get(`/vehicles/${vehicleId}`);
  return response.data;
};

// Update vehicle
export const updateVehicle = async (
  vehicleId: string,
  data: VehicleUpdateRequest
) => {
  const response = await api.put(`/vehicles/${vehicleId}`, data);
  return response.data;
};

// Delete vehicle
export const deleteVehicle = async (vehicleId: string) => {
  const response = await api.delete(`/vehicles/${vehicleId}`);
  return response.data;
};