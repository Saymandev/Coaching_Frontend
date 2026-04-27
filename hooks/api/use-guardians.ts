import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { GuardianService } from '@/services/guardian-service';
import { GuardianFormData } from '@/types/guardian';
import { useToast } from '@/hooks/use-toast';

export const useGuardians = (params?: any) => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const guardiansQuery = useQuery({
    queryKey: ['guardians', params],
    queryFn: () => GuardianService.getAll(params),
  });

  const createGuardian = useMutation({
    mutationFn: (data: GuardianFormData) => GuardianService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['guardians'] });
      toast({
        title: "Guardian Snythesized",
        description: "Guardian identity registered into the nexus.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Synthesis Terminated",
        description: error.response?.data?.message || "Failed to add Guardian identity.",
        variant: "destructive",
      });
    },
  });

  const updateGuardian = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<GuardianFormData> }) =>
      GuardianService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['guardians'] });
      toast({
        title: "Guardian Recalibrated",
        description: "Guardian metadata successfully updated.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Recalibration Failed",
        description: error.response?.data?.message || "Failed to update internal record.",
        variant: "destructive",
      });
    },
  });

  const deleteGuardian = useMutation({
    mutationFn: (id: string) => GuardianService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['guardians'] });
      toast({
        title: "Record Expunged",
        description: "Guardian identity permanently deleted.",
      });
    },
    onError: () => {
      toast({
        title: "Expulsion Failed",
        description: "Failed to remove guardian identity.",
        variant: "destructive",
      });
    },
  });

  return {
    guardians: guardiansQuery.data?.data || [],
    pagination: guardiansQuery.data ? {
      total: guardiansQuery.data.total,
      page: guardiansQuery.data.page,
      limit: guardiansQuery.data.limit,
      totalPages: guardiansQuery.data.totalPages
    } : null,
    isLoading: guardiansQuery.isLoading,
    createGuardian,
    updateGuardian,
    deleteGuardian,
  };
};
