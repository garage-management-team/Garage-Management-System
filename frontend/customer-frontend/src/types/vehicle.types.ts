export interface VehicleCreateRequest {
  registrationNumber: string;
  brand: string;
  model: string;
  manufactureYear: number;
  vehicleType: string;
  color?: string;
}

export interface VehicleUpdateRequest {
  brand: string;
  model: string;
  manufactureYear: number;
  vehicleType: string;
  color?: string;
}

export interface VehicleResponse {
  vehicleId: string;
  registrationNumber: string;
  brand: string;
  model: string;
  manufactureYear: number;
  vehicleType: string;
  color: string | null;
}