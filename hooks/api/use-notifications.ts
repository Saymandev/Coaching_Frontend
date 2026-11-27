import { useQuery, useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { NotificationService } from '@/services/notification-service';
import { useToast } from '@/hooks/use-toast';
import { useSession } from './use-session';
import { useAuthStore } from '@/store/use-auth-store';
import { readJwtSid } from '@/lib/jwt-sid';
import { playNotificationSound } from '@/lib/utils';

export const useNotifications = ({ realtime = false }: { realtime?: boolean } = {}) => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { user, token } = useSession();
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isEnablingPush, setIsEnablingPush] = useState(false);

  const enableBrowserAlerts = async () => {
    if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) {
      toast({ title: 'Browser alerts unavailable', description: 'Use a current version of Chrome, Edge, or another supported browser.', variant: 'destructive' });
      return;
    }
    setIsEnablingPush(true);
    try {
      const publicKey = await NotificationService.getPushPublicKey();
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') {
        toast({ title: 'Browser alerts are off', description: 'Allow notifications in your browser settings to receive calls after closing the portal.', variant: 'destructive' });
        return;
      }
      const registration = await navigator.serviceWorker.register('/sw.js');
      const existing = await registration.pushManager.getSubscription();
      const subscription = existing || await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(publicKey) as unknown as BufferSource,
      });
      await NotificationService.subscribePush(subscription.toJSON());
      toast({ title: 'Browser alerts enabled', description: 'Incoming calls and important notifications can now reach this device even when the portal is closed.' });
    } catch (error: any) {
      toast({ title: 'Could not enable browser alerts', description: error.response?.data?.message || 'Please try again after the system is deployed with its Web Push keys.', variant: 'destructive' });
    } finally {
      setIsEnablingPush(false);
    }
  };

  const notificationsQuery = useInfiniteQuery({
    queryKey: ['notifications', user?.id],
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam }) => NotificationService.getMyNotifications(pageParam),
    getNextPageParam: page => page.length === 50 ? page[page.length - 1]._id : undefined,
    enabled: !!user,
  });

  const unreadCountQuery = useQuery({
    queryKey: ['unread-notifications-count', user?.id],
    queryFn: NotificationService.getUnreadCount,
    enabled: !!user,
    refetchInterval: 60000, // Background sync every minute
  });

  useEffect(() => {
    if (!realtime || !token || !user) return;

    const socketUrl = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:5000';
    const nsSocket = io(`${socketUrl}/notifications`, {
      auth: { token },
      query: { userId: user.id },
      transports: ['websocket'],
    });

    nsSocket.on('connect', () => {
      // Events missed during disconnection remain in the persisted inbox.
      void queryClient.invalidateQueries({ queryKey: ['notifications'] });
      void queryClient.invalidateQueries({ queryKey: ['unread-notifications-count'] });
      void queryClient.invalidateQueries({ queryKey: ['notification-popups'] });
    });

    nsSocket.on('notification', (data) => {
      
      playNotificationSound();
      
      // Invalidate queries to refresh UI
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['unread-notifications-count'] });
      queryClient.invalidateQueries({ queryKey: ['notification-popups'] });

      // If this is a chat restriction alert, sync the identity matrix immediately
      if (data.category === 'CHAT_SYSTEM') {
        // A contact request can be received while the chat page is already
        // open. Refresh the request and conversation data immediately.
        queryClient.invalidateQueries({ queryKey: ['talk-requests-incoming'] });
        queryClient.invalidateQueries({ queryKey: ['talk-requests-sent'] });
        queryClient.invalidateQueries({ queryKey: ['conversations'] });
        void (async () => {
          const { refreshUser } = useAuthStore.getState();
          await refreshUser();
          
          toast({
            title: data.title || 'Chat update',
            description: data.message || 'Your chat information has been updated.',
          });
        })().catch(() => {
          // Keep existing session state if the identity refresh is unavailable.
        });
      } else {
        // Trigger standard high-priority alert
        toast({
          title: data.title || 'New notification',
          description: data.message,
        });
      }
    });

    // --- Institutional Security Handshake: Force Logout ---
    nsSocket.on('FORCE_LOGOUT', (data) => {
      const currentSid = readJwtSid(useAuthStore.getState().token);
      if (data?.sid && currentSid && data.sid !== currentSid) {
        return;
      }
      const { logout } = useAuthStore.getState();
      logout();
      window.location.href = '/login?error=signed_out';
    });

    setSocket(nsSocket);

    return () => {
      nsSocket.disconnect();
    };
  }, [realtime, token, user?.id, queryClient, toast]);

  const broadcastMutation = useMutation({
    mutationFn: (payload: { title: string; message: string; category?: string; audience?: 'students' | 'all' }) =>
      NotificationService.broadcast(payload),
    onSuccess: (result) => {
      // Refresh local cache to show the new transmission immediately
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['unread-notifications-count'] });
      queryClient.invalidateQueries({ queryKey: ['notification-popups'] });

      toast({
        title: 'Announcement saved',
        description: `Added to ${result.recipientCount} recipients' inboxes. Browser delivery depends on their notification settings.`,
      });
    },
    onError: (error: any) => {
      toast({
        title: 'Could not send announcement',
        description: error.response?.data?.message || 'Check your connection and try again.',
        variant: "destructive",
      });
    },
  });

  const markAllRead = useMutation({
    mutationFn: NotificationService.markAllAsRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['unread-notifications-count'] });
      queryClient.invalidateQueries({ queryKey: ['notification-popups'] });
    },
    onError: () => toast({ variant: 'destructive', title: 'Could not mark notifications as read', description: 'Please try again.' }),
  });

  const markRead = useMutation({
    mutationFn: NotificationService.markAsRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['unread-notifications-count'] });
    },
    onError: () => toast({ variant: 'destructive', title: 'Could not mark notification as read', description: 'Please try again.' }),
  });

  return {
    notifications: notificationsQuery.data?.pages.flat() || [],
    unreadCount: unreadCountQuery.data || 0,
    isLoading: notificationsQuery.isLoading,
    isError: notificationsQuery.isError,
    retry: notificationsQuery.refetch,
    hasMore: notificationsQuery.hasNextPage,
    loadMore: notificationsQuery.fetchNextPage,
    isLoadingMore: notificationsQuery.isFetchingNextPage,
    broadcast: broadcastMutation,
    markAllRead,
    markRead,
    enableBrowserAlerts,
    isEnablingPush,
  };
};

function urlBase64ToUint8Array(value: string): Uint8Array {
  const padding = '='.repeat((4 - value.length % 4) % 4);
  const base64 = (value + padding).replace(/-/g, '+').replace(/_/g, '/');
  const raw = window.atob(base64);
  return Uint8Array.from(raw, (character) => character.charCodeAt(0));
}
