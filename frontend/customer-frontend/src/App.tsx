import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

import Dashboard from './pages/dashboard/Dashboard';
import CustomerLayout from './layouts/CustomerLayout';

import Vehicles from './pages/vehicles/Vehicles';
import Services from './pages/services/Services';
import Bookings from './pages/bookings/Bookings';
import MyBookings from './pages/MyBookings/MyBookings';
import MyProfile from './pages/profile/MyProfile';
import Notifications from './pages/notifications/Notifications';
import ResetPassword from './pages/auth/ResetPassword';
import ProtectedRoute from './components/ProtectedRoute';
import ForgotPassword from './pages/auth/ForgotPassword';

function App() {
  return (  
    <BrowserRouter>
      <Routes>

        {/* Default route */}
        <Route
          path="/"
          element={<Navigate to="/login" replace />}
        />

        {/* Public routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />


        {/* Protected customer routes */}
        <Route element={<ProtectedRoute />}>

          <Route element={<CustomerLayout />}>

            <Route path="/dashboard" element={<Dashboard />} />

            <Route path="/vehicles" element={<Vehicles />} />

            <Route path="/services" element={<Services />} />

            <Route path="/bookings" element={<Bookings />} />

            <Route path="/viewmybookings" element={<MyBookings />} />

            <Route path="/profile" element={<MyProfile />} />

            <Route path="/notifications" element={<Notifications />} />

          </Route>

        </Route>

      </Routes>
    </BrowserRouter>
  );
}

export default App;