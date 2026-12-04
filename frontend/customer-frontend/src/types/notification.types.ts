export type NotificationType = 'PENDING' | 'ACCEPT' | 'REJECT';

export interface NotificationMessage {
  notificationId: string;
  bookingId: string;
  customerId: string;
  type: NotificationType;
  title: string;
  message: string;
  timestamp: string;
}

export interface CustomerNotification extends NotificationMessage {
  id: string;
  isRead: boolean;
}