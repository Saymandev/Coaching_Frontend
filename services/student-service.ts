import api from '@/lib/api-client';
import { Student, StudentFormValues } from '@/types/student';
import { PaginatedResponse } from '@/types/pagination';

export const StudentService = {
  getAll: async (params?: any) => {
    const { data } = await api.get<PaginatedResponse<Student>>('/student', { params });
    return data;
  },

  getById: async (id: string) => {
    const { data } = await api.get(`/student/profile/${id}`);
    return data;
  },

  getMe: async () => {
    const { data } = await api.get('/student/profile/me');
    return data;
  },

  create: async (studentData: StudentFormValues) => {
    const { data } = await api.post('/student/profile', studentData);
    return data;
  },

  bulkCreate: async (students: any[]) => {
    const { data } = await api.post('/student/bulk-upload', students);
    return data;
  },

  bulkUploadAndEnroll: async (students: any[], batchId: string) => {
    const { data } = await api.post('/student/bulk-upload-enroll', { students, batchId });
    return data;
  },

  update: async (id: string, studentData: Partial<StudentFormValues>) => {
    const { data } = await api.patch(`/student/profile/${id}`, studentData);
    return data;
  },

  delete: async (id: string) => {
    const { data } = await api.delete(`/student/${id}`);
    return data;
  },

  resolvePeerRestriction: async (id: string) => {
    const { data } = await api.patch(`/student/${id}/resolve-peer-restriction`);
    return data;
  },
};
