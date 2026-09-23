import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api-client';

export const useActiveSessions = (timeRange: 'live' | 'yesterday' | '3days' = 'live') => {
  const queryClient = useQueryClient();

  const isHistorical = timeRange !== 'live';

  const activeSessionsQuery = useQuery({
    queryKey: ['active-sessions', timeRange],
    queryFn: async () => {
      if (isHistorical) {
        let startDate: Date;
        let endDate: Date;

        if (timeRange === 'yesterday') {
          startDate = new Date();
          startDate.setDate(startDate.getDate() - 1);
          startDate.setHours(0, 0, 0, 0);
          endDate = new Date(startDate);
          endDate.setHours(23, 59, 59, 999);
        } else { // 3days
          startDate = new Date();
          startDate.setDate(startDate.getDate() - 3);
          endDate = new Date();
        }

        const { data } = await api.get('/user/historical-active-sessions', {
          params: {
            startDate: startDate.toISOString(),
            endDate: endDate.toISOString(),
          }
        });
        return data;
      } else {
        const { data } = await api.get('/user/active-sessions');
        return data;
      }
    },
    refetchInterval: isHistorical ? false : 30000, // Disable auto-refetch for historical data
  });

  const terminateSessionMutation = useMutation({
    mutationFn: async (userId: string) => {
      const { data } = await api.post(`/user/terminate-session/${userId}`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['active-sessions'] });
    }
  });

  return {
    sessions: activeSessionsQuery.data || [],
    isLoading: activeSessionsQuery.isLoading,
    terminateSession: terminateSessionMutation.mutate,
    isTerminating: terminateSessionMutation.isPending
  };
};
