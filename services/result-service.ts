import { sendResultSms } from './result-sms-action';
import api from '@/lib/api-client';
import { Result } from '@/types/result';
import { collectResultPages } from '@/lib/result-export';

export const ResultService = {
  publishAcademicOnly: async (examIds: string[]) => {
    const { data } = await api.post<{publishedExamIds: string[]; matchedCount: number; modifiedCount: number; smsSent: number}>('/result/publish-academic', { examIds });
    return data;
  },
  getResultsForExport: async (filters: Record<string, unknown>) =>
    collectResultPages<Result>(params => ResultService.getAllResults(params), filters),
  getExamResults: async (examId: string) => {
    const { data } = await api.get<Result[]>(`/result/exam/${examId}`);
    return data;
  },

  getAllResults: async (params?: any) => {
    const { data } = await api.get<any>('/result', { params });
    return data;
  },

  getByExamId: async (examId: string) => {
    return ResultService.getExamResults(examId);
  },

  getPendingGrading: async () => {
    const { data } = await api.get<Result[]>('/result/pending-grading');
    return data;
  },

  gradeResult: async (id: string, gradeData: any) => {
    const { data } = await api.patch(`/result/${id}/grade`, gradeData);
    return data;
  },

  getAnalytics: async (examId: string) => {
    const { data } = await api.get(`/result/exam/${examId}/analytics`);
    return data;
  },

  getMyResults: async () => {
    const { data } = await api.get('/result/my');
    return data;
  },

  getMyCertificates: async () => {
    const { data } = await api.get('/result/certificates/my');
    return data;
  },

  downloadCertificate: async (id: string) => {
    const response = await api.get(`/result/certificates/${id}/download`, { responseType: 'blob' });
    return response.data as Blob;
  },

  getById: async (id: string) => {
    const { data } = await api.get(`/result/${id}`);
    return data;
  },

  submitOfflineResult: async (payload: { examId: string, studentId: string, marksObtained: number }) => {
    const { data } = await api.post('/result/offline', payload);
    return data;
  },

  submitBulkOfflineResults: async (examId: string, results: { studentId: string, marksObtained: number }[]) => {
    const { data } = await api.post('/result/bulk-offline', { examId, results });
    return data;
  },

  publishResultsAndSendSms: async (examId: string, batchId?: string, additionalText?: string) => {
    return sendResultSms(`/result/exam/${examId}/publish-results`, { batchId, additionalText });
  },

  getCombinedResults: async (examIds: string[], batchIds?: string[]) => {
    const { data } = await api.post('/result/combined', { examIds, batchIds });
    return data;
  },

  publishCombinedResultsAndSendSms: async (examIds: string[], batchIds?: string[], additionalText?: string) => {
    return sendResultSms('/result/publish-combined', { examIds: [...examIds].sort(), batchIds: batchIds ? [...batchIds].sort() : undefined, additionalText });
  },

  deleteResult: async (id: string) => {
    const { data } = await api.delete(`/result/${id}`);
    return data;
  },

  bulkDeleteResults: async (ids: string[]) => {
    const { data } = await api.post('/result/bulk-delete', { ids });
    return data;
  },

  getStudentProgressReport: async (studentId: string) => {
    const { data } = await api.get(`/result/student/${studentId}/progress-report`);
    return data;
  },

  getAcademicLeaderboard: async (courseId: string, search?: string, page?: number, limit?: number, signal?: AbortSignal) => {
    const { data } = await api.get('/result/academic-leaderboard', { params: { courseId, search, page, limit }, signal, timeout: 45000 });
    return data;
  },

  getAdminAcademicLeaderboard: async (payload: {
    batchIds?: string[];
    examIds?: string[];
    from?: string;
    to?: string;
    limit?: number;
    page?: number;
    search?: string;
    minExams?: number;
    maxExams?: number;
    studentStatus?: 'active' | 'restricted' | 'all';
  }, signal?: AbortSignal) => {
    const { data } = await api.post('/result/admin-academic-leaderboard', payload, { signal, timeout: 60000 });
    return data;
  },

  sendIndividualSms: async (id: string) => {
    return sendResultSms(`/result/${id}/send-sms`);
  }
};
