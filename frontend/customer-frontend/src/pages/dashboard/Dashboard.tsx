import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import {
  Card,
  Col,
  Row,
  Typography,
  Spin,
  message,
  Button,
  Tag,
  Empty,
  Table,
  Alert,
} from 'antd';

import type { ColumnsType } from 'antd/es/table';

import {
  CarOutlined,
  CalendarOutlined,
  ToolOutlined,
  BellOutlined,
  ClockCircleOutlined,
  CheckCircleFilled,
  CloseCircleFilled,
  ArrowRightOutlined,
  InfoCircleOutlined,
} from '@ant-design/icons';

import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';


import { getMyVehicles } from '../../services/vehicleService';
import { getActiveServices } from '../../services/serviceService';
import { getMyBookings } from '../../services/bookingService';
import { getUpcomingServices } from '../../services/bookingService';

import { useNotifications } from '../../context/NotificationContext';

import type { BookingResponse } from '../../types/booking.types';
import type { UpcomingServiceResponse } from '../../types/booking.types';
import type { VehicleResponse } from '../../types/vehicle.types';
import type { CustomerNotification } from '../../types/notification.types';

import './Dashboard.css';
dayjs.extend(utc);
const { Title, Text } = Typography;

function Dashboard() {

  const navigate = useNavigate();

  // =====================================
  // STATES
  // =====================================

  const [vehicles, setVehicles] = useState<VehicleResponse[]>([]);
  const [bookings, setBookings] = useState<BookingResponse[]>([]);
  const [upcomingServices, setUpcomingServices] = useState<UpcomingServiceResponse[]>([]);
  const [upcomingServicesLoading, setUpcomingServicesLoading] = useState(true);
  const [upcomingServicesError, setUpcomingServicesError] = useState<string | null>(null);
  const [serviceCount, setServiceCount] = useState(0);

  const [loading, setLoading] = useState(true);

  const {
    notifications,
    unreadCount,
  } = useNotifications();

  // =====================================
  // FETCH DASHBOARD DATA
  // =====================================

  useEffect(() => {

    const fetchDashboardData = async () => {

      try {

        setLoading(true);

        const [
          vehicleResponse,
          bookingResponse,
          serviceResponse,
        ] = await Promise.all([
          getMyVehicles(),
          getMyBookings(),
          getActiveServices(),
        ]);

        setVehicles(vehicleResponse.data || []);
        setBookings(bookingResponse.data || []);
        setServiceCount(serviceResponse.data?.length || 0);

      } catch (error: any) {

        console.error('Dashboard data error:', error);

        message.error(
          error.response?.data?.message ||
          'Failed to load dashboard information'
        );

      } finally {

        setLoading(false);

      }

    };

    fetchDashboardData();

  }, []);

  useEffect(() => {
    const fetchUpcomingServices = async () => {
      try {
        setUpcomingServicesLoading(true);
        const response = await getUpcomingServices();
        setUpcomingServices(response.data || []);
      } catch (error) {
        setUpcomingServicesError(
          error instanceof Error
            ? error.message
            : 'Failed to load upcoming services'
        );
      } finally {
        setUpcomingServicesLoading(false);
      }
    };

    fetchUpcomingServices();
  }, []);

  // =====================================
  // GET VEHICLE DETAILS
  // =====================================

  const getVehicle = (vehicleId: string) => {

    return vehicles.find(
      (vehicle) => vehicle.vehicleId === vehicleId
    );

  };

  // =====================================
  // UPCOMING ACCEPTED BOOKINGS
  // NEXT 5 DAYS
  // =====================================

  const upcomingBookings = useMemo(() => {

    const today = dayjs().startOf('day');
    const lastDay = today.add(4, 'day').endOf('day');

    return bookings
      .filter((booking) => {

        const bookingDate = dayjs(booking.bookingDate);

        return (
          booking.status === 'ACCEPT' &&
          !bookingDate.isBefore(today) &&
          !bookingDate.isAfter(lastDay)
        );

      })
      .sort((a, b) => {

        const dateDifference =
          dayjs(a.bookingDate).valueOf() -
          dayjs(b.bookingDate).valueOf();

        if (dateDifference !== 0) {
          return dateDifference;
        }

        return a.startTime.localeCompare(b.startTime);

      });

  }, [bookings]);

  // =====================================
  // BOOKING STATUS COUNTS
  // =====================================

  const acceptedCount = bookings.filter(
    (booking) => booking.status === 'ACCEPT'
  ).length;

  const pendingCount = bookings.filter(
    (booking) => booking.status === 'PENDING'
  ).length;

  const rejectedCount = bookings.filter(
    (booking) => booking.status === 'REJECT'
  ).length;

  // Total bookings includes all statuses
  const totalBookings = bookings.length;

  // Overview includes only three statuses
  const overviewTotal =
    acceptedCount + pendingCount + rejectedCount;

  // =====================================
  // DONUT CHART PERCENTAGE
  // =====================================

  const getPercentage = (count: number) => {

    if (overviewTotal === 0) {
      return 0;
    }

    return (count / overviewTotal) * 100;

  };

  const acceptedPercentage = getPercentage(acceptedCount);

  const pendingPercentage = getPercentage(pendingCount);

  const rejectedPercentage = getPercentage(rejectedCount);

  // =====================================
  // NEXT SCHEDULED SERVICE
  // =====================================

// =====================================
// RECENT NOTIFICATIONS
// =====================================

const recentNotifications = useMemo(() => {
  return [...notifications]
    .sort((a, b) => {
      // 1. Show unread notifications first
      if (a.isRead !== b.isRead) {
        return a.isRead ? 1 : -1;
      }

      // 2. Show newest notifications first
      return (
        dayjs(b.timestamp).valueOf() -
        dayjs(a.timestamp).valueOf()
      );
    })
    .slice(0, 3);

}, [notifications]);

  // =====================================
  // BOOKING TABLE COLUMNS
  // =====================================

  const bookingColumns: ColumnsType<BookingResponse> = [

    {
      title: 'Date',
      dataIndex: 'bookingDate',
      key: 'bookingDate',

      render: (date: string) => (

        <div className="booking-date-cell">

          <strong>
            {dayjs(date).format('ddd')}
          </strong>

          <span>
            {dayjs(date).format('DD MMM')}
          </span>

        </div>

      ),
    },

    {
      title: 'Booking ID',
      dataIndex: 'bookingId',
      key: 'bookingId',

      render: (id: string) => (

        <Text strong>
          {id.slice(0, 8).toUpperCase()}
        </Text>

      ),
    },

    {
      title: 'Vehicle',
      key: 'vehicle',

      render: (_, booking) => {

        const vehicle = getVehicle(booking.vehicleId);

        return (

          <div className="booking-vehicle-cell">

            <div className="booking-vehicle-icon">
              <CarOutlined />
            </div>

            <div>

              <Text strong>
                {vehicle
                  ? `${vehicle.brand} ${vehicle.model}`
                  : 'Vehicle'}
              </Text>

              <Text type="secondary">
                {vehicle?.registrationNumber || 'N/A'}
              </Text>

            </div>

          </div>

        );

      },
    },

    {
      title: 'Service',
      dataIndex: 'serviceName',
      key: 'serviceName',

      render: (serviceName: string) => (

        <span className="booking-service">
          <ToolOutlined />
          {serviceName}
        </span>

      ),
    },

    {
      title: 'Time',
      dataIndex: 'startTime',
      key: 'startTime',

      render: (time: string) => (

        <span className="booking-time">

          <ClockCircleOutlined />

          {dayjs(`2000-01-01T${time}`).format('hh:mm A')}

        </span>

      ),
    },

    {
      title: 'Status',
      key: 'status',

      render: () => (

        <Tag color="success" icon={<CheckCircleFilled />}>
          Accepted
        </Tag>

      ),
    },

  ];

  // =====================================
  // NOTIFICATION ICON
  // =====================================

  const getNotificationIcon = (
    notification: CustomerNotification
  ) => {

    switch (notification.type) {

      case 'ACCEPT':
        return <CheckCircleFilled />;

      case 'REJECT':
        return <CloseCircleFilled />;

      case 'PENDING':
        return <InfoCircleOutlined />;

      default:
        return <BellOutlined />;

    }

  };

  // =====================================
  // LOADING
  // =====================================

  if (loading) {

    return (

      <div className="dashboard-loading">

        <Spin size="large" />

        <Text type="secondary">
          Loading dashboard...
        </Text>

      </div>

    );

  }

  // =====================================
  // DASHBOARD UI
  // =====================================

  return (

    <div className="dashboard-page">

      {/* =====================================
          PAGE HEADER
      ===================================== */}

      <div className="dashboard-heading">

        <div>

          <Title level={2}>
            Dashboard
          </Title>

          <Text type="secondary">
            Welcome to Garage Management System!
          </Text>

        </div>

      </div>


      {/* =====================================
          SUMMARY CARDS
      ===================================== */}

      <Row
        gutter={[20, 20]}
        className="dashboard-summary"
      >

        {/* MY VEHICLES */}

        <Col xs={24} sm={12} xl={6}>

          <Card className="dashboard-stat-card">

            <div className="stat-card-content">

              <div className="stat-icon stat-icon-blue">
                <CarOutlined />
              </div>

              <div>

                <Text strong>
                  My Vehicles
                </Text>

                <Title level={2}>
                  {vehicles.length}
                </Title>

                <Text type="secondary">
                  Registered vehicles
                </Text>

              </div>

            </div>

          </Card>

        </Col>


        {/* MY BOOKINGS */}

        <Col xs={24} sm={12} xl={6}>

          <Card className="dashboard-stat-card">

            <div className="stat-card-content">

              <div className="stat-icon stat-icon-green">
                <CalendarOutlined />
              </div>

              <div>

                <Text strong>
                  My Bookings
                </Text>

                <Title level={2}>
                  {totalBookings}
                </Title>

                <Text type="secondary">
                  Total bookings
                </Text>

              </div>

            </div>

          </Card>

        </Col>


        {/* SERVICES */}

        <Col xs={24} sm={12} xl={6}>

          <Card className="dashboard-stat-card">

            <div className="stat-card-content">

              <div className="stat-icon stat-icon-purple">
                <ToolOutlined />
              </div>

              <div>

                <Text strong>
                  Services
                </Text>

                <Title level={2}>
                  {serviceCount}
                </Title>

                <Text type="secondary">
                  Explore garage services
                </Text>

              </div>

            </div>

          </Card>

        </Col>


        {/* NOTIFICATIONS */}

        <Col xs={24} sm={12} xl={6}>

          <Card className="dashboard-stat-card">

            <div className="stat-card-content">

              <div className="stat-icon stat-icon-orange">
                <BellOutlined />
              </div>

              <div>

                <Text strong>
                  Notifications
                </Text>

                <Title level={2}>
                  {unreadCount}
                </Title>

                <Text type="secondary">
                  Unread notifications
                </Text>

              </div>

            </div>

          </Card>

        </Col>

      </Row>


      {/* =====================================
          MAIN DASHBOARD CONTENT
      ===================================== */}

      <Row
        gutter={[20, 20]}
        className="dashboard-main-row"
      >

        {/* =====================================
            UPCOMING ACCEPTED BOOKINGS
        ===================================== */}

        <Col xs={24} xl={16}>

          <Card

            className="dashboard-content-card upcoming-bookings-card"

            title={

              <div className="dashboard-card-title">

                <CalendarOutlined />

                <span>
                  Upcoming Accepted Bookings
                </span>

                <Tag color="blue">
                  Next 5 Days
                </Tag>

              </div>

            }

            extra={

              <Button
                type="link"
                onClick={() => navigate('/viewmybookings')}
              >

                View All <ArrowRightOutlined />

              </Button>

            }

          >

            {upcomingBookings.length === 0 ? (

              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description="No accepted bookings in the next 5 days"
              />

            ) : (

              <Table

                columns={bookingColumns}

                dataSource={upcomingBookings}

                rowKey="bookingId"

                pagination={false}

                scroll={{ x: 750 }}

                size="middle"

              />

            )}

          </Card>

        </Col>


        {/* =====================================
            RIGHT SIDE CONTENT
        ===================================== */}

        <Col xs={24} xl={8}>

          <div className="dashboard-right-column">


            {/* =====================================
                NEXT SERVICE SOON
            ===================================== */}

            <Card

              className="dashboard-content-card next-service-card"

              title={

                <div className="dashboard-card-title">

                  <ClockCircleOutlined />

                  <span>Upcoming Vehicle Services</span>

                </div>

              }

            >

              {upcomingServicesLoading ? (
                <div className="upcoming-services-loading">
                  <Spin />
                  <Text type="secondary">Loading upcoming services...</Text>
                </div>
              ) : upcomingServicesError ? (
                <Alert
                  type="error"
                  showIcon
                  message="Unable to load upcoming services"
                  description={upcomingServicesError}
                />
              ) : upcomingServices.length === 0 ? (
                <Empty
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                  description="No upcoming services"
                />
              ) : (
                <div className="upcoming-service-list">
                  {upcomingServices.map((service) => (
                    <div
                      className="upcoming-service-item"
                      key={service.bookingId}
                    >
                      <div className="upcoming-service-heading">
                        <div className="next-service-icon">
                          <CarOutlined />
                        </div>
                        <div className="upcoming-service-vehicle">
                          <Title level={5}>
                            {service.brand} {service.model}
                          </Title>
                          <Text type="secondary">
                            Registration: {service.registrationNumber}
                          </Text>
                        </div>
                      </div>

                      <Text>
                        <ToolOutlined /> {service.serviceName}
                      </Text>
                      <div className="next-service-date">
                        <CalendarOutlined />
                        Booking Date: {dayjs(service.bookingDate).format('DD MMM YYYY')}
                      </div>
                      <div className="next-service-date">
                        <CalendarOutlined />
                        Next Service: {dayjs(service.nextServiceDate).format('DD MMM YYYY')}
                      </div>
                      <Tag color="orange">
                        {service.daysUntilService} {service.daysUntilService === 1 ? 'Day' : 'Days'} Remaining
                      </Tag>
                    </div>
                  ))}
                </div>
              )}

            </Card>


            {/* =====================================
                SERVICE OVERVIEW
            ===================================== */}

            <Card

              className="dashboard-content-card service-overview-card"

              title={

                <div className="dashboard-card-title">

                  <CalendarOutlined />

                  <span>
                    Service Overview
                  </span>

                </div>

              }

            >

              {overviewTotal === 0 ? (

                <Empty
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                  description="No booking statistics available"
                />

              ) : (

                <div className="service-overview-content">


                  {/* DONUT CHART */}

                  <div className="service-progress">

                    <div

                      className="booking-donut"

                      style={{

                        background: `conic-gradient(
                          #22c55e 0% ${acceptedPercentage}%,
                          #1677ff ${acceptedPercentage}% ${acceptedPercentage + pendingPercentage}%,
                          #f59e0b ${acceptedPercentage + pendingPercentage}% 100%
                        )`,

                      }}

                    >

                      <div className="booking-donut-center">

                        <Title level={3}>
                          {overviewTotal}
                        </Title>

                        <Text type="secondary">
                          Bookings
                        </Text>

                      </div>

                    </div>

                  </div>


                  {/* STATUS LIST */}

                  <div className="service-status-list">

                    <div>

                      <span className="status-dot accepted-dot" />

                      <span>
                        Accepted
                      </span>

                      <strong>
                        {acceptedCount}
                      </strong>

                    </div>


                    <div>

                      <span className="status-dot pending-dot" />

                      <span>
                        Pending
                      </span>

                      <strong>
                        {pendingCount}
                      </strong>

                    </div>


                    <div>

                      <span className="status-dot rejected-dot" />

                      <span>
                        Rejected
                      </span>

                      <strong>
                        {rejectedCount}
                      </strong>

                    </div>

                  </div>

                </div>

              )}

            </Card>

          </div>

        </Col>

      </Row>


      {/* =====================================
          RECENT NOTIFICATIONS
      ===================================== */}

      <Card

        className="dashboard-content-card recent-notifications-card"

        title={

          <div className="dashboard-card-title">

            <BellOutlined />

            <span>
              Recent Notifications
            </span>

          </div>

        }

        extra={

          <Button
            type="link"
            onClick={() => navigate('/notifications')}
          >

            View All <ArrowRightOutlined />

          </Button>

        }

      >

        {recentNotifications.length === 0 ? (

          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description="No notifications yet"
          />

        ) : (

          <div className="recent-notification-list">

            {recentNotifications.map((notification) => (

              <div

                key={notification.id}

                className="recent-notification-item"

                onClick={() => navigate('/notifications')}

              >

                <div

                  className={`recent-notification-icon ${notification.type.toLowerCase()}`}

                >

                  {getNotificationIcon(notification)}

                </div>


                <div className="recent-notification-content">

                  <Text strong>
                    {notification.title}
                  </Text>

                  <Text type="secondary">
                    {notification.message}
                  </Text>

                </div>


                <Text
                  type="secondary"
                  className="notification-time"
                >

                 {dayjs
                    .utc(notification.timestamp)
                    .local()
                    .format('DD MMM, hh:mm A')}

                </Text>

              </div>

            ))}

          </div>

        )}

      </Card>

    </div>

  );

}

export default Dashboard;