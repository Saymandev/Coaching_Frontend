'use client';

import { useNotifications } from '@/hooks/api/use-notifications';
import { useEffect } from 'react';

export const NotificationHandler = () => {
  const { unreadCount } = useNotifications();

  // This component's primary purpose is to ensure the useNotifications hook
  // is mounted at the layout level, maintaining the socket connection.
  // We can also perform global side effects here if needed.
  
  useEffect(() => {
    // Log stable sync status for diagnostics
    console.log('[Notification System] Global Sync Active. Pending Transmissions:', unreadCount);
  }, [unreadCount]);

  return null; // Purely functional component for hook anchoring
};
