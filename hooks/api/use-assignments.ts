import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { AssignmentService } from '@/services/assignment-service';
import { Assignment, AssignmentFormData } from '@/types/assignment';
import { useToast } from '@/hooks/use-toast';

export const useAssignments = (params?: any) => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const assignmentsQuery = useQuery({
    queryKey: ['assignments', params],
    queryFn: () => AssignmentService.getAll(params),
  });

  const createAssignment = useMutation({
    mutationFn: (data: AssignmentFormData) => AssignmentService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assignments'] });
      toast({
        title: "Assignment Deployed",
        description: "Task parameters have been successfully broadcast to the cohort.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Deployment Interrupted",
        description: error.response?.data?.message || "Failed to initialize academic task.",
        variant: "destructive",
      });
    },
  });

  const deleteAssignment = useMutation({
    mutationFn: (id: string) => AssignmentService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assignments'] });
      toast({
        title: "Assignment Expunged",
        description: "Task has been removed from the institutional ledger.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Expulsion Failed",
        description: error.response?.data?.message || "Failed to remove assignment.",
        variant: "destructive",
      });
    },
  });

  const submitAssignment = useMutation({
    mutationFn: (data: any) => AssignmentService.submit(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assignments'] });
      toast({
        title: "Artifact Deployed",
        description: "Your academic submission has been successfully synchronized with the institutional archives.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Submission Interrupted",
        description: error.response?.data?.message || "Failed to finalize assignment submission.",
        variant: "destructive",
      });
    },
  });

  return {
    assignments: assignmentsQuery.data?.data || [],
    pagination: assignmentsQuery.data ? {
      total: assignmentsQuery.data.total,
      page: assignmentsQuery.data.page,
      limit: assignmentsQuery.data.limit,
      totalPages: assignmentsQuery.data.totalPages
    } : null,
    isLoading: assignmentsQuery.isLoading,
    createAssignment,
    deleteAssignment,
    submitAssignment,
  };
};
