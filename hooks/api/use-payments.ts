import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { PaymentService } from '@/services/payment-service';
import { PaymentFormData } from '@/types/payment';
import { useToast } from '@/hooks/use-toast';

export const usePayments = (params?: any) => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const paymentsQuery = useQuery({
    queryKey: ['payments', params],
    queryFn: () => PaymentService.getAll(params),
  });

  const recordPayment = useMutation({
    mutationFn: (data: PaymentFormData) => PaymentService.record(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payments'] });
      queryClient.invalidateQueries({ queryKey: ['payment-stats'] });
      toast({
        title: "Liquidity Captured",
        description: "Payment has been successfully logged into the ledger.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Capture Failed",
        description: error.response?.data?.message || "Failed to record transaction.",
        variant: "destructive",
      });
    },
  });

  const updatePaymentStatus = useMutation({
    mutationFn: ({ id, status, reason }: { id: string; status: string; reason?: string }) =>
      PaymentService.updateStatus(id, status, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payments'] });
      queryClient.invalidateQueries({ queryKey: ['payment-stats'] });
      toast({
        title: "Status Recalibrated",
        description: "Transaction status updated in the database.",
      });
    },
  });

  return {
    payments: paymentsQuery.data?.data || [],
    pagination: paymentsQuery.data ? {
      total: paymentsQuery.data.total,
      page: paymentsQuery.data.page,
      limit: paymentsQuery.data.limit,
      totalPages: paymentsQuery.data.totalPages
    } : null,
    isLoading: paymentsQuery.isLoading,
    recordPayment,
    updatePaymentStatus,
  };
};

export const usePaymentStats = () => {
  return useQuery({
    queryKey: ['payment-stats'],
    queryFn: PaymentService.getStats,
  });
};

export const usePaymentTrends = () => {
  return useQuery({
    queryKey: ['payment-trends'],
    queryFn: PaymentService.getTrends,
  });
};

export const useDefaulters = () => {
  return useQuery({
    queryKey: ['payment-defaulters'],
    queryFn: PaymentService.getDefaulters,
  });
};

export const usePayment = (id: string) => {
  return useQuery({
    queryKey: ['payment', id],
    queryFn: () => PaymentService.getById(id),
    enabled: !!id,
  });
};
