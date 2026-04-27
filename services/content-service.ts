import api from '@/lib/api-client';
import { AcademicResource, AcademicAnnouncement } from '@/types/content';

export const ContentService = {
  getResources: async (batchId: string) => {
    const { data } = await api.get<any>(`/academic-content/resource/batch/${batchId}`);
    return data;
  },

  getAllResources: async (params?: any) => {
    const { data } = await api.get<any>('/academic-content/resource', { params });
    return data;
  },

  createResource: async (payload: Partial<AcademicResource>) => {
    const { data } = await api.post<AcademicResource>('/academic-content/resource', payload);
    return data;
  },

  deleteResource: async (id: string) => {
    const { data } = await api.delete(`/academic-content/resource/${id}`);
    return data;
  },

  getAnnouncements: async (batchId: string) => {
    const { data } = await api.get<AcademicAnnouncement[]>(`/academic-content/announcement/batch/${batchId}`);
    return data;
  },

  createAnnouncement: async (payload: Partial<AcademicAnnouncement>) => {
    const { data } = await api.post<AcademicAnnouncement>('/academic-content/announcement', payload);
    return data;
  }
};
