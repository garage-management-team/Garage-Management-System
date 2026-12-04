import {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react';

import type { ReactNode } from 'react';

import { getMyProfile } from '../services/customerService';
import {
  loginCustomer,
  logoutCustomer,
} from '../services/authService';

import type {
  CustomerLoginRequest,
} from '../types/auth.types';

import type {
  CustomerProfile,
} from '../types/customer.types';

// Define authentication context type
interface AuthContextType {
  customer: CustomerProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  login: (data: CustomerLoginRequest) => Promise<void>;
  logout: () => Promise<void>;
}

// Create context
const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);

// Auth Provider
export const AuthProvider = ({
  children,
}: {
  children: ReactNode;
}) => {

  const [customer, setCustomer] =
    useState<CustomerProfile | null>(null);

  const [isLoading, setIsLoading] = useState(true);

  // Check authentication when application starts
  useEffect(() => {

    const initializeAuth = async () => {
      try {
        const response = await getMyProfile();

        setCustomer(response);

      } catch (error) {

        console.log('Customer is not authenticated');

        setCustomer(null);

      } finally {

        setIsLoading(false);

      }
    };

    initializeAuth();

  }, []);

  // Customer login
  const login = async (data: CustomerLoginRequest) => {

    await loginCustomer(data);

    // Get authenticated customer profile
    const response = await getMyProfile();

    setCustomer(response);

  };

  // Customer logout
  const logout = async () => {

    try {

      await logoutCustomer();

    } finally {

      setCustomer(null);

    }

  };

  const value: AuthContextType = {
    customer,
    isAuthenticated: customer !== null,
    isLoading,
    login,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook
export const useAuth = () => {

  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      'useAuth must be used inside AuthProvider'
    );
  }

  return context;
};