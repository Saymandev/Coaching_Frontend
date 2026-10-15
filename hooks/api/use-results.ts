import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ResultService } from '@/services/result-service';
import { useToast } from '@/hooks/use-toast';
import { useAuthStore } from '@/store/use-auth-store';

export const useResults = (params?: { 
  examId?: string; 
  courseId?: string; 
  batchId?: string; 
  source?: 'online' | 'omr';
  search?: string;
  page?: number;
  limit?: number;
}) => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const user = useAuthStore(state => state.user);

  const resultsQuery = useQuery({
    queryKey: ['results', params, user?.id],
    queryFn: () => {
      // Prioritize the global paginated endpoint for unified navigation
      return ResultService.getAllResults(params);
    },
    enabled: true,
  });

  const pendingGradingQuery = useQuery({
    queryKey: ['results', 'pending-grading'],
    queryFn: ResultService.getPendingGrading,
    enabled: user?.role === 'admin' || user?.role === 'teacher',
  });

  const gradeResult = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => ResultService.gradeResult(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['results'] });
      toast({
        title: "Grading Synchronized",
        description: "Student performance metrics have been successfully recalibrated.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Grading Failed",
        description: error.response?.data?.message || "Failed to update performance data.",
        variant: "destructive",
      });
    },
  });

  const certificatesQuery = useQuery({
    queryKey: ['certificates'],
    queryFn: ResultService.getMyCertificates,
  });

  const deleteResult = useMutation({
    mutationFn: ResultService.deleteResult,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['results'] });
      toast({
        title: "Record Deleted",
        description: "Student result has been permanently removed.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Deletion Failed",
        description: error.response?.data?.message || "Failed to remove result.",
        variant: "destructive",
      });
    },
  });

  const bulkDeleteResults = useMutation({
    mutationFn: ResultService.bulkDeleteResults,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['results'] });
      toast({
        title: "Bulk Deletion Complete",
        description: `Successfully removed ${data?.deletedCount || 0} result records.`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Deletion Failed",
        description: error.response?.data?.message || "Failed to bulk delete results.",
        variant: "destructive",
      });
    },
  });

  const sendIndividualSms = useMutation({
    mutationFn: ResultService.sendIndividualSms,
    onSuccess: () => {
      toast({
        title: "SMS Dispatched",
        description: "The result SMS has been queued for delivery.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Dispatch Failed",
        description: error.response?.data?.message || "Failed to send SMS.",
        variant: "destructive",
      });
    },
  });

  return {
    results: resultsQuery.data?.data || [],
    pagination: resultsQuery.data ? {
      total: resultsQuery.data.total,
      page: resultsQuery.data.page,
      limit: resultsQuery.data.limit,
      totalPages: resultsQuery.data.totalPages
    } : null,
    isLoading: resultsQuery.isLoading || certificatesQuery.isLoading,
    isError: resultsQuery.isError,
    refetch: resultsQuery.refetch,
    certificates: certificatesQuery.data || [],
    pendingGrading: pendingGradingQuery.data || [],
    isPendingLoading: pendingGradingQuery.isLoading,
    gradeResult,
    deleteResult,
    bulkDeleteResults,
    sendIndividualSms,
  };
};

export const useCombinedResults = (examIds: string[], batchIds?: string[]) => {
  const combinedResultsQuery = useQuery({
    queryKey: ['results', 'combined', examIds, batchIds],
    queryFn: () => ResultService.getCombinedResults(examIds, batchIds),
    enabled: examIds.length > 0,
  });

  return {
    combinedResults: combinedResultsQuery.data || [],
    isError: combinedResultsQuery.isError,
    isLoading: combinedResultsQuery.isLoading,
    refetch: combinedResultsQuery.refetch,
  };
};
