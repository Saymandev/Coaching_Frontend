import api from '@/lib/api-client';
import { Exam, ExamFormData } from '@/types/exam';
import { PaginatedResponse } from '@/types/pagination';

export const ExamService = {
  getAll: async (params?: any) => {
    const { data } = await api.get<PaginatedResponse<Exam> & { ongoingExams?: any[] }>('/exam', { params });
    return data;
  },

  getById: async (id: string) => {
    const { data } = await api.get<Exam>(`/exam/${id}`, { params: { _fresh: Date.now() } });
    return data;
  },

  create: async (examData: ExamFormData) => {
    const { data } = await api.post<Exam>('/exam', examData);
    return data;
  },

  update: async (id: string, examData: Partial<ExamFormData>) => {
    const { data } = await api.patch<Exam>(`/exam/${id}`, examData);
    return data;
  },

  delete: async (id: string) => {
    const { data } = await api.delete(`/exam/${id}`);
    return data;
  },

  startExam: async (id: string, isPractice?: boolean) => {
    const params = isPractice ? { isPractice: true } : undefined;
    const { data } = await api.get<any>(`/exam/start/${id}`, { params });
    return data;
  },

  getAttempt: async (id: string) => {
    const { data } = await api.get<any>(`/exam/attempt/${id}`);
    return data;
  },

  getSubmissionReceipt: async (attemptId: string): Promise<unknown> => {
    const { data } = await api.get(`/result/attempt/${attemptId}/receipt`);
    return data;
  },

  submitExam: async (examId: string, attemptId: string, answers: any, isPracticeAttempt?: boolean) => {
    const { data } = await api.post<any>(`/exam/submit/${examId}/${attemptId}`, { answers, isPracticeAttempt });
    return data;
  },

  autosave: async (attemptId: string, payload: { answers: any, flaggedQuestions: string[] }) => {
    const { data } = await api.post(`/exam/attempt/${attemptId}/autosave`, payload);
    return data;
  },

  reportViolation: async (attemptId: string, payload?: { answers: any }) => {
    const { data } = await api.post<any>(`/exam/attempt/${attemptId}/violation`, payload || {});
    return data;
  },

  unblockStudentAttempt: async (examId: string, studentId: string) => {
    const { data } = await api.patch<any>(`/exam/${examId}/student/${studentId}/unblock`);
    return data;
  }
};
