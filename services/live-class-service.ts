import api from '@/lib/api-client';
import { LiveClass, LiveClassFormData, LiveClassAttendance } from '@/types/live-class';

export const LiveClassService = {
  getAll: async (params?: any): Promise<LiveClass[]> => {
    const { data } = await api.get('/live-class', { params });
    return data;
  },

  getStudentSessions: async (): Promise<LiveClass[]> => {
    const { data } = await api.get('/live-class/student/sessions');
    return data;
  },

  getById: async (id: string): Promise<LiveClass> => {
    const { data } = await api.get(`/live-class/${id}`);
    return data;
  },

  create: async (payload: LiveClassFormData): Promise<LiveClass> => {
    const { data } = await api.post('/live-class', payload);
    return data;
  },

  update: async (id: string, payload: Partial<LiveClassFormData>): Promise<LiveClass> => {
    const { data } = await api.patch(`/live-class/${id}`, payload);
    return data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/live-class/${id}`);
  },

  getAttendanceReport: async (id: string): Promise<LiveClassAttendance[]> => {
    const { data } = await api.get(`/live-class/${id}/attendance`);
    return data;
  },

  recordHeartbeat: async (id: string): Promise<void> => {
    await api.post(`/live-class/${id}/heartbeat`);
  },
};
