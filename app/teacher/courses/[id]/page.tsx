'use client';

import { useParams } from 'next/navigation';
import { CoursePlayer } from '@/modules/course/components/course-player';
import { useCourse } from '@/hooks/api/use-courses';
import { Loader2, ShieldAlert } from 'lucide-react';

export default function TeacherCoursePlayerPage() {
  const { id } = useParams();
  const { data: course, isLoading, isError } = useCourse(id as string);

  if (isLoading) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-background gap-4">
        <Loader2 className="h-12 w-12 text-blue-500 animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-[0.5em] text-blue-500/50">Synchronizing Instruction Terminal...</p>
      </div>
    );
  }

  if (isError || !course) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-background gap-4 p-8 text-center">
        <div className="h-16 w-16 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center mb-4">
           <ShieldAlert className="h-8 w-8 text-red-500" />
        </div>
        <h2 className="text-xl font-black uppercase italic tracking-tighter text-red-500">Access Denied</h2>
        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest max-w-xs">
          The requested curriculum node could not be retrieved from the institutional matrix.
        </p>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[100] bg-background">
      <CoursePlayer 
        courseId={course._id}
        courseTitle={course.title}
        backUrl="/teacher/courses"
      />
    </div>
  );
}
