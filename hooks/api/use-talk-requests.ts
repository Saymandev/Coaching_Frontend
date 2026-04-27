import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api-client';
import { useToast } from '@/hooks/use-toast';

export const useTalkRequests = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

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
    onSuccess: (_, { action }) => {
      queryClient.invalidateQueries({ queryKey: ['talk-requests-incoming'] });
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
      
      toast({
        title: action === 'accepted' ? "Handshake Established" : "Signal Decommissioned",
        description: action === 'accepted' ? "Uplink confirmed. The channel is now operational." : "Transmission terminated successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Protocol Failure",
        description: error.response?.data?.message || "Communication modulation interrupted.",
      });
    }
  });

  return {
    incoming: incomingQuery.data || [],
    sent: sentQuery.data || [],
    isLoading: incomingQuery.isLoading || sentQuery.isLoading,
    handleHandshake: handleMutation.mutate,
    isHandling: handleMutation.isPending,
  };
};
