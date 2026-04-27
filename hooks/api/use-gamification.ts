import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { GamificationService } from '@/services/gamification-service';
import { useToast } from '@/hooks/use-toast';

export const useGamification = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const leaderboardQuery = useQuery({
    queryKey: ['leaderboard'],
    queryFn: GamificationService.getLeaderboard,
  });

  const badgesQuery = useQuery({
    queryKey: ['badges'],
    queryFn: GamificationService.getBadges,
  });

  const mySyndicate = useQuery({
    queryKey: ['my-syndicate'],
    queryFn: GamificationService.getMySyndicate,
  });

  const awardBadge = useMutation({
    mutationFn: ({ studentId, badgeId }: { studentId: string; badgeId: string }) =>
      GamificationService.awardBadge(studentId, badgeId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leaderboard'] });
      toast({
        title: "Badge Synthesized",
        description: "The official award has been transmitted to the personnel's profile.",
      });
    },
  });

  return {
    leaderboard: leaderboardQuery.data || [],
    badges: badgesQuery.data || [],
    syndicate: mySyndicate.data,
    isLoading: leaderboardQuery.isLoading || badgesQuery.isLoading || mySyndicate.isLoading,
    awardBadge,
    refetchSyndicate: mySyndicate.refetch,
  };
};
