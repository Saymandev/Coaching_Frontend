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
        title: "Teacher added",
        description: "Teacher successfully added.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Could not add teacher",
        description: error.response?.data?.message || "Please check the details and try again.",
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
        title: "Teacher updated",
        description: "Teacher details saved.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Update Failed",
        description: error.response?.data?.message || "Could not save teacher details.",
        variant: "destructive",
      });
    },
  });

  const deleteTeacher = useMutation({
    mutationFn: (id: string) => TeacherService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teachers'] });
      toast({
        title: "Teacher removed",
        description: "Teacher successfully removed.",
      });
    },
    onError: () => {
      toast({
        title: "Could not remove teacher",
        description: "Please try again.",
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
          ? 'STUDENT communication module has been locked.' 
          : 'STUDENT communication module has been synchronized.',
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
