import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { BatchService } from '@/services/batch-service';
import { BatchFormData } from '@/types/batch';
import { useToast } from '@/hooks/use-toast';

export const useBatches = (params?: any) => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const batchesQuery = useQuery({
    queryKey: ['batches', params],
    queryFn: () => BatchService.getAll(params),
  });

  const createBatch = useMutation({
    mutationFn: (data: BatchFormData) => BatchService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['batches'] });
      toast({
        title: "Cohort Synthesized",
        description: "Batch structural framework added successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Synthesis Failed",
        description: error.response?.data?.message || "Failed to create cohort framework.",
        variant: "destructive",
      });
    },
  });

  const updateBatch = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<BatchFormData> }) =>
      BatchService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['batches'] });
      toast({
        title: "Cohort Recalibrated",
        description: "Batch metadata successfully updated.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Recalibration Failed",
        description: error.response?.data?.message || "Failed to update cohort data.",
        variant: "destructive",
      });
    },
  });

  const deleteBatch = useMutation({
    mutationFn: (id: string) => BatchService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['batches'] });
      toast({
        title: "Cohort Expunged",
        description: "Batch permanently removed from index.",
      });
    },
    onError: () => {
      toast({
        title: "Expulsion Failed",
        description: "Failed to remove cohort.",
        variant: "destructive",
      });
    },
  });

  return {
    batches: batchesQuery.data || [],
    isLoading: batchesQuery.isLoading,
    createBatch,
    updateBatch,
    deleteBatch,
  };
};
