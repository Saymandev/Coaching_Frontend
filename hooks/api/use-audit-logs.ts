import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api-client';
import { toast } from 'react-hot-toast';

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

  const queryClient = useQueryClient();

  const deleteLogsMutation = useMutation({
    mutationFn: async (period: '7days' | '30days' | 'all') => {
      const { data } = await api.delete(`/audit-logs?period=${period}`);
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['audit-logs'] });
      toast.success(`Successfully deleted ${data.deletedCount} logs.`);
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to delete audit logs');
    }
  });

  return {
    recentLogs: recentLogsQuery.data || [],
    isRecentLoading: recentLogsQuery.isLoading,
    allLogs: allLogsQuery.data || [],
    isAllLoading: allLogsQuery.isLoading,
    deleteLogs: deleteLogsMutation.mutate,
    isDeleting: deleteLogsMutation.isPending,
  };
};
