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
        title: "Exam Created",
        description: "Assessment framework has been successfully deployed.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Synthesis Failed",
        description: error.response?.data?.message || "Internal core error during exam creation.",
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
        title: "Examination Updated",
        description: "Assessment metadata has been successfully updated.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Update Failed",
        description: error.response?.data?.message || "Failed to update assessment parameters.",
        variant: "destructive",
      });
    },
  });

  const deleteExam = useMutation({
    mutationFn: (id: string) => ExamService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['exams'] });
      toast({
        title: "Examination Expunged",
        description: "Assessment has been removed from the institutional ledger.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Expulsion Interrupted",
        description: error.response?.data?.message || "Failed to remove assessment.",
        variant: "destructive",
      });
    },
  });

  const startExam = useMutation({
    mutationFn: ({ id, isPractice }: { id: string; isPractice?: boolean }) => ExamService.startExam(id, isPractice),
    onSuccess: (data) => {
      toast({
        title: "Matrix Connection Established",
        description: "Evaluation protocol has been initialized. Prepare for tactical assessment.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Connection Failed",
        description: error.response?.data?.message || "Failed to initialize evaluation node.",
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
        title: "Protocol Result Synchronized",
        description: "Evaluation data has been successfully uploaded to the central matrix.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Uplink Failed",
        description: error.response?.data?.message || "Failed to submit evaluation results.",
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

