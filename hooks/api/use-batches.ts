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
        title: "Batch Created",
        description: "The batch has been created.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Could not create batch",
        description: error.response?.data?.message || "Please check the batch details.",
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
        title: "Batch Updated",
        description: "Batch details saved.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Update Failed",
        description: error.response?.data?.message || "Could not save batch details.",
        variant: "destructive",
      });
    },
  });

  const deleteBatch = useMutation({
    mutationFn: (id: string) => BatchService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['batches'] });
      toast({
        title: "Batch deleted",
        description: "The batch has been deleted.",
      });
    },
    onError: () => {
      toast({
        title: "Could not delete batch",
        description: "Please try again.",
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
