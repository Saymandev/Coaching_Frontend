import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api-client';

export const useActiveSessions = (dateRange?: { startDate: Date; endDate: Date }) => {
  const queryClient = useQueryClient();

  const isHistorical = !!dateRange;

  const activeSessionsQuery = useQuery({
    queryKey: ['active-sessions', dateRange],
    queryFn: async () => {
      if (isHistorical) {
        const { data } = await api.get('/user/historical-active-sessions', {
          params: {
            startDate: dateRange.startDate.toISOString(),
            endDate: dateRange.endDate.toISOString(),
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
