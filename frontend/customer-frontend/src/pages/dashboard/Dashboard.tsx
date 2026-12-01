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

const { Title, Text } = Typography;

function Dashboard() {

  const [vehicleCount, setVehicleCount] = useState(0);
  const [loading, setLoading] = useState(false);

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

  // Load vehicle count when dashboard opens
  useEffect(() => {
    fetchVehicleCount();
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

            <Title level={2} style={{ color: '#155eef' }}>0</Title>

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