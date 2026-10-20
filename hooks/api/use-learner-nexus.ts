import { useState, useEffect } from 'react';
import { EnrollmentService, DoubtService, AssignmentService, ResourceService, BatchService } from '@/services/learner-nexus-service';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { useAuthStore } from '@/store/use-auth-store';

const EMPTY_ARRAY: any[] = [];

const getMutationErrorMessage = (error: unknown, fallback: string) => {
  if (!error || typeof error !== 'object') return fallback;
  const candidate = error as {
    message?: unknown;
    response?: { data?: { message?: unknown } };
  };
  const serverMessage = candidate.response?.data?.message;
  if (Array.isArray(serverMessage)) {
    const messages = serverMessage.filter((message): message is string => typeof message === 'string');
    if (messages.length) return messages.join(' · ');
  }
  if (typeof serverMessage === 'string' && serverMessage.trim()) return serverMessage;
  return typeof candidate.message === 'string' && candidate.message.trim()
    ? candidate.message
    : fallback;
};

export const useLearnerNexus = (courseId?: string, lessonId?: string) => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { user } = useAuthStore();
  const isAdmin = user?.role?.toLowerCase() === 'admin' || user?.role?.toLowerCase() === 'teacher';

  // 1. Enrollment & Progress Logic
  const enrollmentsQuery = useQuery({
    queryKey: ['my-enrollments'],
    queryFn: () => EnrollmentService.getMyEnrollments(),
    enabled: !!user && !isAdmin,
  });

  const enrollmentsList = Array.isArray(enrollmentsQuery.data) ? enrollmentsQuery.data : (enrollmentsQuery.data?.data ?? EMPTY_ARRAY);

  const myEnrollment = courseId ? enrollmentsList.find((e: any) => {
    const eCourseId = e.course?._id || e.batch?.course?._id || e.batch?.course;
    return String(eCourseId) === String(courseId) && ['ACTIVE', 'PAID_IN_FULL'].includes(e.status);
  }) : null;

  const finalizeLesson = useMutation({
    mutationFn: async (lId: string) => {
      if (isAdmin) return { success: true, preview: true };
      if (!myEnrollment) throw new Error("No enrollment found for this course.");
      return EnrollmentService.markLessonComplete(myEnrollment._id, lId);
    },
    onSuccess: (data) => {
      if (!data.preview) {
        queryClient.invalidateQueries({ queryKey: ['my-enrollments'] });
      }
      toast({
        title: "Protocol Finalized",
        description: data.preview 
          ? "Admin Preview Mode: Lesson completion verified." 
          : "Your progress has been synchronized with the institutional matrix.",
      });
    },
    onError: (error: unknown) => {
      toast({
        title: "Synchronization Error",
        description: getMutationErrorMessage(error, 'Failed to finalize lesson protocol.'),
        variant: "destructive",
      });
    },
  });

  // 2. Batch Matrix (For Previews and Context)
  const batchesQuery = useQuery({
    queryKey: ['course-batches', courseId],
    queryFn: () => BatchService.getCourseBatches(courseId!),
    enabled: !!courseId,
  });

  const resolvedBatchId = myEnrollment?.batch?._id || batchesQuery.data?.[0]?._id;

  // 3. Doubt Matrix
  const doubtsQuery = useQuery({
    queryKey: ['course-doubts', courseId, lessonId],
    queryFn: () => DoubtService.getCourseDoubts(courseId!, lessonId),
    enabled: !!courseId,
  });

  // 4. Assignment Status
  const lessonAssignmentsQuery = useQuery({
    queryKey: ['lesson-assignments', lessonId],
    queryFn: () => AssignmentService.getLessonAssignments(lessonId!),
    enabled: !!lessonId,
  });

  const batchAssignmentsQuery = useQuery({
    queryKey: ['batch-assignments', resolvedBatchId],
    queryFn: () => AssignmentService.getBatchAssignments(resolvedBatchId!),
    enabled: !!resolvedBatchId,
  });
  
  // 5. Batch Resources
  const resourcesQuery = useQuery({
    queryKey: ['batch-resources', resolvedBatchId],
    queryFn: () => ResourceService.getBatchResources(resolvedBatchId!),
    enabled: !!resolvedBatchId,
  });

  const createDoubt = useMutation({
    mutationFn: (data: any) => DoubtService.createDoubt(data),
    onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['course-doubts', courseId] });
        toast({ title: "Inquiry Broadcast", description: "Your doubt has been synchronized with the academic collective." });
    },
    onError: (error: any) => {
        toast({ title: "Synthesis Failed", description: error.response?.data?.message || "Failed to broadcast inquiry.", variant: "destructive" });
    }
  });

  const submitAssignment = useMutation({
    mutationFn: (data: any) => AssignmentService.submitAssignment(data),
    onSuccess: (data: any) => {
        queryClient.invalidateQueries({ queryKey: ['lesson-assignments', lessonId] });
        queryClient.invalidateQueries({ queryKey: ['batch-assignments', resolvedBatchId] });
        toast({ 
            title: "Artifact Uplink Synchronized", 
            description: `Mission verification hash: ${data.verificationHash || 'SUCCESS'}`,
        });
    },
    onError: (error: any) => {
        toast({ title: "Uplink Failed", description: error.response?.data?.message || "Mission synchronization failed.", variant: "destructive" });
    }
  });

  const updateActivity = useMutation({
    mutationFn: ({ lId, time, keepalive }: { lId: string; time: number; keepalive?: boolean }) => {
      if (isAdmin || !myEnrollment) return Promise.resolve();
      return EnrollmentService.updateActivity(myEnrollment._id, lId, time, keepalive);
    },
    onSuccess: (data) => {
      if (!data) return;
      queryClient.setQueryData(['my-enrollments'], (previous: any) => {
        const merge = (rows: any[]) => rows.map(e => e._id === data._id ? {
          ...e, lastWatchedLesson: data.lastWatchedLesson, lastWatchedTime: data.lastWatchedTime,
          lessonWatchPositions: data.lessonWatchPositions,
        } : e);
        return Array.isArray(previous) ? merge(previous) : previous?.data ? { ...previous, data: merge(previous.data) } : previous;
      });
    },
  });

  return {
    enrollments: enrollmentsList,
    enrollment: myEnrollment,
    doubts: Array.isArray(doubtsQuery.data) ? doubtsQuery.data : doubtsQuery.data?.data ?? EMPTY_ARRAY,
    assignments: [
        ...(Array.isArray(lessonAssignmentsQuery.data) ? lessonAssignmentsQuery.data : lessonAssignmentsQuery.data?.data ?? []),
        ...(Array.isArray(batchAssignmentsQuery.data) ? batchAssignmentsQuery.data : batchAssignmentsQuery.data?.data ?? [])
    ].filter((v, i, a) => a.findIndex(t => t._id === v._id) === i),
    resources: Array.isArray(resourcesQuery.data) ? resourcesQuery.data : resourcesQuery.data?.data ?? EMPTY_ARRAY,
    isFinalizing: finalizeLesson.isPending,
    isCreatingDoubt: createDoubt.isPending,
    isSubmittingAssignment: submitAssignment.isPending,
    isLoading: enrollmentsQuery.isLoading,
    isEnrollmentsError: enrollmentsQuery.isError,
    retryEnrollments: enrollmentsQuery.refetch,
    createDoubt,
    submitAssignment,
    finalizeLesson,
    updateActivity,
    isAdmin
  };
};
