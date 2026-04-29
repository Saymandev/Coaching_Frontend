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

  const resultsQuery = useQuery({
    queryKey: ['guardian', 'results', studentId],
    queryFn: () => GuardianService.getWardResults(studentId!),
    enabled: !!studentId,
  });

  const attendanceQuery = useQuery({
    queryKey: ['guardian', 'attendance', studentId],
    queryFn: () => GuardianService.getWardAttendance(studentId!),
    enabled: !!studentId,
  });

  const paymentsQuery = useQuery({
    queryKey: ['guardian', 'payments', studentId],
    queryFn: () => GuardianService.getWardPayments(studentId!),
    enabled: !!studentId,
  });

  return {
    wards: wardsQuery.data || [],
    isWardsLoading: wardsQuery.isLoading,
    summary: summaryQuery.data,
    isSummaryLoading: summaryQuery.isLoading,
    wardResults: resultsQuery.data || [],
    isResultsLoading: resultsQuery.isLoading,
    wardAttendance: attendanceQuery.data,
    isAttendanceLoading: attendanceQuery.isLoading,
    wardPayments: paymentsQuery.data || [],
    isPaymentsLoading: paymentsQuery.isLoading,
    refetchWards: wardsQuery.refetch,
    refetchSummary: summaryQuery.refetch,
  };
};
