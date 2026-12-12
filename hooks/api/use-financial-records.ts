import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FinancialRecordService, FinancialRecordFormValues } from '@/services/financial-record-service';
import { useToast } from '@/hooks/use-toast';

export const useFinancialRecords = (params?: any) => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const records = useQuery({
    queryKey: ['financial-records', params],
    queryFn: () => FinancialRecordService.getAll(params),
  });

  const summary = useQuery({
    queryKey: ['financial-summary'],
    queryFn: FinancialRecordService.getSummary,
  });

  const createRecord = useMutation({
    mutationFn: (data: FinancialRecordFormValues) => FinancialRecordService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['financial-records'] });
      queryClient.invalidateQueries({ queryKey: ['financial-summary'] });
      queryClient.invalidateQueries({ queryKey: ['institutional-profitability'] });
      queryClient.invalidateQueries({ queryKey: ['global-ledger'] });
      toast({
        title: 'Transaction recorded',
        description: 'The transaction has been saved.',
      });
    },
    onError: (error: any) => {
      toast({
        title: 'Could not record transaction',
        description: error.response?.data?.message || 'Please check the details and try again.',
        variant: 'destructive',
      });
    },
  });

  const removeRecord = useMutation({
    mutationFn: (id: string) => FinancialRecordService.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['financial-records'] });
      queryClient.invalidateQueries({ queryKey: ['financial-summary'] });
      queryClient.invalidateQueries({ queryKey: ['institutional-profitability'] });
      queryClient.invalidateQueries({ queryKey: ['global-ledger'] });
      toast({
        title: 'Transaction removed',
        description: 'The transaction has been removed.',
      });
    },
  });

  return {
    records: records.data || [],
    isLoading: records.isLoading,
    summary: summary.data,
    createRecord,
    removeRecord,
  };
};
