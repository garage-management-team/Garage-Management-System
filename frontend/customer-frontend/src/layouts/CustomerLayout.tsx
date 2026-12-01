import { Outlet, useNavigate, useLocation, Link } from 'react-router-dom';
import {
  DashboardOutlined,
  CarOutlined,
  CalendarOutlined,
  ToolOutlined,
  BellOutlined,
  LogoutOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { Layout, Menu, Typography, Button, Avatar } from 'antd';
import type { MenuProps } from 'antd';
import './CustomerLayout.css';

const { Sider, Header, Content } = Layout;
const { Title } = Typography;

function CustomerLayout() {
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems: MenuProps['items'] = [
    {
      key: '/dashboard',
      icon: <DashboardOutlined />,
      label: 'Dashboard',
    },
    {
      key: '/vehicles',
      icon: <CarOutlined />,
      label: 'My Vehicles',
    },
    {
        key: '/bookings',
        icon: <CalendarOutlined />,
        label: <Link to="/bookings">My Bookings</Link>,
    },
    {
      key: '/services',
      icon: <ToolOutlined />,
      label: 'Services',
    },
    {
      key: '/notifications',
      icon: <BellOutlined />,
      label: 'Notifications',
    },
  ];

  const handleMenuClick: MenuProps['onClick'] = ({ key }) => {
    navigate(key);
  };

  const handleLogout = () => {
    navigate('/login');
  };

  return (
    <Layout className="customer-layout">

      <Sider width={250} className="customer-sidebar">

        <div className="sidebar-logo">
          <Title level={3}>GMS</Title>
          <span>Garage Management System</span>
        </div>

        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={handleMenuClick}
        />

      </Sider>

      <Layout>

        <Header className="customer-header">

          <Title level={4}>Customer Portal</Title>

          <div className="header-actions">

            <Avatar icon={<UserOutlined />} />

            <span>Customer</span>

            <Button
              icon={<LogoutOutlined />}
              onClick={handleLogout}
            >
              Logout
            </Button>

          </div>

        </Header>

        <Content className="customer-content">
          <Outlet />
        </Content>

      </Layout>

    </Layout>
  );
}

export default CustomerLayout;