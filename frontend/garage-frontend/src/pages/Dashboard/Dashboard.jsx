import { Row, Col } from "antd";
import { CalendarDays, Clock, CheckCircle, DollarSign } from "lucide-react";

import StatCard from "../../components/common/StatCard";

function Dashboard() {
  return (
    <div>
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <StatCard
            title="Total Bookings"
            value="120"
            icon={<CalendarDays size={24} />}
            color="#6338D8"
            description="All time bookings"
          />
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <StatCard
            title="Pending Bookings"
            value="24"
            icon={<Clock size={24} />}
            color="#F59E0B"
            description="Awaiting approval"
          />
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <StatCard
            title="Confirmed Bookings"
            value="86"
            icon={<CheckCircle size={24} />}
            color="#10B981"
            description="Successfully confirmed"
          />
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <StatCard
            title="Total Revenue"
            value="Rs. 85,000"
            icon={<DollarSign size={24} />}
            color="#3B82F6"
            description="This month"
          />
        </Col>
      </Row>
    </div>
  );
}

export default Dashboard;