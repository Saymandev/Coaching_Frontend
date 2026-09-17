import api from '@/lib/api-client';
import { Course, CourseFormData } from '@/types/course';
import { PaginatedResponse } from '@/types/pagination';

export const CourseService = {
  getAll: async (params?: any) => {
    const { data } = await api.get<PaginatedResponse<Course>>('/course', { params });
    return data;
  },

  getById: async (id: string) => {
    const { data } = await api.get<Course>(`/course/${id}`);
    return data;
  },

  create: async (courseData: CourseFormData) => {
    const { data } = await api.post<Course>('/course', courseData);
    return data;
  },

  update: async (id: string, courseData: Partial<CourseFormData>) => {
    const { data } = await api.patch<Course>(`/course/${id}`, courseData);
    return data;
  },

  delete: async (id: string) => {
    const { data } = await api.delete(`/course/${id}`);
    return data;
  },

  getCurriculum: async (id: string) => {
    const { data } = await api.get<any[]>(`/content/curriculum/${id}`);
    return data;
  },

  updateCurriculum: async (id: string, modules: any[]) => {
    const { data } = await api.patch<Course>(`/course/${id}/curriculum`, { modules });
    return data;
  },
};
