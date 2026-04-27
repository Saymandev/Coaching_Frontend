import api from '@/lib/api-client';

export const NexusIntelligenceService = {
  // Get all academic stats in one pulse
  getAcademicPulse: async () => {
    // We combine multiple calls here or use specialized endpoints if available
    const [enrollments, profile, notifications, attendance] = await Promise.all([
      api.get('/enrollment/my'),
      api.get('/student/profile/me'),
      api.get('/notification/unread-count'),
      api.get('/attendance/summary/me'), // Assuming this endpoint handles current user
    ]);
    return {
      enrollments: enrollments.data,
      profile: profile.data,
      unreadNotifications: notifications.data.count,
      attendanceSummary: attendance.data
    };
  },

  // Get active batch schedules
  getWeeklySchedules: async () => {
     const { data } = await api.get('/batch/my-schedules'); // Special endpoint for student batches
     return data;
  },

  // Get earned merit certificates
  getAchievements: async () => {
     const { data } = await api.get('/result/certificates/my');
     return data;
  },

  // Verify and record self-checkin via QR
  recordSelfCheckin: async (qrPayload: string) => {
     const { data } = await api.post('/attendance/check-in', { qrPayload });
     return data;
  }
};
