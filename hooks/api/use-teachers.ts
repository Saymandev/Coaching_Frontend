import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { TeacherService } from '@/services/teacher-service';
import { UserService } from '@/services/user-service';
import { TeacherFormData } from '@/types/teacher';
import { useToast } from '@/hooks/use-toast';

export const useTeachers = (params?: any) => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const teachersQuery = useQuery({
    queryKey: ['teachers', params],
    queryFn: () => TeacherService.getAll(params),
  });

  const createTeacher = useMutation({
    mutationFn: (data: TeacherFormData) => TeacherService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teachers'] });
      toast({
        title: "Personnel Synthesized",
        description: "Teacher identity successfully added to the nexus.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Synthesis Terminated",
        description: error.response?.data?.message || "Failed to add teacher identity.",
        variant: "destructive",
      });
    },
  });

  const updateTeacher = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<TeacherFormData> }) =>
      TeacherService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teachers'] });
      toast({
        title: "Personnel Recalibrated",
        description: "Teacher metadata successfully updated.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Recalibration Failed",
        description: error.response?.data?.message || "Failed to update teacher metadata.",
        variant: "destructive",
      });
    },
  });

  const deleteTeacher = useMutation({
    mutationFn: (id: string) => TeacherService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teachers'] });
      toast({
        title: "Personnel Expunged",
        description: "Teacher identity removed from operational matrix.",
      });
    },
    onError: () => {
      toast({
        title: "Expulsion Failed",
        description: "Failed to remove teacher identity.",
        variant: "destructive",
      });
    },
  });

  const toggleChatRestriction = useMutation({
    mutationFn: (userId: string) => UserService.toggleChatRestriction(userId),
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ['teachers'] });
      toast({
        title: data.isChatRestricted ? 'Communication Restricted' : 'Communication Restored',
        description: data.isChatRestricted 
          ? 'Personnel communication module has been locked.' 
          : 'Personnel communication module has been synchronized.',
      });
    },
  });

  return {
    teachers: teachersQuery.data?.data || [],
    pagination: teachersQuery.data ? {
      total: teachersQuery.data.total,
      page: teachersQuery.data.page,
      limit: teachersQuery.data.limit,
      totalPages: teachersQuery.data.totalPages
    } : null,
    isLoading: teachersQuery.isLoading,
    createTeacher,
    updateTeacher,
    deleteTeacher,
    toggleChatRestriction,
  };
};
