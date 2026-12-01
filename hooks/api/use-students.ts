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
        title: 'Student added',
        description: 'The student profile has been created.',
      });
    },
    onError: (error: any) => {
      toast({
        title: 'Could not add student',
        description: error.response?.data?.message || 'Please check the details and try again.',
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
        title: 'Student updated',
        description: 'Student details have been saved.',
      });
    },
  });

  const removeStudent = useMutation({
    mutationFn: (id: string) => StudentService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
      toast({
        title: 'Student removed',
        description: 'The student has been removed from the list.',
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
        title: 'Chat access restored',
        description: 'The student can communicate with other students again.',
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
