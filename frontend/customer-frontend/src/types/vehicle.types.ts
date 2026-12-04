export interface VehicleCreateRequest {
  registrationNumber: string;
  brand: string;
  model: string;
  manufactureYear: number;
  vehicleType: string;
  color?: string;
  serviceIntervalDays: number;
}

export interface VehicleUpdateRequest {
  brand: string;
  model: string;
  manufactureYear: number;
  vehicleType: string;
  color?: string;
  serviceIntervalDays: number;
}

export interface VehicleResponse {
  vehicleId: string;
  registrationNumber: string;
  brand: string;
  model: string;
  manufactureYear: number;
  vehicleType: string;
  color: string | null;
  serviceIntervalDays: number | null;
}