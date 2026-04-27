import api from '@/lib/api-client';
import { DashboardStats, RevenueTrend, StudentPulse } from '@/types/analytics';

export const AnalyticsService = {
  getDashboardStats: async () => {
    const { data } = await api.get<DashboardStats>('/analytics/admin/dashboard');
    return data;
  },

  getRevenueTrends: async () => {
    const { data } = await api.get<RevenueTrend[]>('/analytics/revenue/trends');
    return data;
  },

  getStudentPulse: async () => {
    const { data } = await api.get<StudentPulse>('/analytics/student/pulse');
    return data;
  },

  getAtRiskStudents: async () => {
    const { data } = await api.get<any[]>('/analytics/dropout-risk/students');
    return data;
  },

  getStudentReport: async (studentId: string) => {
    const { data } = await api.get<any>(`/analytics/student-report/${studentId}`);
    return data;
  },

  getInstitutionProfitability: async () => {
    const { data } = await api.get<any>('/analytics/institutional/profitability');
    return data;
  },

  getGlobalLedger: async () => {
    const { data } = await api.get<any[]>('/analytics/institutional/ledger');
    return data;
  }
};
