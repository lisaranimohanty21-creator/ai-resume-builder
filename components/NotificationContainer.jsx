'use client';

import React from 'react';
import { useNotificationStore } from '@/lib/notifications';
import Toast from './ui/toast';

const NotificationContainer = () => {
  const { notifications, removeNotification } = useNotificationStore();

  if (notifications.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2">
      {notifications.map((notification) => (
        <Toast
          key={notification.id}
          type={notification.type}
          message={notification.message}
          onClose={() => removeNotification(notification.id)}
          autoClose={notification.duration > 0}
          duration={notification.duration}
        />
      ))}
    </div>
  );
};

export default NotificationContainer;
