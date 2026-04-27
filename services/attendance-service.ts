import api from '@/lib/api-client';

export interface AttendanceSummary {
  percentage: number;
  total: number;
  present: number;
}

export const AttendanceService = {
  getSummary: async () => {
    const { data } = await api.get<AttendanceSummary>('/attendance/summary/my');
    return data;
  },

  getHistory: async (studentId: string) => {
    const { data } = await api.get(`/attendance/student/${studentId}`);
    return data;
  }
};
