'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ResultService } from '@/services/result-service'; // We need to ensure this exists
import { NexusIntelligenceService } from '@/services/nexus-intelligence-service';
import { useToast } from '@/hooks/use-toast';

export const useNexusIntelligence = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const academicPulse = useQuery({
    queryKey: ['nexus-pulse'],
    queryFn: NexusIntelligenceService.getAcademicPulse,
    refetchInterval: 60000, // Refresh every minute for real-time vibe
  });

  const achievements = useQuery({
    queryKey: ['nexus-achievements'],
    queryFn: NexusIntelligenceService.getAchievements,
  });

  const selfCheckin = useMutation({
    mutationFn: (qrPayload: string) => NexusIntelligenceService.recordSelfCheckin(qrPayload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['nexus-pulse'] });
      toast({
        title: "Presence Verified",
        description: "Your academic status has been synchronized with the institution's grid.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Synchronization Error",
        description: error.response?.data?.message || "Failed to establish a secure link with the attendance matrix.",
        variant: "destructive"
      });
    }
  });

  return {
    pulse: academicPulse.data,
    achievements: achievements.data || [],
    isLoading: academicPulse.isLoading || achievements.isLoading,
    selfCheckin,
  };
};
