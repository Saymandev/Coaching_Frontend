import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { NotificationService } from '@/services/notification-service';
import { useToast } from '@/hooks/use-toast';
import { useSession } from './use-session';
import { useAuthStore } from '@/store/use-auth-store';
import { playNotificationSound } from '@/lib/utils';

export const useNotifications = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { user, token } = useSession();
  const [socket, setSocket] = useState<Socket | null>(null);

  const notificationsQuery = useQuery({
    queryKey: ['notifications'],
    queryFn: NotificationService.getMyNotifications,
    enabled: !!user,
  });

  const unreadCountQuery = useQuery({
    queryKey: ['unread-notifications-count'],
    queryFn: async () => {
      try {
        const count = await NotificationService.getUnreadCount();
        return count ?? 0;
      } catch (error) {
        console.error('Failed to fetch unread count:', error);
        return 0;
      }
    },
    enabled: !!user,
    refetchInterval: 60000, // Background sync every minute
  });

  useEffect(() => {
    if (!token || !user) return;

    const socketUrl = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:5000';
    const nsSocket = io(`${socketUrl}/notifications`, {
      auth: { token },
      query: { userId: user.id },
      transports: ['websocket'],
    });

    nsSocket.on('connect', () => {
      console.log('Notification Hub Connected');
    });

    nsSocket.on('notification', (data) => {
      console.log('New Transmission Received:', data);
      playNotificationSound();
      
      // Invalidate queries to refresh UI
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['unread-notifications-count'] });

      // If this is a chat restriction alert, sync the identity matrix immediately
      if (data.category === 'CHAT_SYSTEM') {
        process.nextTick(async () => {
          const { refreshUser } = useAuthStore.getState();
          await refreshUser();
          
          toast({
            title: "Security Modulation Active",
            description: "Your communication permissions have been updated in real-time.",
            variant: "destructive"
          });
        });
      } else {
        // Trigger standard high-priority alert
        toast({
          title: data.title || "Institutional Alert",
          description: data.message,
        });
      }
    });

    // --- Institutional Security Handshake: Force Logout ---
    nsSocket.on('FORCE_LOGOUT', (data) => {
       console.warn('FORCE_LOGOUT Signal Intercepted:', data);
       const { logout } = useAuthStore.getState();
       logout();
       window.location.href = '/login?error=multi_device';
    });

    setSocket(nsSocket);

    return () => {
      nsSocket.disconnect();
    };
  }, [token, user, queryClient, toast]);

  const broadcastMutation = useMutation({
    mutationFn: (payload: { title: string; message: string; category?: string }) =>
      NotificationService.broadcast(payload),
    onSuccess: () => {
      // Refresh local cache to show the new transmission immediately
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['unread-notifications-count'] });

      toast({
        title: "Transmission Success",
        description: "Official broadcast has been synchronized across all personnel handsets.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Transmission Failure",
        description: error.response?.data?.message || "Protocol interruption.",
        variant: "destructive",
      });
    },
  });

  const markAllRead = useMutation({
    mutationFn: NotificationService.markAllAsRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['unread-notifications-count'] });
    },
  });

  return {
    notifications: notificationsQuery.data || [],
    unreadCount: unreadCountQuery.data || 0,
    isLoading: notificationsQuery.isLoading,
    broadcast: broadcastMutation,
    markAllRead,
  };
};
