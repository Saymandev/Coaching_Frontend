import { useQuery } from '@tanstack/react-query';
import { GuardianService } from '@/services/guardian-service';

export const useGuardianNexus = (studentId?: string) => {
  const wardsQuery = useQuery({
    queryKey: ['guardian', 'wards'],
    queryFn: GuardianService.getMyWards,
  });

  const summaryQuery = useQuery({
    queryKey: ['guardian', 'summary', studentId],
    queryFn: () => GuardianService.getSummary(studentId!),
    enabled: !!studentId,
  });

  return {
    wards: wardsQuery.data || [],
    isWardsLoading: wardsQuery.isLoading,
    summary: summaryQuery.data,
    isSummaryLoading: summaryQuery.isLoading,
    refetchWards: wardsQuery.refetch,
    refetchSummary: summaryQuery.refetch,
  };
};
