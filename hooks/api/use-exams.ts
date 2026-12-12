import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ExamService } from '@/services/exam-service';
import { ExamFormData } from '@/types/exam';
import { useToast } from '@/hooks/use-toast';

export const useExams = (params?: any) => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const examsQuery = useQuery({
    queryKey: ['exams', params],
    queryFn: () => ExamService.getAll(params),
  });

  const useAttemptQuery = (attemptId: string) => useQuery({
    queryKey: ['exam-attempt', attemptId],
    queryFn: () => ExamService.getAttempt(attemptId),
    enabled: !!attemptId,
  });

  const createExam = useMutation({
    mutationFn: (data: ExamFormData) => ExamService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['exams'] });
      toast({
        title: "Exam created",
        description: "The exam has been created successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Could not create exam",
        description: error.response?.data?.message || "Please check the exam details and try again.",
        variant: "destructive",
      });
    },
  });

  const updateExam = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<ExamFormData> }) =>
      ExamService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['exams'] });
      toast({
        title: "Exam updated",
        description: "Exam details have been saved.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Update Failed",
        description: error.response?.data?.message || "Could not save the exam details.",
        variant: "destructive",
      });
    },
  });

  const deleteExam = useMutation({
    mutationFn: (id: string) => ExamService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['exams'] });
      toast({
        title: "Exam deleted",
        description: "The exam has been deleted.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Could not delete exam",
        description: error.response?.data?.message || "Please try again.",
        variant: "destructive",
      });
    },
  });

  const startExam = useMutation({
    mutationFn: ({ id, isPractice }: { id: string; isPractice?: boolean }) => ExamService.startExam(id, isPractice),
    onSuccess: (data) => {
      toast({
        title: "Exam started",
        description: "Your exam is ready.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Could not start exam",
        description: error.response?.data?.message || "Please try again.",
        variant: "destructive",
      });
    },
  });

  const submitExam = useMutation({
    mutationFn: ({ examId, attemptId, answers, isPracticeAttempt }: { examId: string; attemptId: string; answers: any; isPracticeAttempt?: boolean }) =>
      ExamService.submitExam(examId, attemptId, answers, isPracticeAttempt),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['exams'] });
      toast({
        title: "Exam submitted",
        description: "Your answers have been submitted.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Could not submit exam",
        description: error.response?.data?.message || "Please try again.",
        variant: "destructive",
      });
    },
  });

  const autosave = useMutation({
    mutationFn: ({ attemptId, payload }: { attemptId: string; payload: { answers: any, flaggedQuestions: string[] } }) =>
      ExamService.autosave(attemptId, payload),
  });

  const reportViolation = useMutation({
    mutationFn: ({ attemptId, payload }: { attemptId: string; payload?: { answers: any } }) => ExamService.reportViolation(attemptId, payload),
    onSuccess: (data) => {
      if (data.terminated) {
         toast({
           title: "Security Breach: Session Terminated",
           description: "Multiple violations detected. Your attempt has been force-submitted.",
           variant: "destructive",
         });
      } else {
         toast({
           title: "Security Warning",
           description: `Integrity violation detected (${data.violations}/3). Avoid switching focus.`,
           variant: "destructive",
         });
      }
    }
  });

  const unblockStudentAttempt = useMutation({
    mutationFn: ({ examId, studentId }: { examId: string; studentId: string }) => 
      ExamService.unblockStudentAttempt(examId, studentId),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['exams'] });
      queryClient.invalidateQueries({ queryKey: ['exam-attempt'] });
      queryClient.invalidateQueries({ queryKey: ['results'] });
      toast({
        title: "Attempt approved",
        description: typeof data?.message === 'string' && data.message.trim()
          ? data.message
          : "The student can open the exam list to continue their approved attempt.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to Unblock",
        description: error.response?.data?.message || "Could not revert the block.",
        variant: "destructive",
      });
    },
  });

  return {
    exams: examsQuery.data?.data || [],
    ongoingExams: examsQuery.data?.ongoingExams || [],
    pagination: examsQuery.data ? {
      total: examsQuery.data.total,
      page: examsQuery.data.page,
      limit: examsQuery.data.limit,
      totalPages: examsQuery.data.totalPages
    } : null,
    isLoading: examsQuery.isLoading,
    createExam,
    updateExam,
    deleteExam,
    startExam,
    submitExam,
    autosave,
    reportViolation,
    unblockStudentAttempt,
    useAttemptQuery,
  };
};

