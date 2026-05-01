import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api-client';
import { useToast } from '@/hooks/use-toast';

export const useSettings = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const settingsQuery = useQuery({
    queryKey: ['settings'],
    queryFn: async () => {
      const { data } = await api.get('/settings');
      return data;
    },
  });

  const updateBulkSettings = useMutation({
    mutationFn: async (settings: Record<string, any>) => {
      const { data } = await api.post('/settings/update-bulk', settings);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings'] });
      toast({
        title: "Matrix Recalibrated",
        description: "Institutional settings successfully synchronized.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Recalibration Failed",
        description: error.response?.data?.message || "Failed to update settings.",
        variant: "destructive",
      });
    },
  });

  const publicContactQuery = useQuery({
    queryKey: ['public-contact'],
    queryFn: async () => {
      const { data } = await api.get('/settings/public-contact');
      return data;
    },
  });

  const publicPaymentNumbersQuery = useQuery({
    queryKey: ['public-payment-numbers'],
    queryFn: async () => {
      const { data } = await api.get('/settings/public-payment-numbers');
      return data;
    },
  });

  return {
    settings: settingsQuery.data || [],
    isLoading: settingsQuery.isLoading,
    updateBulkSettings,
    publicContact: publicContactQuery.data,
    isPublicLoading: publicContactQuery.isLoading,
    paymentNumbers: publicPaymentNumbersQuery.data,
    isPaymentNumbersLoading: publicPaymentNumbersQuery.isLoading,
  };
};
