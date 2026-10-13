import { useQuery } from '@tanstack/react-query';
import { AnalyticsService } from '@/services/analytics-service';
import { useAuthStore } from '@/store/use-auth-store';

export const useAnalytics = () => {
  const user = useAuthStore(state => state.user);
  const isAdmin = user?.role === 'admin';
  const statsQuery = useQuery({
    queryKey: ['admin-stats'],
    queryFn: AnalyticsService.getDashboardStats,
    enabled: isAdmin,
  });

  const revenueTrendsQuery = useQuery({
    queryKey: ['revenue-trends'],
    queryFn: AnalyticsService.getRevenueTrends,
    enabled: isAdmin,
  });

  const studentPulseQuery = useQuery({
    queryKey: ['student-pulse', user?.id],
    queryFn: AnalyticsService.getStudentPulse,
    enabled: user?.role === 'student',
  });

  return {
    stats: statsQuery.data,
    revenueTrends: revenueTrendsQuery.data || [],
    pulse: studentPulseQuery.data,
    isPulseError: studentPulseQuery.isError,
    isLoading: statsQuery.isLoading || revenueTrendsQuery.isLoading || studentPulseQuery.isLoading,
  };
};
