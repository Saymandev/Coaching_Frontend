import { useQuery } from '@tanstack/react-query';
import { AnalyticsService } from '@/services/analytics-service';

export const useAnalytics = () => {
  const statsQuery = useQuery({
    queryKey: ['admin-stats'],
    queryFn: AnalyticsService.getDashboardStats,
  });

  const revenueTrendsQuery = useQuery({
    queryKey: ['revenue-trends'],
    queryFn: AnalyticsService.getRevenueTrends,
  });

  const studentPulseQuery = useQuery({
    queryKey: ['student-pulse'],
    queryFn: AnalyticsService.getStudentPulse,
  });

  return {
    stats: statsQuery.data,
    revenueTrends: revenueTrendsQuery.data || [],
    pulse: studentPulseQuery.data,
    isLoading: statsQuery.isLoading || revenueTrendsQuery.isLoading || studentPulseQuery.isLoading,
  };
};
