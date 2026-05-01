import api from '@/lib/api-client';

export interface Badge {
  _id: string;
  name: string;
  description: string;
  icon: string;
}

export interface LeaderboardEntry {
  student: {
    _id: string;
    user: { fullName: string };
  };
  totalXP: number;
  rank: number;
}

export const GamificationService = {
  getLeaderboard: async (params?: any) => {
    const { data } = await api.get('/gamification/leaderboard', { params });
    return data;
  },

  getBadges: async () => {
    const { data } = await api.get<Badge[]>('/gamification/badges');
    return data;
  },

  awardBadge: async (studentId: string, badgeId: string) => {
    const { data } = await api.post('/gamification/award-badge', { studentId, badgeId });
    return data;
  },

  getMySyndicate: async () => {
    const { data } = await api.get('/gamification/my-syndicate');
    return data;
  }
};
