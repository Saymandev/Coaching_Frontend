import api from '@/lib/api-client';

export interface Notification {
  _id: string;
  title: string;
  message: string;
  type: string;
  category: string;
  actionUrl?: string;
  isRead: boolean;
  createdAt: string;
}

export const NotificationService = {
  getMyNotifications: async (beforeId?: string) => {
    const { data } = await api.get<Notification[]>('/notification', { params: { limit: 50, ...(beforeId ? { beforeId } : {}) } });
    return data;
  },

  getUnreadCount: async () => {
    const { data } = await api.get<{ count: number }>('/notification/unread-count');
    return data.count;
  },

  markAsRead: async (id: string) => {
    const { data } = await api.patch(`/notification/${id}/read`);
    return data;
  },

  markAllAsRead: async () => {
    const { data } = await api.patch('/notification/read-all');
    return data;
  },

  broadcast: async (payload: { title: string; message: string; category?: string; audience?: 'students' | 'all' }) => {
    const { data } = await api.post<{ success: boolean; recipientCount: number }>('/notification/broadcast', payload);
    return data;
  },
  getPushPublicKey: async () => (await api.get<{ publicKey: string }>('/notification/push/public-key')).data.publicKey,
  subscribePush: async (subscription: PushSubscriptionJSON) => api.post('/notification/push/subscribe', subscription),
};
