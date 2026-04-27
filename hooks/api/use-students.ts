import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { StudentService } from '@/services/student-service';
import { UserService } from '@/services/user-service';
import { StudentFormValues } from '@/types/student';
import { useToast } from '@/hooks/use-toast';

export const useStudents = (params?: any) => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const students = useQuery({
    queryKey: ['students', params],
    queryFn: () => StudentService.getAll(params),
  });

  const studentMe = useQuery({
    queryKey: ['student-me'],
    queryFn: StudentService.getMe,
  });

  const createStudent = useMutation({
    mutationFn: (data: StudentFormValues) => StudentService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
      toast({
        title: 'Identity Recruited',
        description: 'New personnel has been successfully onboarded to the academy.',
      });
    },
    onError: (error: any) => {
      toast({
        title: 'Recruitment Terminated',
        description: error.response?.data?.message || 'A conflict occurred during identity synthesis.',
        variant: 'destructive',
      });
    },
  });

  const updateStudent = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<StudentFormValues> }) => 
      StudentService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
      toast({
        title: 'Identity Recalibrated',
        description: 'Personnel metadata has been successfully updated.',
      });
    },
  });

  const removeStudent = useMutation({
    mutationFn: (id: string) => StudentService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
      toast({
        title: 'Identity Decommissioned',
        description: 'Personnel has been removed from the active roster.',
      });
    },
  });

  const toggleChatRestriction = useMutation({
    mutationFn: (userId: string) => UserService.toggleChatRestriction(userId),
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
      toast({
        title: data.isChatRestricted ? 'Communication Restricted' : 'Communication Restored',
        description: data.isChatRestricted 
          ? 'Personnel communication module has been locked.' 
          : 'Personnel communication module has been synchronized.',
      });
    },
  });

  const resolvePeerRestriction = useMutation({
    mutationFn: (id: string) => StudentService.resolvePeerRestriction(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
      toast({
        title: 'Social Matrix Normalized',
        description: 'Peer-to-peer communication privileges have been restored.',
      });
    },
  });

  return {
    students: students.data?.data || [],
    pagination: students.data ? {
      total: students.data.total,
      page: students.data.page,
      limit: students.data.limit,
      totalPages: students.data.totalPages
    } : null,
    isLoading: students.isLoading,
    studentMe: studentMe.data || null,
    isMeLoading: studentMe.isLoading,
    createStudent,
    updateStudent,
    removeStudent,
    toggleChatRestriction,
    resolvePeerRestriction,
    refetch: students.refetch,
  };
};
