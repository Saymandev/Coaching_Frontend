import { useQuery } from '@tanstack/react-query';
import { AttendanceService } from '@/services/attendance-service';

export const useAttendance = () => {
  const summaryQuery = useQuery({
    queryKey: ['attendance-summary'],
    queryFn: AttendanceService.getSummary,
  });

  return {
    summary: summaryQuery.data,
    isError: summaryQuery.isError,
    isLoading: summaryQuery.isLoading,
    refetch: summaryQuery.refetch,
  };
};
