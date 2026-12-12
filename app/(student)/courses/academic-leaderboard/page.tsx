'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { BookOpen, Medal, Trophy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useCourses } from '@/hooks/api/use-courses';
import { useLearnerNexus } from '@/hooks/api/use-learner-nexus';
import { ResultService } from '@/services/result-service';

type AcademicEntry = {
  studentId: string;
  fullName: string;
  omrRoll?: string;
  totalObtained: number;
  totalMarks: number;
  examsTaken: number;
  percentage: number;
  rank: number;
  isMe?: boolean;
};

type IdReference = string | { _id?: string } | undefined;
type EnrollmentCourseReference = {
  status?: string;
  course?: IdReference;
  batch?: { course?: IdReference };
};

const readId = (value: IdReference) => typeof value === 'string' ? value : value?._id || '';

export default function AcademicLeaderboardPage() {
  const { courses, isLoading: coursesLoading } = useCourses({ limit: 100 });
  const { enrollments, isLoading: enrollmentsLoading } = useLearnerNexus();
  const [courseId, setCourseId] = useState<string>('');
  const [selection, setSelection] = useState({ courseId: '', page: 1 });
  const [limit, setLimit] = useState(25);
  const enrolledCourseIds = new Set(enrollments
    .filter((enrollment: EnrollmentCourseReference) => ['ACTIVE', 'PAID_IN_FULL'].includes(enrollment.status || ''))
    .map((enrollment: EnrollmentCourseReference) => readId(enrollment.course) || readId(enrollment.batch?.course))
    .filter(Boolean));
  const enrolledCourses = courses.filter((course) => enrolledCourseIds.has(String(course._id)));
  const activeCourseId = (enrolledCourses.some(course => course._id === courseId) ? courseId : enrolledCourses[0]?._id) || '';
  const activeCourse = courses?.find((course) => course._id === activeCourseId);

  const requestedPage = selection.courseId === activeCourseId ? selection.page : 1;
  const goToPage = (page: number) => setSelection({ courseId: activeCourseId, page });
  const { data, isLoading, isFetching, isError, refetch } = useQuery({
    queryKey: ['academic-leaderboard', activeCourseId, requestedPage, limit],
    queryFn: ({ signal }) => ResultService.getAcademicLeaderboard(activeCourseId, undefined, requestedPage, limit, signal),
    enabled: Boolean(activeCourseId),
    staleTime: 60000,
    refetchOnWindowFocus: false,
    refetchInterval: 120000,
    retry: false,
  });
  const entries: AcademicEntry[] = data?.data || [];
  const ownEntry: AcademicEntry | null = data?.ownEntry ?? entries.find((entry) => entry.isMe) ?? null;
  const otherEntries = entries;
  const currentPage = data?.page ?? requestedPage;
  const totalPages = data?.totalPages ?? 0;

  return (
    <div className="space-y-6 sm:space-y-10 pb-20">
      <section className="rounded-[2rem] sm:rounded-[3rem] border border-border bg-background p-6 sm:p-10 shadow-xl">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-3">
            <div className="flex items-center gap-3 text-brand-700 dark:text-brand-500">
              <Trophy className="h-6 w-6" />
              <span className="text-[10px] font-black uppercase tracking-[0.25em]">Academic performance</span>
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-2xl sm:text-3xl font-semibold tracking-tight">Academic rank</h1>
            <p className="max-w-2xl text-sm text-muted-foreground">
              Weighted result percentage from completed, graded exams. Students appear after at least three eligible exams in this course.
            </p>
          </div>
          <div className="rounded-2xl bg-muted px-4 py-3 text-xs font-bold text-muted-foreground">
            XP points are not used here.
            <Button type="button" variant="outline" size="sm" className="mt-2 block" disabled={!activeCourseId || isFetching} onClick={() => void refetch()}>{isFetching ? 'Refreshing…' : 'Refresh rank'}</Button>
          </div>
        </div>
      </section>

      <section className="rounded-[2rem] border border-border bg-card p-4 sm:p-6">
        <div className="mb-5 flex items-center gap-2 text-sm font-black uppercase tracking-wider">
          <BookOpen className="h-4 w-4 text-brand-700 dark:text-brand-500" /> Select course
        </div>
        {coursesLoading || enrollmentsLoading ? (
          <Skeleton className="h-11 w-full rounded-xl" />
        ) : enrolledCourses.length === 0 ? (
          <p className="text-sm text-muted-foreground">Enroll in a course to view its academic rank.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {enrolledCourses.map((course) => (
              <Button
                key={course._id}
                type="button"
                variant={course._id === activeCourseId ? 'default' : 'outline'}
                onClick={() => setCourseId(course._id)}
                className="h-auto min-h-10 whitespace-normal text-left text-xs font-bold"
              >
                {course.title}
              </Button>
            ))}
          </div>
        )}
      </section>

      {isError && <p role="alert" className="rounded-xl border border-destructive/30 p-4 text-sm text-destructive">Unable to refresh rank. Use Refresh rank to try again.</p>}
      {ownEntry && (
        <section aria-label="Your course rank · All batches" className="rounded-[2rem] border border-brand-500/30 bg-brand-500/5 p-5 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-brand-700 dark:text-brand-500">
                <Medal className="h-4 w-4" /> Your course rank
              </div>
              <p className="mt-2 text-sm font-bold">{activeCourse?.title || 'Selected course'}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {ownEntry.examsTaken} completed exams · {ownEntry.totalObtained}/{ownEntry.totalMarks} marks
                {ownEntry.omrRoll ? ` · Roll ${ownEntry.omrRoll}` : ''}
              </p>
            </div>
            <div className="flex items-center gap-3 text-right">
              <span className="rounded-2xl bg-brand-500/10 px-4 py-2 text-2xl font-black text-brand-700 dark:text-brand-500">#{ownEntry.rank}</span>
              <span className="text-xl font-black text-brand-700 dark:text-brand-500">{ownEntry.percentage.toFixed(2)}%</span>
            </div>
          </div>
        </section>
      )}

      <section className="overflow-hidden rounded-[2rem] border border-border bg-card shadow-lg">
        <div className="border-b border-border px-5 py-5 sm:px-7">
          <h2 className="text-lg font-black">{activeCourse?.title || 'Academic ranking'}</h2>
          <p className="mt-1 text-xs text-muted-foreground">Ranked by total obtained marks divided by total full marks.</p>
        </div>

        {coursesLoading || enrollmentsLoading || isLoading ? (
          <div className="space-y-3 p-5 sm:p-7">
            {[1, 2, 3].map((item) => <Skeleton key={item} className="h-16 w-full rounded-xl" />)}
          </div>
        ) : isError && !data ? (
          <div className="p-8 text-center"><Button variant="outline" onClick={() => void refetch()}>Retry leaderboard</Button></div>
        ) : otherEntries.length === 0 ? (
          <div className="p-8 text-center text-sm text-muted-foreground">
            {!activeCourseId ? 'No enrolled course selected.' : 'No eligible students yet. A student needs three completed, graded exams in this course.'}
          </div>
        ) : (
          <div className="divide-y divide-border">
            {otherEntries.map((entry) => (
              <div
                key={entry.studentId}
                className={`flex items-center gap-3 px-4 py-4 sm:gap-5 sm:px-7 ${entry.isMe ? 'bg-brand-50/50 dark:bg-brand-500/10' : ''}`}
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-500/10 font-black text-brand-700 dark:text-brand-500">
                  #{entry.rank}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold">
                    {entry.fullName || 'Student'}
                    {entry.isMe && <span className="ml-2 text-[10px] uppercase tracking-wider text-brand-700 dark:text-brand-500 font-black rounded-md bg-brand-500/10 px-2 py-0.5">You</span>}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {entry.examsTaken} exams · {entry.totalObtained}/{entry.totalMarks}
                    {entry.omrRoll ? ` · Roll ${entry.omrRoll}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2 text-right">
                  <Medal className="hidden h-4 w-4 text-amber-700 dark:text-amber-500 sm:block" />
                  <span className="text-lg font-black text-brand-700 dark:text-brand-500">{entry.percentage.toFixed(2)}%</span>
                </div>
              </div>
            ))}
          </div>
        )}
        {totalPages > 0 && <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border p-4 sm:px-7">
          <span className="text-sm text-muted-foreground">Showing {(currentPage - 1) * limit + 1}–{Math.min(currentPage * limit, data.total)} of {data.total}</span>
          <div className="flex flex-wrap items-center gap-2">
            <label className="text-sm">Rows <select aria-label="Rows per page" className="rounded-lg border border-border bg-background p-2" value={limit} onChange={e => { setLimit(Number(e.target.value)); goToPage(1); }}><option value={25}>25</option><option value={50}>50</option><option value={100}>100</option></select></label>
            <Button size="sm" variant="outline" disabled={isFetching || currentPage <= 1} onClick={() => goToPage(currentPage - 1)}>Previous</Button>
            <span className="text-sm">Page {currentPage} of {totalPages}</span>
            <Button size="sm" variant="outline" disabled={isFetching || currentPage >= totalPages} onClick={() => goToPage(currentPage + 1)}>Next</Button>
          </div>
        </div>}
      </section>
    </div>
  );
}
