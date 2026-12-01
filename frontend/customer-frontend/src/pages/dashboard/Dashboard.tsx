import { Card, Col, Row, Typography } from 'antd';
import {
  CarOutlined,
  CalendarOutlined,
  ToolOutlined,
  BellOutlined,
} from '@ant-design/icons';

const { Title, Text } = Typography;

function Dashboard() {
  return (
    <div style={{ padding: '30px' }}>

      <Title level={2}>Customer Dashboard</Title>

      <Text type="secondary">
        Welcome to Garage Management System!
      </Text>

      <Row gutter={[20, 20]} style={{ marginTop: '30px' }}>

        <Col xs={24} sm={12} lg={6}>
          <Card>
            <CarOutlined style={{ fontSize: '30px', color: '#155eef' }} />
            <Title level={4}>My Vehicles</Title>
            <Text>Manage your vehicles</Text>
          </Card>
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <Card>
            <CalendarOutlined style={{ fontSize: '30px', color: '#155eef' }} />
            <Title level={4}>My Bookings</Title>
            <Text>View your service bookings</Text>
          </Card>
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <Card>
            <ToolOutlined style={{ fontSize: '30px', color: '#155eef' }} />
            <Title level={4}>Services</Title>
            <Text>Explore garage services</Text>
          </Card>
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <Card>
            <BellOutlined style={{ fontSize: '30px', color: '#155eef' }} />
            <Title level={4}>Notifications</Title>
            <Text>View booking updates</Text>
          </Card>
        </Col>

      </Row>
    </div>
  );
}

export default Dashboard;