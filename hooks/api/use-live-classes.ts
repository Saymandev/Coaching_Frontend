import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { LiveClassService } from '@/services/live-class-service';
import { LiveClassFormData } from '@/types/live-class';
import { useToast } from '@/hooks/use-toast';

export const useLiveClasses = (filters?: any) => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const liveClassesQuery = useQuery({
    queryKey: ['live-classes', filters],
    queryFn: () => LiveClassService.getAll(filters),
  });

  const studentSessionsQuery = useQuery({
    queryKey: ['student-live-sessions'],
    queryFn: () => LiveClassService.getStudentSessions(),
  });

  const createLiveClass = useMutation({
    mutationFn: (data: LiveClassFormData) => LiveClassService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['live-classes'] });
      toast({
        title: "Session Scheduled",
        description: "The live class has been successfully added to the nexus.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Scheduling Failed",
        description: error.response?.data?.message || "Failed to broadcast session parameters.",
        variant: "destructive",
      });
    },
  });

  const updateLiveClass = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<LiveClassFormData> }) =>
      LiveClassService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['live-classes'] });
      toast({
        title: "Session Recalibrated",
        description: "Live class parameters successfully updated.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Update Failed",
        description: error.response?.data?.message || "Failed to patch session metadata.",
        variant: "destructive",
      });
    },
  });

  const deleteLiveClass = useMutation({
    mutationFn: (id: string) => LiveClassService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['live-classes'] });
      toast({
        title: "Session Expunged",
        description: "The live class history has been truncated.",
      });
    },
  });

  const recordHeartbeat = useMutation({
    mutationFn: (id: string) => LiveClassService.recordHeartbeat(id),
  });

  const allSessions = studentSessionsQuery.data || [];
  const now = new Date();
  
  const currentSessions = allSessions.filter((s: any) => {
    if (s.status === 'live') return true;
    const start = new Date(s.scheduledAt).getTime();
    const end = start + (s.durationMinutes || 60) * 60 * 1000;
    return start <= now.getTime() && end > now.getTime();
  });

  const upcomingSessions = allSessions.filter((s: any) => 
    new Date(s.scheduledAt) > now && s.status !== 'live'
  ).sort((a: any, b: any) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime());

  return {
    liveClasses: liveClassesQuery.data || [],
    isLoading: liveClassesQuery.isLoading,
    studentSessions: allSessions,
    currentSessions,
    upcomingSessions,
    isStudentSessionsLoading: studentSessionsQuery.isLoading,
    createLiveClass,
    updateLiveClass,
    deleteLiveClass,
    recordHeartbeat,
  };
};
