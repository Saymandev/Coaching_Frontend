import api from '@/lib/api-client';

export interface FinancialRecord {
  _id: string;
  title: string;
  type: 'EXPENSE' | 'WITHDRAWAL';
  category: string;
  amount: number;
  attachmentUrl?: string;
  date: string;
  recordedBy?: {
    fullName: string;
  };
}

export interface FinancialRecordFormValues {
  title: string;
  type: 'EXPENSE' | 'WITHDRAWAL';
  category?: string;
  amount: number;
  attachmentUrl?: string;
  date?: string;
}

export const FinancialRecordService = {
  create: async (data: FinancialRecordFormValues) => {
    const { data: response } = await api.post<FinancialRecord>('/financial-record', data);
    return response;
  },

  getAll: async (params?: any) => {
    const { data: response } = await api.get<FinancialRecord[]>('/financial-record', { params });
    return response;
  },

  getSummary: async () => {
    const { data: response } = await api.get<{ totalExpenses: number; totalWithdrawals: number }>('/financial-record/summary');
    return response;
  },

  remove: async (id: string) => {
    await api.delete(`/financial-record/${id}`);
  }
};
