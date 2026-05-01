import api from '@/lib/api-client';
import { Doubt, DoubtFormData } from '@/types/doubt';

export const DoubtService = {
  getAll: async (params?: any) => {
    const { data } = await api.get<{ data: Doubt[]; total: number; page: number; limit: number }>('/doubt', { params });
    return data;
  },

  getById: async (id: string) => {
    const { data } = await api.get<Doubt>(`/doubt/${id}`);
    return data;
  },

  create: async (doubtData: DoubtFormData) => {
    const { data } = await api.post<Doubt>('/doubt', doubtData);
    return data;
  },

  addReply: async (id: string, content: string, attachmentUrl?: string) => {
    const { data } = await api.post<Doubt>(`/doubt/${id}/reply`, { content, attachmentUrl });
    return data;
  },

  upvote: async (id: string) => {
    const { data } = await api.patch(`/doubt/${id}/upvote`);
    return data;
  },

  upvoteReply: async (doubtId: string, replyId: string) => {
    const { data } = await api.patch(`/doubt/${doubtId}/reply/${replyId}/upvote`);
    return data;
  },

  markAsSolution: async (doubtId: string, replyId: string) => {
    const { data } = await api.patch(`/doubt/${doubtId}/solution/${replyId}`);
    return data;
  },

  updateStatus: async (id: string, status: string) => {
    const { data } = await api.patch(`/doubt/${id}/status`, { status });
    return data;
  },

  attachBounty: async (id: string, bountyXP: number) => {
    const { data } = await api.patch(`/doubt/${id}/bounty`, { bountyXP });
    return data;
  },

  remove: async (id: string) => {
    const { data } = await api.delete(`/doubt/${id}`);
    return data;
  }
};
