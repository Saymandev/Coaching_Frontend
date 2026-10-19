'use client';

import { Suspense } from 'react';
import { useParams } from 'next/navigation';
import { CoursePlayer } from '@/modules/course/components/course-player';
import { useCourses } from '@/hooks/api/use-courses';
import { Loader2 } from 'lucide-react';

import { useAuthStore } from '@/store/use-auth-store';

function WatchCourseContent() {
  const params = useParams();
  const courseId = params.id as string;
  const { user } = useAuthStore();

  // We can fetch basic course info for the title
  // and curriculum is handled inside the player
  const { courses, isLoading } = useCourses();
  const course = courses?.find((c: any) => c._id === courseId);

  if (isLoading && !course) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-background gap-4 border-2 border-brand-500/10">
        <Loader2 className="h-8 w-8 text-brand-700 dark:text-brand-500 animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-brand-700 dark:text-brand-500/40 italic">Decrypting Nexus Course Data...</p>
      </div>
    );
  }

  let backUrl = '/courses';
  if (user?.role === 'admin') backUrl = '/admin/courses';
  else if (user?.role === 'teacher') backUrl = '/teacher/courses';

  return (
    <CoursePlayer
      courseId={courseId}
      courseTitle={course?.title || 'Tactical Module'}
      backUrl={backUrl}
    />
  );
}

export default function WatchCoursePage() {
  return (
    <Suspense fallback={
      <div className="h-screen w-full flex flex-col items-center justify-center bg-background gap-4">
        <Loader2 className="h-8 w-8 text-brand-700 dark:text-brand-500 animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-brand-700 dark:text-brand-500/40 italic">Initializing Secure Player...</p>
      </div>
    }>
      <WatchCourseContent />
    </Suspense>
  );
}
