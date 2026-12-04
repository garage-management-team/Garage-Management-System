import { useMemo, useState } from 'react';

import {
  Card,
  Typography,
  Button,
  Tag,
  Empty,
  Segmented,
  Badge,
  Tooltip,
} from 'antd';

import {
  BellOutlined,
  CheckCircleFilled,
  CloseCircleFilled,
  ClockCircleFilled,
  CheckOutlined,
  DeleteOutlined,
  CalendarOutlined,
} from '@ant-design/icons';

import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import { useNotifications } from '../../context/NotificationContext';

import type {
  CustomerNotification,
  NotificationType,
} from '../../types/notification.types';

import './Notifications.css';
dayjs.extend(utc);
dayjs.extend(timezone);
const { Title, Text } = Typography;

type FilterType = 'ALL' | 'UNREAD';

function Notifications() {
  const {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    clearNotifications,
  } = useNotifications();

  const [filter, setFilter] = useState<FilterType>('ALL');

  const getNotificationStyle = (type: NotificationType) => {
    switch (type) {
      case 'PENDING':
        return {
          icon: <ClockCircleFilled />,
          className: 'notification-pending',
          label: 'Pending',
        };

      case 'ACCEPT':
        return {
          icon: <CheckCircleFilled />,
          className: 'notification-accepted',
          label: 'Accepted',
        };

      case 'REJECT':
        return {
          icon: <CloseCircleFilled />,
          className: 'notification-rejected',
          label: 'Rejected',
        };
    }
  };

  const filteredNotifications = useMemo(() => {
    if (filter === 'UNREAD') {
      return notifications.filter(
        (notification) => !notification.isRead
      );
    }

    return notifications;
  }, [notifications, filter]);

  const handleNotificationClick = (
    notification: CustomerNotification
  ) => {
    if (!notification.isRead) {
      markAsRead(notification.id);
    }
  };

  return (
    <div className="notifications-page">

      {/* PAGE HEADER */}

      <div className="notifications-page-header">
        <div className="notifications-heading">
          <div className="notifications-header-icon">
            <BellOutlined />
          </div>

          <div>
            <Title level={3}>Notifications</Title>

            <Text type="secondary">
              Stay updated about your garage bookings.
            </Text>
          </div>
        </div>

        {unreadCount > 0 && (
          <Button
            type="primary"
            icon={<CheckOutlined />}
            onClick={markAllAsRead}
          >
            Mark All as Read
          </Button>
        )}
      </div>

      {/* SUMMARY */}

      <Card className="notification-summary-card" bordered={false}>
        <div className="notification-summary-content">
          <div>
            <Text type="secondary">Total Notifications</Text>
            <Title level={3}>{notifications.length}</Title>
          </div>

          <div className="notification-summary-divider" />

          <div>
            <Text type="secondary">Unread Notifications</Text>
            <Title level={3} className="notification-unread-count">
              {unreadCount}
            </Title>
          </div>
        </div>
      </Card>

      {/* FILTERS */}

      <div className="notification-list-header">
        <Title level={4}>Recent Notifications</Title>

        <div className="notification-list-actions">
          <Segmented
            value={filter}
            onChange={(value) => setFilter(value as FilterType)}
            options={[
              { label: 'All', value: 'ALL' },
              {
                label: (
                  <Badge count={unreadCount} size="small" offset={[7, -3]}>
                    Unread
                  </Badge>
                ),
                value: 'UNREAD',
              },
            ]}
          />

          {notifications.length > 0 && (
            <Tooltip title="Clear all notifications">
              <Button
                danger
                type="text"
                icon={<DeleteOutlined />}
                onClick={clearNotifications}
              />
            </Tooltip>
          )}
        </div>
      </div>

      {/* NOTIFICATION LIST */}

      <div className="notification-list">

        {filteredNotifications.length === 0 ? (

          <Card className="notification-empty-card" bordered={false}>
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description={
                notifications.length === 0
                  ? 'No notifications yet'
                  : 'No unread notifications'
              }
            />
          </Card>

        ) : (

          filteredNotifications.map((notification) => {
            const style = getNotificationStyle(notification.type);

            return (
              <Card
                key={notification.id}
                className={`notification-item ${style.className} ${
                  !notification.isRead ? 'notification-unread' : ''
                }`}
                bordered={false}
                onClick={() => handleNotificationClick(notification)}
              >

                <div className="notification-item-icon">
                  {style.icon}
                </div>

                <div className="notification-item-content">

                  <div className="notification-item-top">

                    <div className="notification-item-title">
                      <Text strong>{notification.title}</Text>

                      {!notification.isRead && (
                        <span className="notification-new-dot" />
                      )}
                    </div>

                    <Tag className="notification-type-tag">
                      {style.label}
                    </Tag>

                  </div>

                  <Text className="notification-message">
                    {notification.message}
                  </Text>

                  <div className="notification-item-footer">

                    <span>
                      <CalendarOutlined />
                      Booking ID: {notification.bookingId}
                    </span>

                   <Text type="secondary">
                    {dayjs.utc(notification.timestamp)
                        .tz('Asia/Colombo')
                        .format('DD MMM YYYY, hh:mm A')}
                    </Text>

                  </div>

                </div>

              </Card>
            );
          })

        )}

      </div>

    </div>
  );
}

export default Notifications;