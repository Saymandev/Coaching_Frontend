import api from '@/lib/api-client';
import { Batch, BatchFormData } from '@/types/batch';

export const BatchService = {
  getAll: async (params?: any) => {
    const { data } = await api.get<Batch[]>('/batch', { params });
    return data;
  },

  create: async (batchData: Partial<BatchFormData>) => {
    const processedData = {
      ...batchData,
      days: batchData.days ? batchData.days.split(',').map(d => d.trim()) : []
    };
    const { data } = await api.post<Batch>('/batch', processedData);
    return data;
  },

  update: async (id: string, batchData: Partial<BatchFormData>) => {
    const processedData = {
      ...batchData,
      days: typeof batchData.days === 'string' 
         ? batchData.days.split(',').map(d => d.trim()) 
         : batchData.days
    };
    const { data } = await api.patch<Batch>(`/batch/${id}`, processedData);
    return data;
  },

  delete: async (id: string) => {
    const { data } = await api.delete(`/batch/${id}`);
    return data;
  },
  
  getById: async (id: string) => {
    const { data } = await api.get<Batch>(`/batch/${id}`);
    return data;
  },
};
