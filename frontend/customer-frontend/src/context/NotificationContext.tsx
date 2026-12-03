import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';

import { Client, type IMessage } from '@stomp/stompjs';

import type {
  NotificationMessage,
  CustomerNotification,
} from '../types/notification.types';

interface NotificationContextType {
  notifications: CustomerNotification[];
  unreadCount: number;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  clearNotifications: () => void;
  connected: boolean;
}

const NotificationContext =
  createContext<NotificationContextType | undefined>(undefined);

interface Props {
  children: ReactNode;
}

export function NotificationProvider({ children }: Props) {
  const [notifications, setNotifications] = useState<
    CustomerNotification[]
  >([]);

  const [connected, setConnected] = useState(false);

  // WebSocket connection and notification subscription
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
            console.log(
              '📩 Raw notification received:',
              stompMessage.body
            );

            try {
              const notification: NotificationMessage =
                JSON.parse(stompMessage.body);

              console.log('Parsed notification:', notification);

              const newNotification: CustomerNotification = {
                ...notification,
                id: `${notification.bookingId}-${notification.type}-${notification.timestamp}`,
                isRead: false,
              };

              // Add new notification to React state
              setNotifications((previous) => [
                newNotification,
                ...previous,
              ]);

              console.log(
                'Notification added to state:',
                newNotification
              );

            } catch (error) {
              console.error(
                'Notification parsing error:',
                error
              );
            }
          }
        );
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
      },

      onWebSocketError: (error) => {
        console.error('WebSocket error:', error);
      },
    });

    client.activate();

    // Cleanup WebSocket connection
    return () => {
      client.deactivate();
    };
  }, []);

  // Debug: Monitor notification state changes
  useEffect(() => {
    console.log('Current notifications:', notifications);
    console.log('Unread notification count:', notifications.filter(
      (notification) => !notification.isRead
    ).length);
  }, [notifications]);

  // Mark a single notification as read
  const markAsRead = (id: string) => {
    setNotifications((previous) =>
      previous.map((notification) =>
        notification.id === id
          ? { ...notification, isRead: true }
          : notification
      )
    );
  };

  // Mark all notifications as read
  const markAllAsRead = () => {
    setNotifications((previous) =>
      previous.map((notification) => ({
        ...notification,
        isRead: true,
      }))
    );
  };

  // Clear all notifications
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

// Custom hook to access notification context
export function useNotifications() {
  const context = useContext(NotificationContext);

  if (!context) {
    throw new Error(
      'useNotifications must be used inside NotificationProvider'
    );
  }

  return context;
}