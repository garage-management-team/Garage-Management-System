import { Row, Col } from "antd";

import {
  CalendarDays,
  Clock,
  CheckCircle,
  CalendarCheck,
} from "lucide-react";

import StatCard from "../../components/common/StatCard";


function Dashboard() {
  return (
    <div className="space-y-6">

      {/* Dashboard Statistics */}
      <Row gutter={[16, 16]}>

        {/* Total Bookings */}
        <Col xs={24} sm={12} xl={6}>
          <StatCard
            title="Total Bookings"
            value="250"
            icon={<CalendarDays size={24} />}
            color="#6338D8"
          />
        </Col>

        {/* Pending Bookings */}
        <Col xs={24} sm={12} xl={6}>
          <StatCard
            title="Pending Bookings"
            value="18"
            icon={<Clock size={24} />}
            color="#F59E0B"
          />
        </Col>

        {/* Confirmed Bookings */}
        <Col xs={24} sm={12} xl={6}>
          <StatCard
            title="Confirmed Bookings"
            value="145"
            icon={<CheckCircle size={24} />}
            color="#10B981"
          />
        </Col>

        {/* Available Service Slots */}
        <Col xs={24} sm={12} xl={6}>
          <StatCard
            title="Available Service Slots"
            value="32"
            icon={<CalendarCheck size={24} />}
            color="#6338D8"
          />
        </Col>

      </Row>

    </div>
  );
}

export default Dashboard;