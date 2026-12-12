import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { EnrollmentService } from '@/services/enrollment-service';
import { EnrollmentFormData } from '@/types/enrollment';
import { useToast } from '@/hooks/use-toast';

export const useEnrollments = (params?: any) => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const enrollmentsQuery = useQuery({
    queryKey: ['enrollments', params],
    queryFn: () => EnrollmentService.getAll(params),
  });

  const createEnrollment = useMutation({
    mutationFn: (data: EnrollmentFormData) => EnrollmentService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['enrollments'] });
      toast({
        title: "Enrollment Created",
        description: "The student has been enrolled in the batch.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Could not enroll student",
        description: error.response?.data?.message || "Please check the enrollment details.",
        variant: "destructive",
      });
    },
  });

  const updateEnrollment = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<EnrollmentFormData> }) =>
      EnrollmentService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['enrollments'] });
      toast({
        title: "Enrollment updated",
        description: "Enrollment details saved.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Update Failed",
        description: error.response?.data?.message || "Could not save enrollment details.",
        variant: "destructive",
      });
    },
  });

  const deleteEnrollment = useMutation({
    mutationFn: (id: string) => EnrollmentService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['enrollments'] });
      toast({
        title: "Enrollment removed",
        description: "The enrollment has been removed.",
      });
    },
    onError: () => {
      toast({
        title: "Could not remove enrollment",
        description: "Please try again.",
        variant: "destructive",
      });
    },
  });

  const transferBatch = useMutation({
    mutationFn: ({ id, targetBatchId }: { id: string; targetBatchId: string }) => 
      EnrollmentService.transferBatch(id, targetBatchId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['enrollments'] });
      toast({
        title: "Transfer Complete",
        description: "Student successfully transferred to new batch.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Transfer Failed",
        description: error.response?.data?.message || "Failed to transfer student.",
        variant: "destructive",
      });
    },
  });

  return {
    enrollments: enrollmentsQuery.data?.data || [],
    pagination: enrollmentsQuery.data ? {
      total: enrollmentsQuery.data.total,
      page: enrollmentsQuery.data.page,
      limit: enrollmentsQuery.data.limit,
      totalPages: enrollmentsQuery.data.totalPages
    } : null,
    isLoading: enrollmentsQuery.isLoading,
    createEnrollment,
    updateEnrollment,
    deleteEnrollment,
    transferBatch,
  };
};
