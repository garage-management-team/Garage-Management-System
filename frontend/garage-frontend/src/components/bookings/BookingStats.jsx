import { Row, Col } from "antd";

import {
  CalendarDays,
  Clock,
  CheckCircle,
  XCircle,
} from "lucide-react";

import StatCard from "../common/StatCard";

function BookingStats({ bookings = [] }) {
  // Calculate booking statistics
  const totalBookings = bookings.length;

  const pendingBookings = bookings.filter(
    (booking) => booking.bookingStatus === "PENDING"
  ).length;

  const confirmedBookings = bookings.filter(
    (booking) => booking.bookingStatus === "CONFIRMED"
  ).length;

  const rejectedBookings = bookings.filter(
    (booking) => booking.bookingStatus === "REJECTED"
  ).length;

  return (
    <Row gutter={[16, 16]}>
      {/* All Bookings */}
      <Col xs={24} sm={12} xl={6}>
        <StatCard
          title="All Bookings"
          value={totalBookings}
          icon={<CalendarDays size={24} />}
          color="#6338D8"
        />
      </Col>

      {/* Pending Bookings */}
      <Col xs={24} sm={12} xl={6}>
        <StatCard
          title="Pending Bookings"
          value={pendingBookings}
          icon={<Clock size={24} />}
          color="#F59E0B"
        />
      </Col>

      {/* Confirmed Bookings */}
      <Col xs={24} sm={12} xl={6}>
        <StatCard
          title="Confirmed Bookings"
          value={confirmedBookings}
          icon={<CheckCircle size={24} />}
          color="#10B981"
        />
      </Col>

      {/* Rejected Bookings */}
      <Col xs={24} sm={12} xl={6}>
        <StatCard
          title="Rejected Bookings"
          value={rejectedBookings}
          icon={<XCircle size={24} />}
          color="#EF4444"
        />
      </Col>
    </Row>
  );
}

export default BookingStats;
