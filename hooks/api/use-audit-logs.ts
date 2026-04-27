import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api-client';

export const useAuditLogs = (filters: { 
  userId?: string; 
  action?: string; 
  resource?: string; 
  startDate?: string; 
  endDate?: string; 
  page?: number; 
  limit?: number; 
} = {}) => {
  const queryParams = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value) queryParams.append(key, value.toString());
  });

  const recentLogsQuery = useQuery({
    queryKey: ['audit-logs', 'recent', filters.limit || 5],
    queryFn: async () => {
      const { data } = await api.get(`/audit-logs/recent?limit=${filters.limit || 5}`);
      return data;
    },
    refetchInterval: 10000,
  });

  const allLogsQuery = useQuery({
    queryKey: ['audit-logs', 'all', filters],
    queryFn: async () => {
      const { data } = await api.get(`/audit-logs?${queryParams.toString()}`);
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
