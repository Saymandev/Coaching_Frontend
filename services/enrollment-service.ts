import api from '@/lib/api-client';
import { Enrollment, EnrollmentFormData } from '@/types/enrollment';

export const EnrollmentService = {
  getAll: async (params?: any) => {
    const { data } = await api.get<Enrollment[]>('/enrollment', { params });
    return data;
  },

  create: async (enrollmentData: Partial<EnrollmentFormData>) => {
    const { data } = await api.post<Enrollment>('/enrollment', enrollmentData);
    return data;
  },

  update: async (id: string, enrollmentData: Partial<EnrollmentFormData>) => {
    const { data } = await api.patch<Enrollment>(`/enrollment/${id}`, enrollmentData);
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
};
