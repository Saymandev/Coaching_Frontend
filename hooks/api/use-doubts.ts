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
        title: "Reply posted",
        description: "Your reply has been added.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Could not post reply",
        description: error.response?.data?.message || "Failed to submit response.",
        variant: "destructive",
      });
    },
  });

  const upvoteDoubt = useMutation({
    mutationFn: (id: string) => DoubtService.upvote(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['doubts'] });
      toast({ title: "Reaction saved" });
    },
  });

  const upvoteReply = useMutation({
    mutationFn: ({ doubtId, replyId }: { doubtId: string; replyId: string }) => 
      DoubtService.upvoteReply(doubtId, replyId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['doubts'] });
      queryClient.invalidateQueries({ queryKey: ['doubt', variables.doubtId] });
      toast({ title: "Reply reaction saved" });
    },
  });

  const resolveDoubt = useMutation({
    mutationFn: ({ doubtId, replyId }: { doubtId: string; replyId: string }) =>
      DoubtService.markAsSolution(doubtId, replyId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['doubts'] });
      toast({
         title: "Question resolved",
         description: "The question has been marked as resolved.",
      });
    },
  });

  const createDoubt = useMutation({
    mutationFn: (data: any) => DoubtService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['doubts'] });
      toast({
        title: "Question submitted",
        description: "Your question has been sent to the teachers.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Could not submit question",
        description: error.response?.data?.message || "Please try again.",
        variant: "destructive",
      });
    },
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      DoubtService.updateStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['doubts'] });
      toast({ title: "Status Updated" });
    },
  });

  const attachBounty = useMutation({
    mutationFn: ({ id, bountyXP }: { id: string; bountyXP: number }) =>
      DoubtService.attachBounty(id, bountyXP),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['doubts'] });
      toast({ title: "XP reward added", description: "The XP reward has been added to the question." });
    },
  });

  const deleteDoubt = useMutation({
    mutationFn: (id: string) => DoubtService.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['doubts'] });
      toast({ title: "Question removed", description: "The question has been removed." });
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
