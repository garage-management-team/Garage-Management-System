import { useEffect, useState } from 'react';

import {
  Card,
  Col,
  Row,
  Typography,
  Spin,
  message,
} from 'antd';

import {
  CarOutlined,
  CalendarOutlined,
  ToolOutlined,
  BellOutlined,
} from '@ant-design/icons';

import { getMyVehicles } from '../../services/vehicleService';
import { getActiveServices } from '../../services/serviceService';
import { getMyBookings } from '../../services/bookingService';

const { Title, Text } = Typography;

function Dashboard() {

  const [vehicleCount, setVehicleCount] = useState(0);
  const [loading, setLoading] = useState(false);

  const [serviceCount, setServiceCount] = useState(0);
  const [serviceLoading, setServiceLoading] = useState(false);

  const [bookingCount, setBookingCount] = useState(0);
  const [bookingLoading, setBookingLoading] = useState(false);

  // Get customer vehicle count
  const fetchVehicleCount = async () => {
    try {
      setLoading(true);

      const response = await getMyVehicles();

      const vehicles = response.data || [];

      setVehicleCount(vehicles.length);

    } catch (error: any) {

      message.error(
        error.response?.data?.message ||
        'Failed to load vehicle count'
      );

    } finally {
      setLoading(false);
    }
  };

  const fetchServiceCount = async () => {
    try {
        setServiceLoading(true);

        const response = await getActiveServices();

        const services = response.data || [];

        setServiceCount(services.length);

    } catch (error: any) {
        console.error('Service count error:', error);

        message.error('Failed to load service count');

    } finally {
        setServiceLoading(false);
    }
};

const fetchBookingCount = async () => {
    try {
        setBookingLoading(true);

        const response = await getMyBookings();

        const bookings = response.data || [];

        setBookingCount(bookings.length);

    } catch (error: any) {
        console.error('Booking count error:', error);

        message.error(
            error.response?.data?.message ||
            'Failed to load booking count'
        );

    } finally {
        setBookingLoading(false);
    }
};

  // Load vehicle count when dashboard opens
  useEffect(() => {
    fetchVehicleCount();
    fetchServiceCount();
    fetchBookingCount();
  }, []);

  return (
    <div>

      <Title level={2}>Dashboard</Title>

      <Text type="secondary">
        Welcome to Garage Management System!
      </Text>

      <Row gutter={[20, 20]} style={{ marginTop: 30 }}>

        {/* My Vehicles */}

        <Col xs={24} sm={12} lg={6}>
          <Card>

            <CarOutlined
              style={{
                fontSize: 30,
                color: '#155eef',
              }}
            />

            <Title level={4}>My Vehicles</Title>

            <Spin spinning={loading}>
              <Title level={2} style={{ color: '#155eef' }}>
                {vehicleCount}
              </Title>
            </Spin>

            <Text type="secondary">
              Registered vehicles
            </Text>

          </Card>
        </Col>

        {/* My Bookings */}

        <Col xs={24} sm={12} lg={6}>
          <Card>

            <CalendarOutlined
              style={{
                fontSize: 30,
                color: '#155eef',
              }}
            />

            <Title level={4}>My Bookings</Title>

            <Spin spinning={bookingLoading}>
              <Title level={2} style={{ color: '#155eef' }}>
                {bookingCount}
              </Title>
            </Spin>

            <Text type="secondary">
              Total bookings
            </Text>

          </Card>
        </Col>

        {/* Services */}

        <Col xs={24} sm={12} lg={6}>
          <Card>

            <ToolOutlined
              style={{
                fontSize: 30,
                color: '#155eef',
              }}
            />

            <Title level={4}>Services</Title>
            <Spin spinning={serviceLoading}>
              <Title level={2} style={{ color: '#155eef' }}>{serviceCount}</Title>
            </Spin>

            <Text type="secondary">
              Explore garage services
            </Text>

          </Card>
        </Col>

        {/* Notifications */}

        <Col xs={24} sm={12} lg={6}>
          <Card>

            <BellOutlined
              style={{
                fontSize: 30,
                color: '#155eef',
              }}
            />

            <Title level={4}>Notifications</Title>

            <Text type="secondary">
              View booking updates
            </Text>

          </Card>
        </Col>

      </Row>

    </div>
  );
}

export default Dashboard;