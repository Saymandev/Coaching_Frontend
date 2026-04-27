import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api-client';

export const useActiveSessions = () => {
  const queryClient = useQueryClient();

  const activeSessionsQuery = useQuery({
    queryKey: ['active-sessions'],
    queryFn: async () => {
      const { data } = await api.get('/user/active-sessions');
      return data;
    },
    refetchInterval: 30000, // Sync every 30 seconds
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
