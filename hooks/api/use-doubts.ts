import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { DoubtService } from '@/services/doubt-service';
import { useToast } from '@/hooks/use-toast';

export const useDoubts = (params?: any) => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const doubtsQuery = useQuery({
    queryKey: ['doubts', params],
    queryFn: () => DoubtService.getAll(params),
  });

  const replyDoubt = useMutation({
    mutationFn: ({ id, content, attachmentUrl }: { id: string; content: string; attachmentUrl?: string }) =>
      DoubtService.addReply(id, content, attachmentUrl),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['doubts'] });
      queryClient.invalidateQueries({ queryKey: ['doubt', variables.id] });
      toast({
        title: "Query Synchronized",
        description: "Response has been appended to the academic thread.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Synchronization Interrupted",
        description: error.response?.data?.message || "Failed to submit response.",
        variant: "destructive",
      });
    },
  });

  const upvoteDoubt = useMutation({
    mutationFn: (id: string) => DoubtService.upvote(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['doubts'] });
      toast({ title: "Endorsement Logged" });
    },
  });

  const upvoteReply = useMutation({
    mutationFn: ({ doubtId, replyId }: { doubtId: string; replyId: string }) => 
      DoubtService.upvoteReply(doubtId, replyId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['doubts'] });
      queryClient.invalidateQueries({ queryKey: ['doubt', variables.doubtId] });
      toast({ title: "Response Endorsed" });
    },
  });

  const resolveDoubt = useMutation({
    mutationFn: ({ doubtId, replyId }: { doubtId: string; replyId: string }) =>
      DoubtService.markAsSolution(doubtId, replyId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['doubts'] });
      toast({
         title: "Protocol Resolved",
         description: "Academic query has been successfully closed with solution.",
      });
    },
  });

  const createDoubt = useMutation({
    mutationFn: (data: any) => DoubtService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['doubts'] });
      toast({
        title: "Query Dispatched",
        description: "Your academic signal has been broadcasted to the support matrix.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Dispatch Failure",
        description: error.response?.data?.message || "Failed to initialize query signal.",
        variant: "destructive",
      });
    },
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      DoubtService.updateStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['doubts'] });
      toast({ title: "Status Recalibrated" });
    },
  });

  const attachBounty = useMutation({
    mutationFn: ({ id, bountyXP }: { id: string; bountyXP: number }) =>
      DoubtService.attachBounty(id, bountyXP),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['doubts'] });
      toast({ title: "Bounty Deployed", description: "XP incentive has been attached to this query." });
    },
  });

  const deleteDoubt = useMutation({
    mutationFn: (id: string) => DoubtService.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['doubts'] });
      toast({ title: "Signal Purged", description: "Doubt has been removed from the roster." });
    },
  });

  const responseData = doubtsQuery.data;

  return {
    doubts: responseData?.data || [],
    total: responseData?.total || 0,
    page: responseData?.page || 1,
    limit: responseData?.limit || 20,
    isLoading: doubtsQuery.isLoading,
    createDoubt,
    replyDoubt,
    resolveDoubt,
    updateStatus,
    upvoteDoubt,
    upvoteReply,
    attachBounty,
    deleteDoubt,
  };
};
