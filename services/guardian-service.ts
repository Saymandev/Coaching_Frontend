import api from '@/lib/api-client';
import { Guardian, GuardianFormData } from '@/types/guardian';
import { PaginatedResponse } from '@/types/pagination';

export const GuardianService = {
  getAll: async (params?: any) => {
    const { data } = await api.get<PaginatedResponse<Guardian>>('/user', { 
      params: { ...params, role: 'guardian' } 
    });
    return data;
  },

  create: async (guardianData: Partial<GuardianFormData>) => {
    const { data } = await api.post<Guardian>('/user', guardianData);
    return data;
  },

  update: async (id: string, guardianData: Partial<GuardianFormData>) => {
    const { data } = await api.patch<Guardian>(`/user/${id}`, guardianData);
    return data;
  },

  delete: async (id: string) => {
    const { data } = await api.delete(`/user/${id}`);
    return data;
  },

  getMyWards: async () => {
    const { data } = await api.get('/guardian/my-wards');
    return data;
  },

  getSummary: async (studentId: string) => {
    const { data } = await api.get(`/guardian/summary/${studentId}`);
    return data;
  },

  getWardResults: async (studentId: string) => {
    const { data } = await api.get(`/guardian/results/${studentId}`);
    return data;
  },

  getWardAttendance: async (studentId: string) => {
    const { data } = await api.get(`/guardian/attendance/${studentId}`);
    return data;
  },

  getWardPayments: async (studentId: string) => {
    const { data } = await api.get(`/guardian/payments/${studentId}`);
    return data;
  },
};
