import api from '@/lib/api-client';
import { Enrollment, EnrollmentFormData } from '@/types/enrollment';
import { PaginatedResponse } from '@/types/pagination';

export const EnrollmentService = {
  getAll: async (params?: any) => {
    const { data } = await api.get<PaginatedResponse<Enrollment>>('/enrollment', { params });
    return data;
  },

  create: async (enrollmentData: Partial<EnrollmentFormData> & { paymentMethod?: string }) => {
    const { data } = await api.post<Enrollment>('/enrollment', enrollmentData);
    return data;
  },

  update: async (id: string, enrollmentData: Partial<EnrollmentFormData>) => {
    const { data } = await api.patch<Enrollment>(`/enrollment/${id}/status`, enrollmentData);
    return data;
  },

  delete: async (id: string) => {
    const { data } = await api.delete(`/enrollment/${id}`);
    return data;
  },

  markLessonComplete: async (enrollmentId: string, lessonId: string) => {
    const { data } = await api.patch(`/enrollment/${enrollmentId}/lesson/${lessonId}/complete`);
    return data;
  },

  updateActivity: async (enrollmentId: string, lessonId: string, time: number) => {
    const { data } = await api.patch(`/enrollment/${enrollmentId}/activity`, { lessonId, time });
    return data;
  },

  transferBatch: async (enrollmentId: string, targetBatchId: string) => {
    const { data } = await api.patch(`/enrollment/${enrollmentId}/transfer`, { targetBatchId });
    return data;
  },
};
