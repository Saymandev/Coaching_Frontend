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
  popupEligible?: boolean;
  popupSeenAt?: string | null;
  priority?: 'NORMAL' | 'IMPORTANT' | 'URGENT';
  attachmentIds?: string[];
  attachments?: NotificationAttachment[];
}

export type NotificationTarget = 'all' | 'batches' | 'students';
export type TargetedNotificationPayload = {
  title: string;
  message: string;
  target: NotificationTarget;
  batchIds?: string[];
  studentIds?: string[];
  priority?: 'NORMAL' | 'IMPORTANT' | 'URGENT';
  category?: string;
  attachmentIds?: string[];
};
export type NotificationAttachment = { id: string; filename: string; mime: string; bytes: number };

export type SentNotification = {
  id: string;
  title: string;
  message: string;
  category: string;
  priority?: 'NORMAL' | 'IMPORTANT' | 'URGENT';
  target?: NotificationTarget;
  attachments?: NotificationAttachment[];
  recipientCount: number;
  readCount: number;
  createdAt: string;
};

export type PopupSummary = { total: number; cutoff: string; previews: Notification[] };

export const NotificationService = {
  getPopupSummary: async () => {
    const { data } = await api.get<PopupSummary>('/notification/popup-summary');
    return data;
  },

  dismissPopupSummary: async (cutoff: string) => {
    await api.patch('/notification/popup-summary/dismiss', { cutoff });
  },

  getMyNotifications: async (beforeId?: string) => {
    const { data } = await api.get<Notification[]>('/notification', { params: { limit: 50, ...(beforeId ? { beforeId } : {}) } });
    return data;
  },

  getSentNotifications: async (beforeId?: string) => {
    const { data } = await api.get<SentNotification[]>('/notification/sent', {
      params: { limit: 20, ...(beforeId ? { beforeId } : {}) },
    });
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

  getPendingPopups: async () => {
    const { data } = await api.get<Notification[]>('/notification/popup-pending');
    return data;
  },

  markPopupSeen: async (id: string) => {
    await api.patch(`/notification/${id}/popup-seen`);
  },

  previewTargets: async (payload: TargetedNotificationPayload) => {
    const { data } = await api.post<{ recipientCount: number }>('/notification/target-preview', payload);
    return data;
  },

  sendTargeted: async (payload: TargetedNotificationPayload) => {
    const { data } = await api.post<{ recipientCount: number }>('/notification/send-targeted', payload);
    return data;
  },

  uploadAttachment: async (file: File): Promise<NotificationAttachment> => {
    const formData = new FormData();
    formData.append('file', file);
    const { data } = await api.post<NotificationAttachment>('/notification/attachments', formData);
    return data;
  },

  getAttachmentLink: async (id: string, download = false) => {
    const { data } = await api.get<{ url: string; filename: string; mime: string; bytes: number }>(`/notification/attachments/${id}/link`, {
      params: download ? { download: 'true' } : undefined,
    });
    return data;
  },

  broadcast: async (payload: { title: string; message: string; category?: string; audience?: 'students' | 'all' }) => {
    const { data } = await api.post<{ success: boolean; recipientCount: number }>('/notification/broadcast', payload);
    return data;
  },
  getPushPublicKey: async () => (await api.get<{ publicKey: string }>('/notification/push/public-key')).data.publicKey,
  subscribePush: async (subscription: PushSubscriptionJSON) => api.post('/notification/push/subscribe', subscription),
};

// Open a tab synchronously from the user's click so browser popup blockers do
// not discard the later, authenticated download-link request.
export async function openNotificationAttachment(id: string, { download = false }: { download?: boolean } = {}): Promise<void> {
  const tab = window.open('about:blank', '_blank');
  if (!tab) throw new Error('Your browser blocked the download tab.');
  tab.opener = null;
  try {
    const { url } = await NotificationService.getAttachmentLink(id, download);
    if (!url.startsWith('https://')) throw new Error('Invalid secure attachment URL.');
    tab.location.replace(url);
  } catch (error) {
    tab.close();
    throw error;
  }
}
