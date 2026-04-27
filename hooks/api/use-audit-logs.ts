import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api-client';

export const useAuditLogs = (limit: number = 50) => {
  const recentLogsQuery = useQuery({
    queryKey: ['audit-logs', 'recent', limit],
    queryFn: async () => {
      const { data } = await api.get(`/audit-logs/recent?limit=${limit}`);
      return data;
    },
    refetchInterval: 10000, // Refresh every 10s for live monitoring
  });

  const allLogsQuery = useQuery({
    queryKey: ['audit-logs', 'all'],
    queryFn: async () => {
      const { data } = await api.get('/audit-logs');
      return data;
    },
  });

  return {
    recentLogs: recentLogsQuery.data || [],
    isRecentLoading: recentLogsQuery.isLoading,
    allLogs: allLogsQuery.data || [],
    isAllLoading: allLogsQuery.isLoading,
  };
};
