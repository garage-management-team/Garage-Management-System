export interface CustomerRegistrationRequest {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
}

export interface CustomerLoginRequest {
  email: string;
  password: string;
}

export interface CustomerRegistrationResponse {
  customerId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
}

export interface CustomerLoginResponse {
  customerId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
}


export interface ChangePasswordRequest {
    currentPassword: string;
    newPassword: string;
}