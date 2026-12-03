
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from 'react';

import { Client, type IMessage } from '@stomp/stompjs';

import api from '../services/api';

import type {
  NotificationMessage,
  CustomerNotification,
} from '../types/notification.types';

interface NotificationContextType {
  notifications: CustomerNotification[];
  unreadCount: number;
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  clearNotifications: () => void;
  connected: boolean;
}

const NotificationContext =
  createContext<NotificationContextType | undefined>(undefined);

interface Props {
  children: ReactNode;
}

interface NotificationApiResponse {
  notificationId: string;
  bookingId: string;
  type: 'PENDING' | 'ACCEPT' | 'REJECT';
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  readAt: string | null;
}

export function NotificationProvider({ children }: Props) {
  const [notifications, setNotifications] = useState<
    CustomerNotification[]
  >([]);

  const [connected, setConnected] = useState(false);

  // Convert backend response into frontend notification
  const mapNotification = (
    notification: NotificationApiResponse
  ): CustomerNotification => ({
    notificationId: notification.notificationId,
    id: notification.notificationId,
    bookingId: notification.bookingId,
    customerId: '',
    type: notification.type,
    title: notification.title,
    message: notification.message,
    timestamp: notification.createdAt,
    isRead: notification.isRead,
  });

  // Sort: unread first, then newest first
  const sortNotifications = (
    items: CustomerNotification[]
  ) => {
    return [...items].sort((a, b) => {
      // Unread notifications first
      if (a.isRead !== b.isRead) {
        return a.isRead ? 1 : -1;
      }

      // Newest notifications first
      const dateA = new Date(a.timestamp).getTime();
      const dateB = new Date(b.timestamp).getTime();

      return (
        (Number.isFinite(dateB) ? dateB : 0) -
        (Number.isFinite(dateA) ? dateA : 0)
      );
    });
  };

  // Merge notifications without duplicates
  const mergeNotifications = useCallback(
    (incoming: CustomerNotification[]) => {
      setNotifications((previous) => {
        const notificationMap = new Map<
          string,
          CustomerNotification
        >();

        previous.forEach((notification) => {
          notificationMap.set(notification.id, notification);
        });

        incoming.forEach((notification) => {
          const existing = notificationMap.get(notification.id);

          notificationMap.set(notification.id, {
            ...existing,
            ...notification,

            // Preserve read status if notification already exists
            isRead: existing
              ? existing.isRead || notification.isRead
              : notification.isRead,
          });
        });

        return sortNotifications(
          Array.from(notificationMap.values())
        );
      });
    },
    []
  );

  // Load notification history from PostgreSQL
  const loadNotifications = useCallback(async () => {
    try {
      const response = await api.get<NotificationApiResponse[]>(
        '/notifications'
      );

      const savedNotifications = response.data.map(mapNotification);

      mergeNotifications(savedNotifications);

      console.log(
        'Notification history loaded:',
        savedNotifications.length
      );
    } catch (error) {
      console.error(
        'Failed to load notification history:',
        error
      );
    }
  }, [mergeNotifications]);

  // WebSocket connection
  useEffect(() => {
    const client = new Client({
      brokerURL: 'ws://localhost:8081/ws-notifications',

      reconnectDelay: 5000,

      heartbeatIncoming: 10000,
      heartbeatOutgoing: 10000,

      onConnect: () => {
        console.log('Notification WebSocket connected');

        setConnected(true);

        // Subscribe to customer notifications
        client.subscribe(
          '/user/queue/notifications',
          (stompMessage: IMessage) => {
            try {
              const notification: NotificationMessage =
                JSON.parse(stompMessage.body);

              console.log(
                'Real-time notification received:',
                notification
              );

              const newNotification: CustomerNotification = {
                ...notification,
                id: notification.notificationId,
                isRead: false,
              };

              // Immediately update React state
              mergeNotifications([newNotification]);

            } catch (error) {
              console.error(
                'Notification parsing error:',
                error
              );
            }
          }
        );

        // Load saved notifications after connecting
        loadNotifications();
      },

      onDisconnect: () => {
        console.log('Notification WebSocket disconnected');
        setConnected(false);
      },

      onWebSocketClose: () => {
        console.log('Notification WebSocket connection closed');
        setConnected(false);
      },

      onStompError: (frame) => {
        console.error(
          'STOMP error:',
          frame.headers['message']
        );

        console.error('STOMP details:', frame.body);

        setConnected(false);
      },

      onWebSocketError: (error) => {
        console.error('WebSocket error:', error);
        setConnected(false);
      },
    });

    client.activate();

    return () => {
      client.deactivate();
    };
  }, [mergeNotifications, loadNotifications]);

  // Mark one notification as read
  const markAsRead = async (id: string) => {
    try {
      await api.patch(`/notifications/${id}/read`);

      setNotifications((previous) =>
        sortNotifications(
          previous.map((notification) =>
            notification.id === id
              ? { ...notification, isRead: true }
              : notification
          )
        )
      );

      console.log('Notification marked as read:', id);

    } catch (error) {
      console.error(
        'Failed to mark notification as read:',
        error
      );
    }
  };

  // Mark all notifications as read
  const markAllAsRead = async () => {
    try {
      await api.patch('/notifications/read-all');

      setNotifications((previous) =>
        sortNotifications(
          previous.map((notification) => ({
            ...notification,
            isRead: true,
          }))
        )
      );

      console.log('All notifications marked as read');

    } catch (error) {
      console.error(
        'Failed to mark all notifications as read:',
        error
      );
    }
  };

  // Clear frontend notification state only
  const clearNotifications = () => {
    setNotifications([]);
  };

  // Calculate unread notification count
  const unreadCount = notifications.filter(
    (notification) => !notification.isRead
  ).length;

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        markAsRead,
        markAllAsRead,
        clearNotifications,
        connected,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

// Custom hook
export function useNotifications() {
  const context = useContext(NotificationContext);

  if (!context) {
    throw new Error(
      'useNotifications must be used inside NotificationProvider'
    );
  }

  return context;
}
