import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api-client';
import { useToast } from '@/hooks/use-toast';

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
  const { toast } = useToast();

  const deleteLogsMutation = useMutation({
    mutationFn: async (period: '7days' | '30days' | 'all') => {
      const { data } = await api.delete(`/audit-logs?period=${period}`);
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['audit-logs'] });
      toast({
        title: "Logs Purged",
        description: `Successfully deleted ${data.deletedCount} logs.`,
      });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Error",
        description: error?.response?.data?.message || 'Failed to delete audit logs',
      });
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
