import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ResultService } from '@/services/result-service';
import { useToast } from '@/hooks/use-toast';

export const useResults = (params?: { 
  examId?: string; 
  courseId?: string; 
  batchId?: string; 
  search?: string;
  page?: number;
  limit?: number;
}) => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const resultsQuery = useQuery({
    queryKey: ['results', params],
    queryFn: () => {
      // Prioritize the global paginated endpoint for unified navigation
      return ResultService.getAllResults(params);
    },
    enabled: true,
  });

  const pendingGradingQuery = useQuery({
    queryKey: ['results', 'pending-grading'],
    queryFn: ResultService.getPendingGrading,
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

  return {
    results: resultsQuery.data?.data || [],
    pagination: resultsQuery.data ? {
      total: resultsQuery.data.total,
      page: resultsQuery.data.page,
      limit: resultsQuery.data.limit,
      totalPages: resultsQuery.data.totalPages
    } : null,
    isLoading: resultsQuery.isLoading || certificatesQuery.isLoading,
    certificates: certificatesQuery.data || [],
    pendingGrading: pendingGradingQuery.data || [],
    isPendingLoading: pendingGradingQuery.isLoading,
    gradeResult,
  };
};
