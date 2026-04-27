import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { AssignmentService } from '@/services/assignment-service';
import { useToast } from '@/hooks/use-toast';

export const useAssignmentSubmissions = (assignmentId?: string) => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const submissionsQuery = useQuery({
    queryKey: ['assignment-submissions', assignmentId],
    queryFn: () => AssignmentService.getSubmissions(assignmentId!),
    enabled: !!assignmentId,
  });

  const gradeSubmission = useMutation({
    mutationFn: ({ submissionId, data }: { submissionId: string; data: any }) => 
        AssignmentService.gradeSubmission(submissionId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assignment-submissions', assignmentId] });
      toast({
        title: "Evaluation Synchronized",
        description: "Student performance metrics have been updated in the institutional registry.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Evaluation Failed",
        description: error.response?.data?.message || "Failed to submit grading data.",
        variant: "destructive",
      });
    },
  });

  return {
    submissions: submissionsQuery.data || [],
    isLoading: submissionsQuery.isLoading,
    gradeSubmission,
  };
};
