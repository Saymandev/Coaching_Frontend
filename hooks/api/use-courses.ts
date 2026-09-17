import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { CourseService } from '@/services/course-service';
import { CourseFormData } from '@/types/course';
import { useToast } from '@/hooks/use-toast';

const EMPTY_ARRAY: any[] = [];

export const useCurriculum = (courseId?: string) => {
  return useQuery({
    queryKey: ['curriculum', courseId],
    queryFn: () => CourseService.getCurriculum(courseId!),
    enabled: !!courseId,
  });
};

export const useCourse = (courseId?: string) => {
  return useQuery({
    queryKey: ['course', courseId],
    queryFn: () => CourseService.getById(courseId!),
    enabled: !!courseId,
  });
};

export const useCourses = (params?: any) => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const coursesQuery = useQuery({
    queryKey: ['courses', params],
    queryFn: () => CourseService.getAll(params),
  });

  const createCourse = useMutation({
    mutationFn: (data: CourseFormData) => CourseService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      toast({
        title: "Curriculum Initialized",
        description: "Course structural framework added successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Initialization Failed",
        description: error.response?.data?.message || "Failed to create curriculum framework.",
        variant: "destructive",
      });
    },
  });

  const updateCourse = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CourseFormData> }) =>
      CourseService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      toast({
        title: "Curriculum Updated",
        description: "Course metadata successfully updated.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Update Failed",
        description: error.response?.data?.message || "Failed to update course data.",
        variant: "destructive",
      });
    },
  });

  const deleteCourse = useMutation({
    mutationFn: (id: string) => CourseService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      toast({
        title: "Curriculum Expunged",
        description: "Course permanently removed from index.",
      });
    },
    onError: () => {
      toast({
        title: "Expulsion Failed",
        description: "Failed to remove course.",
        variant: "destructive",
      });
    },
  });

  const updateCurriculum = useMutation({
    mutationFn: ({ id, modules }: { id: string; modules: any[] }) =>
      CourseService.updateCurriculum(id, modules),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      queryClient.invalidateQueries({ queryKey: ['curriculum'] });
      toast({
        title: "Matrix Synchronized",
        description: "Course curriculum successfully integrated into the database.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Synchronization Failed",
        description: error.response?.data?.message || "Failed to update curriculum matrix.",
        variant: "destructive",
      });
    },
  });

  return {
    courses: coursesQuery.data?.data ?? EMPTY_ARRAY,
    pagination: coursesQuery.data ? {
      total: coursesQuery.data.total,
      page: coursesQuery.data.page,
      limit: coursesQuery.data.limit,
      totalPages: coursesQuery.data.totalPages
    } : null,
    isLoading: coursesQuery.isLoading,
    createCourse,
    updateCourse,
    deleteCourse,
    updateCurriculum,
  };
};
