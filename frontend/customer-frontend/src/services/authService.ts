import api from './api';

import type {
  CustomerRegistrationRequest,
  CustomerLoginRequest,
} from '../types/auth.types';

// Customer registration
export const registerCustomer = async (
  data: CustomerRegistrationRequest
) => {
  const response = await api.post('/auth/register', data);
  return response.data;
};

// Customer login
export const loginCustomer = async (
  data: CustomerLoginRequest
) => {
  const response = await api.post('/auth/login', data);
  return response.data;
};

// Customer logout
export const logoutCustomer = async () => {
  const response = await api.post('/auth/logout');
  return response.data;
};

// Refresh access token
export const refreshCustomerToken = async () => {
  const response = await api.post('/auth/refresh');
  return response.data;
};