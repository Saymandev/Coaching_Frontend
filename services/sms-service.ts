import api from '@/lib/api-client';

export interface SmsLog {
  _id: string;
  phone: string;
  message: string;
  status: 'PENDING' | 'SENT' | 'FAILED' | 'DELIVERED' | 'UNKNOWN' | 'SKIPPED';
  error?: string;
  provider?: string;
  gatewayId?: string;
  providerStatus?: string;
  providerResponseCode?: string;
  providerResponseMessage?: string;
  providerResponseAt?: string;
  providerDlrCode?: string;
  operatorErrorCode?: string;
  deliveryDetail?: string;
  operatorRetryPolicy?: number;
  lastDlrCheckedAt?: string;
  deliveredAt?: string;
  attempts: number;
  recipientName?: string;
  recipientRole?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SmsStats {
  total: number;
  sent: number;
  failed: number;
  pending: number;
  skipped?: number;
  todayCount: number;
  successRate: number;
  provider?: 'mimsms' | 'bulksmsbd' | 'smsgate';
  unknown?: number;
  gatewayConfigured: boolean;
  gatewayUrl: string;
}

export interface SmsLogResponse {
  data: SmsLog[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface BroadcastReceipt {
  success: boolean;
  recipientCount: number;
  queuedCount: number;
  skippedCount?: number;
  restrictedCount?: number;
  failedCount: number;
  failedRecipients: string[];
  campaignId: string;
  duplicate?: boolean;
  acknowledgementPending?: boolean;
}

export const SmsService = {
  getLogs: async (page = 1, limit = 20, search = '', status = '', roll = '') => {
    const { data } = await api.get<SmsLogResponse>('/sms/logs', {
      params: { page, limit, search, status, roll },
    });
    return data;
  },

  getStats: async () => {
    const { data } = await api.get<SmsStats>('/sms/stats');
    return data;
  },

  getBalance: async () => {
    const { data } = await api.get<{ balance: number | string }>('/sms/balance');
    return data;
  },

  resend: async (id: string) => {
    const { data } = await api.post<{ success: boolean }>(`/sms/resend/${id}`);
    return data;
  },

  previewBulk: async (payload: {
    batchId?: string;
    audience?: 'student' | 'guardian' | 'both';
    rawNumbers?: string;
    recipients?: { phone: string; name?: string; role?: string }[];
  }) => {
    const { data } = await api.post<{ recipientCount: number; restrictedCount: number; eligibleCount: number }>('/sms/preview-bulk', payload);
    return data;
  },

  sendBulk: async (payload: {
    message: string;
    actionKey?: string;
    batchId?: string;
    audience?: 'student' | 'guardian' | 'both';
    rawNumbers?: string;
    recipients?: { phone: string; name?: string; role?: string }[];
  }) => {
    const { data } = await api.post<BroadcastReceipt>('/sms/send-bulk', payload);
    return data;
  },

  retryBroadcast: async (id: string) => {
    const { data } = await api.post<BroadcastReceipt>(`/sms/broadcast/${encodeURIComponent(id)}/retry`);
    return data;
  },

  broadcastReceipt: async (key: string) => {
    const { data } = await api.get<BroadcastReceipt>(`/sms/broadcast/action/${encodeURIComponent(key)}`);
    return data;
  },

  registerWebhook: async (originUrl?: string) => {
    const { data } = await api.post<{ success: boolean; url: string; error?: string }>('/sms/register-webhook', { originUrl });
    return data;
  },

  syncStatus: async () => {
    const { data } = await api.post<{ syncedCount: number }>('/sms/sync-status');
    return data;
  },
};


