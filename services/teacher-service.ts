'use client';

import api from '@/lib/api-client';

export const TeacherService = {
  getProfile: async () => {
    const { data } = await api.get('/teacher/profile');
    return data;
  },

  getAll: async (params?: any) => {
    const { data } = await api.get('/teacher', { params });
    return data;
  },

  getById: async (id: string) => {
    const { data } = await api.get(`/teacher/${id}`);
    return data;
  },

  create: async (teacherData: any) => {
    const { data } = await api.post('/teacher', teacherData);
    return data;
  },

  update: async (id: string, teacherData: any) => {
    const { data } = await api.patch(`/teacher/${id}`, teacherData);
    return data;
  },

  delete: async (id: string) => {
    const { data } = await api.delete(`/teacher/${id}`);
    return data;
  },
  
  getStats: async () => {
    const { data } = await api.get('/teacher/stats');
    return data;
  },
};
