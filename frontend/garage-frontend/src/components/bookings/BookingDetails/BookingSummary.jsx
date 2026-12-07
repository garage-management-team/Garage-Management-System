import { Card, Row, Col, Typography } from "antd";
import {
  CalendarOutlined,
  ClockCircleOutlined,
  ToolOutlined,
} from "@ant-design/icons";

const { Text, Title } = Typography;

function BookingSummary({ booking }) {
  return (
    <Card className="rounded-xl shadow-sm">
      <Row gutter={[24, 16]} align="middle">
        <Col xs={24} md={6}>
          <Text type="secondary">Booking ID</Text>
          <Title level={4}>{booking.bookingId}</Title>
        </Col>

        <Col xs={24} md={6}>
          <CalendarOutlined />
          <Text type="secondary"> Appointment Date</Text>
          <Title level={5}>{booking.slot?.slotDate}</Title>
        </Col>

        <Col xs={24} md={6}>
          <ClockCircleOutlined />
          <Text type="secondary"> Appointment Time</Text>
          <Title level={5}>
            {booking.slot?.startTime} - {booking.slot?.endTime}
          </Title>
        </Col>

        <Col xs={24} md={6}>
          <ToolOutlined />
          <Text type="secondary"> Service</Text>
          <Title level={5}>{booking.slot?.serviceName}</Title>
        </Col>
      </Row>
    </Card>
  );
}

export default BookingSummary;
