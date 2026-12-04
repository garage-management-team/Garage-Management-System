import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = () => {

  const {
    isAuthenticated,
    isLoading,
  } = useAuth();

  // Wait until authentication check finishes
  if (isLoading) {
    return <div>Checking authentication...</div>;
  }

  // Redirect unauthenticated customers
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Allow authenticated customers
  return <Outlet />;

};

export default ProtectedRoute;