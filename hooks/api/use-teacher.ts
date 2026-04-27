'use client';

import { useQuery } from '@tanstack/react-query';
import { TeacherService } from '@/services/teacher-service';
import { useSession } from './use-session';

export const useTeacherProfile = () => {
  const { user, token } = useSession();

  return useQuery({
    queryKey: ['teacher-profile', user?.id],
    queryFn: () => TeacherService.getProfile(),
    enabled: !!token && user?.role === 'teacher',
  });
};

export const useTeacherStats = () => {
  const { user, token } = useSession();

  return useQuery({
    queryKey: ['teacher-stats', user?.id],
    queryFn: () => TeacherService.getStats(),
    enabled: !!token && (user?.role === 'teacher' || user?.role === 'admin'),
  });
};
