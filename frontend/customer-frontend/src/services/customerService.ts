import api from './api';
import type {
  CustomerProfile,
  CustomerProfileUpdateRequest,
} from '../types/customer.types';

export const getMyProfile = async (): Promise<CustomerProfile> => {
  const response = await api.get('/customers/me');
  return response.data;
};

export const updateMyProfile = async (
  data: CustomerProfileUpdateRequest
): Promise<CustomerProfile> => {
  const response = await api.put('/customers/me', data);
  return response.data;
};