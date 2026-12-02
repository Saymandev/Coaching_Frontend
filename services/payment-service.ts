import api from '@/lib/api-client';
import { Payment, PaymentFormData } from '@/types/payment';
import { PaginatedResponse } from '@/types/pagination';

export const PaymentService = {
  getAll: async (params?: any) => {
    const { data } = await api.get<PaginatedResponse<Payment>>('/payment', { params });
    return data;
  },

  getById: async (id: string) => {
    const { data } = await api.get<Payment>(`/payment/${id}`);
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

  getInvoiceBlob: async (id: string): Promise<Blob> => {
    const response = await api.get(`/payment/${id}/invoice`, { responseType: 'blob' });
    return new Blob([response.data], { type: 'application/pdf' });
  },

  downloadInvoice: async (id: string) => {
    const blob = await PaymentService.getInvoiceBlob(id);
    const url = window.URL.createObjectURL(blob);
    
    // Create a hidden link and click it to download
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `invoice-${id}.pdf`);
    document.body.appendChild(link);
    link.click();
    
    // Cleanup
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  },
};
