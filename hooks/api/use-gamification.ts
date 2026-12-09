import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { GamificationService } from '@/services/gamification-service';
import { useToast } from '@/hooks/use-toast';

export const useGamification = (params?: any) => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const leaderboardQuery = useQuery({
    queryKey: ['leaderboard', params],
    queryFn: () => GamificationService.getLeaderboard(params),
    staleTime: 0,
    refetchOnWindowFocus: 'always',
    refetchOnMount: 'always',
    refetchInterval: 60000,
  });

  const badgesQuery = useQuery({
    queryKey: ['badges'],
    queryFn: GamificationService.getBadges,
  });

  const mySyndicate = useQuery({
    queryKey: ['my-syndicate'],
    queryFn: GamificationService.getMySyndicate,
    staleTime: 0,
    refetchOnWindowFocus: 'always',
    refetchOnMount: 'always',
    refetchInterval: 60000,
  });

  const awardBadge = useMutation({
    mutationFn: ({ studentId, badgeId }: { studentId: string; badgeId: string }) =>
      GamificationService.awardBadge(studentId, badgeId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leaderboard'] });
      toast({
        title: "Badge Created",
        description: "The official award has been transmitted to the STUDENT's profile.",
      });
    },
  });

  return {
    leaderboard: leaderboardQuery.data?.data || [],
    pagination: {
      total: leaderboardQuery.data?.total || 0,
      page: leaderboardQuery.data?.page || 1,
      limit: leaderboardQuery.data?.limit || 50,
      totalPages: leaderboardQuery.data?.totalPages || 1,
    },
    badges: badgesQuery.data || [],
    syndicate: mySyndicate.data,
    isLoading: leaderboardQuery.isLoading || badgesQuery.isLoading || mySyndicate.isLoading,
    awardBadge,
    refetchSyndicate: mySyndicate.refetch,
    leaderboardQuery
  };
};
