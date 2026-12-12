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
        title: "Assignment created",
        description: "The assignment has been created.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Could not create assignment",
        description: error.response?.data?.message || "Please check the details and try again.",
        variant: "destructive",
      });
    },
  });

  const deleteAssignment = useMutation({
    mutationFn: (id: string) => AssignmentService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assignments'] });
      toast({
        title: "Assignment deleted",
        description: "The assignment has been deleted.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Could not delete assignment",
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
        title: "Assignment submitted",
        description: "Your assignment has been submitted.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Could not submit assignment",
        description: error.response?.data?.message || "Please try again.",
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
