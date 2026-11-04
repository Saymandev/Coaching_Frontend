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
        description: 'New STUDENT has been successfully onboarded to the academy.',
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
        title: 'Identity Updated',
        description: 'STUDENT metadata has been successfully updated.',
      });
    },
  });

  const removeStudent = useMutation({
    mutationFn: (id: string) => StudentService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
      toast({
        title: 'Identity Decommissioned',
        description: 'STUDENT has been removed from the active LIST.',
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
          ? 'STUDENT communication module has been locked.' 
          : 'STUDENT communication module has been synchronized.',
      });
    },
  });

  const setAccountRestriction = useMutation({
    mutationFn: ({ userId, restricted }: { userId: string; restricted: boolean }) => UserService.setAccountRestriction(userId, restricted),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
      toast({ title: variables.restricted ? 'Account restricted' : 'Account access restored', description: variables.restricted ? 'The student will see a restriction notice after sign-in.' : 'The student can sign in and use the student portal again.' });
    },
    onError: (error: any) => toast({ title: 'Could not update account access', description: error.response?.data?.message || 'Please try again.', variant: 'destructive' }),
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
    isError: students.isError,
    error: students.error,
    studentMe: studentMe.data || null,
    isMeLoading: studentMe.isLoading,
    createStudent,
    updateStudent,
    removeStudent,
    toggleChatRestriction,
    setAccountRestriction,
    resolvePeerRestriction,
    refetch: students.refetch,
  };
};
