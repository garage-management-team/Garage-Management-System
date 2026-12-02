import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import Dashboard from './pages/dashboard/Dashboard';
import CustomerLayout from './layouts/CustomerLayout';
import Vehicles from './pages/vehicles/Vehicles';
import Services from './pages/services/Services';
import Bookings from './pages/bookings/Bookings';
import MyBookings from './pages/MyBookings/MyBookings';

function App() {
  return (
    <BrowserRouter>
      <Routes>

        <Route path="/" element={<Navigate to="/login" replace />} />

        <Route path="/login" element={<Login />} />

        <Route path="/register" element={<Register />} />

        <Route element={<CustomerLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/vehicles" element={<Vehicles />} />
          <Route path="/services" element={<Services />} />
          <Route path="/bookings" element={<Bookings />} />
          <Route path="/viewmybookings" element={<MyBookings />} />
        </Route>

      </Routes>
    </BrowserRouter>
  );
}

export default App;