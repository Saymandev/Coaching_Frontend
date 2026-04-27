import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api-client';

export const useTalkRequests = () => {
  const queryClient = useQueryClient();

  // 1. Fetch Incoming Handshakes
  const incomingQuery = useQuery({
    queryKey: ['talk-requests-incoming'],
    queryFn: async () => {
      const { data } = await api.get('/chat/talk-requests/incoming');
      return data;
    },
  });

  // 2. Fetch My Handshake Deployments (Sent)
  const sentQuery = useQuery({
    queryKey: ['talk-requests-sent'],
    queryFn: async () => {
      const { data } = await api.get('/chat/talk-requests/my');
      return data;
    },
  });

  // 3. Handle Handshake Modulation (Accept/Reject)
  const handleMutation = useMutation({
    mutationFn: async ({ id, action }: { id: string; action: 'accepted' | 'rejected' }) => {
      const { data } = await api.patch(`/chat/talk-requests/${id}`, { action });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['talk-requests-incoming'] });
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
    },
  });

  return {
    incoming: incomingQuery.data || [],
    sent: sentQuery.data || [],
    isLoading: incomingQuery.isLoading || sentQuery.isLoading,
    handleHandshake: handleMutation.mutate,
    isHandling: handleMutation.isPending,
  };
};
