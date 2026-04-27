import api from '@/lib/api-client';
import { Payment, PaymentFormData } from '@/types/payment';
import { PaginatedResponse } from '@/types/pagination';

export const PaymentService = {
  getAll: async (params?: any) => {
    const { data } = await api.get<PaginatedResponse<Payment>>('/payment', { params });
    return data;
  },

  record: async (paymentData: PaymentFormData) => {
    const { data } = await api.post<Payment>('/payment', paymentData);
    return data;
  },

  updateStatus: async (id: string, status: string, rejectionReason?: string) => {
    const { data } = await api.patch<Payment>(`/payment/${id}/status`, { status, rejectionReason });
    return data;
  },

  getStats: async () => {
    const { data } = await api.get('/payment/admin/stats');
    return data;
  },

  getTrends: async () => {
    const { data } = await api.get('/payment/admin/trends');
    return data;
  },

  getDefaulters: async () => {
    const { data } = await api.get('/payment/admin/defaulters');
    return data;
  },

  request: async (requestData: any) => {
    const { data } = await api.post<Payment>('/payment/request', requestData);
    return data;
  },
};
