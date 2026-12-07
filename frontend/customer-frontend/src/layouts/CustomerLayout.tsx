import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useNotifications } from '../context/NotificationContext';
import { useState, useEffect } from 'react';
import { getMyProfile } from '../services/customerService';
import { EditOutlined } from '@ant-design/icons';

import AIChatButton from "../components/AIChatButton";

import {
  DashboardOutlined,
  CarOutlined,
  CalendarOutlined,
  ToolOutlined,
  BellOutlined,
  LogoutOutlined,
  UserOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  DownOutlined,
} from '@ant-design/icons';

import {
  Layout,
  Menu,
  Typography,
  Button,
  Avatar,
  Badge,
  Breadcrumb,
  Dropdown,
} from 'antd';

import type { MenuProps } from 'antd';
import type { CustomerProfile } from '../types/customer.types';
import { useAuth } from '../context/AuthContext';
import './CustomerLayout.css';

const { Sider, Header, Content } = Layout;
const { Title, Text } = Typography;

function CustomerLayout() {

  const navigate = useNavigate();
  const location = useLocation();
  const { logout } = useAuth();

  const [collapsed, setCollapsed] = useState(false);
  const [customer, setCustomer] = useState<CustomerProfile | null>(null);

  const { unreadCount } = useNotifications();

  // Page titles
  const pageTitles: Record<string, string> = {
    '/dashboard': 'Dashboard',
    '/vehicles': 'My Vehicles',
    '/bookings': 'Book a Service',
    '/viewmybookings': 'My Bookings',
    '/services': 'Services',
    '/notifications': 'Notifications',
    '/profile': 'Profile',
  };

  const currentPage =
    pageTitles[location.pathname] || 'Dashboard';

  // Sidebar menu
  const menuItems: MenuProps['items'] = [

    {
      type: 'group',
      label: 'MAIN MENU',
      children: [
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
          label: 'Book a Service',
        },
        {
          key: '/viewmybookings',
          icon: <CalendarOutlined />,
          label: 'My Bookings',
        },
        {
          key: '/services',
          icon: <ToolOutlined />,
          label: 'Services',
        },
      ],
    },

    {
      type: 'group',
      label: 'ACCOUNT',
      children: [
        {
          key: '/notifications',
          icon: <BellOutlined />,
          label: (
            <span className="notification-menu-label">
              Notifications
              <Badge
                count={unreadCount}
                overflowCount={99}
                size="small"
              />
            </span>
          ),
        },
        {
          key: '/profile',
          icon: <UserOutlined />,
          label: 'My Profile',
        },
      ],
    },

  ];

  // Fetch customer profile
  useEffect(() => {

    const fetchProfile = async () => {

      try {

        const response = await getMyProfile();
        setCustomer(response);

      } catch (error) {

        console.error('Failed to load customer profile:', error);

      }

    };

    fetchProfile();

  }, []);

  // Navigate when sidebar item is clicked
  const handleMenuClick: MenuProps['onClick'] = ({ key }) => {
    navigate(key);
  };

  // Logout
  const handleLogout = async () => {

    try {

      await logout();

      navigate('/login', { replace: true });

    } catch (error) {

      console.error('Logout failed:', error);

    }

  };

  // Profile dropdown
  const profileItems: MenuProps['items'] = [

    {
      key: 'profile',
      icon: <UserOutlined />,
      label: 'My Profile',
    },

    {
      type: 'divider',
    },

    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: 'Logout',
      danger: true,
    },

  ];

  const handleProfileMenuClick: MenuProps['onClick'] = ({ key }) => {

    if (key === 'profile') {
      navigate('/profile');
    }

    if (key === 'logout') {
      handleLogout();
    }

  };

  return (

    <>
      <Layout className="customer-layout">

        {/* SIDEBAR */}

        <Sider
          width={289}
          collapsedWidth={80}
          collapsed={collapsed}
          collapsible
          trigger={null}
          className="customer-sidebar"
        >

          <div className="sidebar-logo">

            <img
              src="/gms-logo.png"
              alt="GMS Logo"
              className="logo-image"
            />

            {!collapsed && (

              <div className="logo-text">
                <h2 className="logo-title">AutoCare</h2>

                <span className="logo-subtitle">
                  Garage System
                </span>
              </div>

            )}

          </div>

          {/* Navigation */}

          <Menu
            theme="dark"
            mode="inline"
            inlineCollapsed={collapsed}
            selectedKeys={[location.pathname]}
            items={menuItems}
            onClick={handleMenuClick}
            className="sidebar-menu"
          />

          {/* Sidebar Footer */}

          <div className="sidebar-footer">

            <Button
              type="text"
              icon={<LogoutOutlined />}
              onClick={handleLogout}
              className="logout-button"
              block
            >
              {!collapsed && 'Logout'}
            </Button>

            <Button
              type="text"
              icon={
                collapsed
                  ? <MenuUnfoldOutlined />
                  : <MenuFoldOutlined />
              }
              onClick={() => setCollapsed(!collapsed)}
              className="collapse-button"
            />

          </div>

        </Sider>

        {/* MAIN LAYOUT */}

        <Layout className="customer-main-layout">

          {/* HEADER */}

          <Header className="customer-header">

            {/* Header Left */}

            <div className="header-page-info">

              <Breadcrumb
                items={[
                  {
                    title: 'AGS',
                  },
                  {
                    title: (
                      <span className="breadcrumb-active">
                        {currentPage.toUpperCase()}
                      </span>
                    ),
                  },
                ]}
              />

              <Title level={4}>
                {currentPage}
              </Title>

            </div>

            {/* Header Right */}

            <div className="header-actions">

              {/* Notifications */}

              <Button
                type="text"
                className="header-notification-button"
                onClick={() => navigate('/notifications')}
              >

                <Badge dot={unreadCount > 0} offset={[-2, 3]}>

                  <BellOutlined
                    style={{
                      fontSize: 22,
                      cursor: 'pointer',
                    }}
                  />

                </Badge>

              </Button>

              <div className="header-divider" />

              {/* Customer Profile */}

              <Dropdown
                menu={{
                  items: profileItems,
                  onClick: handleProfileMenuClick,
                }}
                trigger={['click']}
                placement="bottomRight"
              >

                <div className="customer-profile">

                  <Avatar className="customer-avatar">

                    {customer
                      ? `${customer.firstName?.charAt(0) ?? ''}${customer.lastName?.charAt(0) ?? ''}`.toUpperCase()
                      : <UserOutlined />
                    }

                  </Avatar>

                  <div className="customer-profile-info">

                    <Text strong>
                      {customer?.firstName ?? 'Loading...'}
                    </Text>

                    <Text type="secondary">
                      {customer?.lastName ?? ''}
                    </Text>

                  </div>

                  <DownOutlined className="profile-arrow" />

                </div>

              </Dropdown>

            </div>

          </Header>

          {/* PAGE CONTENT */}

          <Content className="customer-content">

            <Outlet />

          </Content>

        </Layout>

      </Layout>

      {/* GLOBAL AI CHATBOT */}

      <AIChatButton />

    </>

  );

}

export default CustomerLayout;