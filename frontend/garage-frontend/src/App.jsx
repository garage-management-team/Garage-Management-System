import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ConfigProvider } from "antd";

import MainLayout from "./components/layout/MainLayout";
import ProtectedRoute from "./components/auth/ProtectedRoute";

import Login from "./pages/Login/Login";
import ForgotPassword from "./pages/Login/ForgotPassword";
import Dashboard from "./pages/Dashboard/Dashboard";
import Bookings from "./pages/Bookings/Bookings";
import ServiceTypes from "./pages/ServiceTypes/ServiceTypes";
import ServiceSlots from "./pages/ServiceSlots/ServiceSlots";
import ServiceStaff from "./pages/ServiceStaff/ServiceStaff";
import BookingHistory from "./pages/BookingHistory/BookingHistory";
import Settings from "./pages/Settings/Settings";
import BookingDetails from "./pages/Bookings/BookingDetails";
import ResetPassword from "./pages/Login/ResetPassword";

function App() {
    return (
        <ConfigProvider
            theme={{
                token: {
                    colorPrimary: "#722ed1",
                    borderRadius: 8,
                    fontFamily: "Inter, Arial, sans-serif",
                },
            }}
        >
            <BrowserRouter>
                <Routes>

                    {/* Default Route */}
                    <Route
                        path="/"
                        element={<Navigate to="/login" replace />}
                    />

                   

                    {/* Login - Public Route */}
                    <Route path="/login" element={<Login />} />

                     {/* Forgot Password - Public Route */}
                    <Route path="/forgot-password" element={<ForgotPassword />} />

                    {/* Reset Password - Public Route */}
                    <Route path="/reset-password" element={<ResetPassword />} />

                    {/* Protected Routes */}
                    <Route element={<ProtectedRoute />}>
                        <Route element={<MainLayout />}>
                            <Route path="/dashboard" element={<Dashboard />} />
                            <Route path="/bookings" element={<Bookings />} />
                            <Route
                                path="/bookings/:bookingId"
                                element={<BookingDetails />}
                            />
                            <Route path="/service-types" element={<ServiceTypes />} />
                            <Route path="/service-slots" element={<ServiceSlots />} />
                            <Route path="/service-staff" element={<ServiceStaff />} />
                            <Route path="/booking-history" element={<BookingHistory />} />
                            <Route path="/settings" element={<Settings />} />
                        </Route>
                    </Route>

                    {/* Unknown Routes */}
                    <Route
                        path="*"
                        element={<Navigate to="/login" replace />}
                    />

                </Routes>
            </BrowserRouter>
        </ConfigProvider>
    );
}

export default App;