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
        title: "Link Synthesized",
        description: "Student successfully assigned to cohort.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Link Failed",
        description: error.response?.data?.message || "Failed to establish student cohort bond.",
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
        title: "Link Recalibrated",
        description: "Enrollment metadata successfully updated.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Recalibration Failed",
        description: error.response?.data?.message || "Failed to patch enrollment data.",
        variant: "destructive",
      });
    },
  });

  const deleteEnrollment = useMutation({
    mutationFn: (id: string) => EnrollmentService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['enrollments'] });
      toast({
        title: "Link Expunged",
        description: "Student enrollment permanently unbound.",
      });
    },
    onError: () => {
      toast({
        title: "Expulsion Failed",
        description: "Sever protocol on student bond failed.",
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
