import { useEffect, useState } from "react";
import { Row, Col, Spin, Alert } from "antd";

import {
    CalendarDays,
    Clock,
    CheckCircle,
    CalendarCheck,
} from "lucide-react";

import StatCard from "../../components/common/StatCard";
import BookingOverviewChart from "../../components/dashboard/BookingOverviewChart";
import BookingStatusChart from "../../components/dashboard/BookingStatusChart";
import RecentBookings from "../../components/dashboard/RecentBookings";
import UpcomingAppointments from "../../components/dashboard/UpcomingAppointments";

import { getDashboardData } from "../../services/dashboardService";

function Dashboard() {

    const [dashboardData, setDashboardData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {

        const fetchDashboardData = async () => {
            try {
                setLoading(true);
                setError(null);

                const data = await getDashboardData();

                setDashboardData(data);

            } catch (err) {
                console.error("Failed to fetch dashboard data:", err);
                setError(
                    err.response?.data?.message ||
                    "Unable to load dashboard data. Please try again."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();

    }, []);

    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-[400px]">
                <Spin size="large" tip="Loading dashboard..." />
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-6">

            {/* Error Message */}
            {error && (
                <Alert
                    message="Dashboard Loading Failed"
                    description={error}
                    type="error"
                    showIcon
                />
            )}

            {/* Statistics Cards */}
            <Row gutter={[16, 16]}>

                <Col xs={24} sm={12} lg={6}>
                    <StatCard
                        title="Total Bookings"
                        value={dashboardData?.totalBookings ?? 0}
                        icon={<CalendarDays size={24} />}
                        color="#6338D8"
                    />
                </Col>

                <Col xs={24} sm={12} lg={6}>
                    <StatCard
                        title="Pending Bookings"
                        value={dashboardData?.pendingBookings ?? 0}
                        icon={<Clock size={24} />}
                        color="#F59E0B"
                    />
                </Col>

                <Col xs={24} sm={12} lg={6}>
                    <StatCard
                        title="Confirmed Bookings"
                        value={dashboardData?.confirmedBookings ?? 0}
                        icon={<CheckCircle size={24} />}
                        color="#10B981"
                    />
                </Col>

                <Col xs={24} sm={12} lg={6}>
                    <StatCard
                        title="Available Service Slots"
                        value={dashboardData?.availableServiceSlots ?? 0}
                        icon={<CalendarCheck size={24} />}
                        color="#6338D8"
                    />
                </Col>

            </Row>

            {/* Booking Charts */}
            <Row gutter={[16, 16]}>
                <Col xs={24} xl={14}>
                    <BookingOverviewChart />
                </Col>

                <Col xs={24} xl={10}>
                    <BookingStatusChart />
                </Col>
            </Row>

            {/* Recent Bookings and Upcoming Appointments */}
            <Row gutter={[16, 16]}>
                <Col xs={24} xl={14}>
                    <RecentBookings
                        recentBookings={dashboardData?.recentBookings || []}
                    />
                </Col>

                <Col xs={24} xl={10}>
                    <UpcomingAppointments
                        upcomingAppointments={dashboardData?.upcomingAppointments || []}
                    />
                </Col>
            </Row>

        </div>
    );
}

export default Dashboard;