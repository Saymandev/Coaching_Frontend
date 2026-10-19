'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useExams } from '@/hooks/api/use-exams';
import { useResults } from '@/hooks/api/use-results';
import { useLearnerNexus } from '@/hooks/api/use-learner-nexus';
import {
  ShieldCheck,
  Clock,
  ChevronRight,
  Target,
  Zap,
  History,
  AlertCircle,
  Play,
  Calendar
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { MatrixFilter, FilterField } from '@/components/shared/matrix-filter';
import { BookOpen, LayoutGrid, Search } from 'lucide-react';

export default function StudentExamsPage() {
  const [page, setPage] = useState(1);
  const [subject, setSubject] = useState<string>('all');
  const [paper, setPaper] = useState<string>('all');
  const [search, setSearch] = useState<string>('');

  const { exams, ongoingExams, pagination, startExam, isLoading: isExamsLoading } = useExams({
    page,
    limit: 12,
    subject: subject !== 'all' ? subject : undefined,
    paper: paper !== 'all' ? paper : undefined,
    search: search ? search : undefined,
  });
  const { results, isLoading: isResultsLoading } = useResults();
  const { enrollments } = useLearnerNexus();
  const router = useRouter();

  // Client-side clock to trigger auto-unlocks with 0 server load
  const [currentTime, setCurrentTime] = useState(new Date());
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 10000); // 10s
    return () => clearInterval(timer);
  }, []);

  const isLoading = isExamsLoading || isResultsLoading;

  // Dynamically calculate statuses based on exact time
  const activeExams = exams.filter((e: any) =>
    !e.isAttended &&
    ((e.status === 'ongoing') || (e.status === 'scheduled' && new Date(e.startTime) <= currentTime)) &&
    (e.status !== 'completed' && (!e.endTime || new Date(e.endTime) > currentTime))
  );

  const upcomingExams = exams.filter((e: any) =>
    e.status === 'scheduled' && new Date(e.startTime) > currentTime
  );

  const pastExams = exams.filter((e: any) =>
    e.status === 'completed' || e.isAttended || (e.endTime && new Date(e.endTime) <= currentTime)
  );

  const handleLaunch = (examId: string, isPractice: boolean = false) => {
    startExam.mutate({ id: examId, isPractice }, {
      onSuccess: (data) => {
        router.push(`/courses/exams/${data.attemptId}`);
      }
    });
  };

  const studentFilterFields: FilterField[] = [
    {
      id: 'subject',
      label: 'Subject',
      type: 'select',
      icon: BookOpen,
      options: [
        { label: 'Physics', value: 'Physics' },
        { label: 'Chemistry', value: 'Chemistry' },
        { label: 'Higher Math', value: 'Higher Math' },
        { label: 'Biology', value: 'Biology' },
      ]
    },
    {
      id: 'paper',
      label: 'Paper',
      type: 'select',
      icon: LayoutGrid,
      options: [
        { label: '1st Paper', value: '1st Paper' },
        { label: '2nd Paper', value: '2nd Paper' },
      ]
    }
  ];

  const handleFilterChange = (newFilters: Record<string, any>) => {
    if (newFilters.search !== undefined) setSearch(newFilters.search);
    if (newFilters.subject !== undefined) setSubject(newFilters.subject);
    if (newFilters.paper !== undefined) setPaper(newFilters.paper);
    setPage(1);
  };

  if (isLoading) {
    return (
      <div className="space-y-6 sm:space-y-8 p-1 sm:p-4">
        <div className="h-20 w-1/3 bg-muted/50 rounded-2xl animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
           {[1,2,3].map(i => <Skeleton key={i} className="h-48 rounded-3xl bg-muted/50 w-full" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-7 sm:space-y-10 animate-in fade-in duration-700">

      {/* Header Matrix */}
      <Link href="/courses/practice" className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-brand-500/30 bg-brand-500/10 px-4 py-3 text-sm font-semibold text-brand-700 dark:text-brand-500">
        <BookOpen className="h-4 w-4" /> Create your practice exam
      </Link>
      <header className="flex flex-col xl:flex-row xl:items-center justify-between gap-6">
         <div className="min-w-0 space-y-2">
            <div className="flex items-center gap-3">
               <div className="h-10 w-10 rounded-xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center shrink-0">
                  <ShieldCheck className="h-5 w-5 text-brand-700 dark:text-brand-500" />
               </div>
               <h1 className="min-w-0 text-2xl md:text-3xl font-black uppercase italic tracking-tighter text-foreground">Evaluation <span className="text-brand-700 dark:text-brand-500 text-3xl md:text-4xl">Matrix</span></h1>
            </div>
            <p className="text-[9px] md:text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] md:tracking-[0.25em] md:ml-12 opacity-60 italic leading-relaxed">Scholarly Verification & Tactical Assessments</p>
         </div>

         <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full xl:w-auto mt-2 xl:mt-0">
           <div className="flex flex-1 sm:flex-none items-center justify-between sm:justify-start gap-3 sm:gap-4 bg-muted/50 border border-border dark:border-border/50 p-3 sm:p-4 rounded-2xl">
               <div className="flex flex-col">
                  <span className="text-[8px] font-black uppercase tracking-widest text-muted-foreground dark:text-muted-foreground/40">Engagement Rate</span>
                  <span className="text-lg font-black text-foreground italic">{(pastExams.length / (exams.length || 1) * 100).toFixed(0)}%</span>
               </div>
               <div className="h-8 w-px bg-muted/50" />
               <div className="flex flex-col items-end sm:items-start">
                  <span className="text-[8px] font-black uppercase tracking-widest text-muted-foreground dark:text-muted-foreground/40">Active Cycles</span>
                  <span className="text-lg font-black text-brand-700 dark:text-brand-500 italic">{activeExams.length}</span>
               </div>
            </div>

            <Button
               variant="outline"
               onClick={() => router.push('/courses/exams/routine')}
               className="h-16 px-6 rounded-2xl border-blue-500/20 bg-blue-500/5 hover:bg-blue-500/10 text-blue-700 dark:text-blue-500 gap-3 w-full sm:w-auto justify-center sm:justify-start"
            >
               <Calendar className="h-5 w-5 shrink-0" />
               <div className="flex flex-col items-start text-left">
                  <span className="text-[11px] font-black uppercase tracking-widest leading-none">Routine & Admit</span>
                  <span className="text-[8px] font-bold text-blue-700 dark:text-blue-500/60 uppercase tracking-[0.2em] mt-1">Download Print Copy</span>
               </div>
            </Button>
         </div>
      </header>

      {/* Control Strip */}
      <MatrixFilter
        fields={studentFilterFields}
        onFilterChange={handleFilterChange}
        initialFilters={{
          search: search,
          subject: subject,
          paper: paper
        }}
        placeholder="SCAN ASSESSMENTS..."
      />

      {/* 1. High Stakes - Active Evaluations */}
      {activeExams.length > 0 && (
        <section className="space-y-6">
           <div className="flex items-center gap-3 px-2">
              <Zap className="h-4 w-4 text-brand-700 dark:text-brand-500 animate-pulse" />
              <h2 className="text-[11px] font-black uppercase tracking-[0.3em] text-brand-700 dark:text-brand-500">Ongoing Protocols</h2>
           </div>
           <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
              {activeExams.map((exam: any) => (
                <div key={exam._id || exam.id} className="group relative overflow-hidden rounded-[1.75rem] sm:rounded-[2.5rem] border border-brand-500/20 bg-background p-5 sm:p-8 hover:border-brand-500/40 transition-all shadow-2xl shadow-brand-500/5">
                   <div className="absolute top-0 right-0 p-12 -m-6 bg-brand-500/5 blur-3xl rounded-full group-hover:scale-150 transition-all" />

                   <div className="relative z-10 space-y-4 sm:space-y-6">
                      <div className="flex items-start justify-between">
                         <div className="min-w-0 space-y-1">
                            <h3 className="line-clamp-2 text-lg sm:text-xl font-black uppercase italic tracking-tighter text-foreground group-hover:text-brand-400 transition-colors leading-tight">
                               {exam.title}
                            </h3>
                             <div className="flex flex-wrap gap-2">
                               <Badge variant="outline" className="bg-brand-500/10 border-brand-500/20 text-brand-700 dark:text-brand-500 text-[8px] font-black uppercase tracking-widest">
                                   BATCH: {exam.batch?.name}
                               </Badge>
                               {exam.isPracticeMode && (
                                 <Badge variant="outline" className="bg-blue-500/10 border-blue-500/20 text-blue-700 dark:text-blue-500 text-[8px] font-black uppercase tracking-widest">
                                     PRACTICE MODE
                                 </Badge>
                               )}
                             </div>
                         </div>
                         <div className="p-3 bg-brand-500 rounded-2xl shadow-lg shadow-brand-500/20 group-hover:rotate-12 transition-all">
                            <Play className="h-4 w-4 text-black fill-black" />
                         </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                         <div className="flex flex-col">
                            <span className="text-[8px] font-black text-muted-foreground dark:text-muted-foreground/40 uppercase tracking-widest uppercase">Duration</span>
                            <span className="text-[11px] font-bold text-foreground uppercase italic">{exam.duration} Minutes</span>
                         </div>
                         <div className="flex flex-col">
                            <span className="text-[8px] font-black text-muted-foreground dark:text-muted-foreground/40 uppercase tracking-widest uppercase">Total Marks</span>
                            <span className="text-[11px] font-bold text-foreground uppercase italic">{exam.totalMarks} Points</span>
                         </div>
                      </div>

                      <Button
                        onClick={() => handleLaunch(exam._id || exam.id)}
                        className="w-full h-12 bg-white hover:bg-brand-500 text-black font-black uppercase tracking-widest text-[10px] rounded-xl shadow-xl shadow-white/5 transition-all"
                        disabled={startExam.isPending}
                      >
                         {startExam.isPending ? "SYNCING MATRIX..." : "INITIALIZE EVALUATION"}
                      </Button>
                   </div>
                </div>
              ))}
           </div>
        </section>
      )}

      {/* 2. History / Past Matrix */}
      <section className="space-y-6">
            <div className="flex items-center gap-3 px-2">
               <History className="h-4 w-4 text-purple-700 dark:text-purple-400" />
               <h2 className="text-[11px] font-black uppercase tracking-[0.3em] text-purple-700 dark:text-purple-400">Mission History</h2>
            </div>

            <div className="space-y-4">
               {pastExams.length > 0 ? pastExams.map((exam: any) => {
                 const result = results.find((r: any) => (r.exam?._id || r.exam) === (exam._id || exam.id));
                 const isGraded = result?.isGraded;

                 return (
                    <div
                      key={exam._id || exam.id}
                      className={cn(
                        "p-4 sm:p-6 bg-muted/50 border border-border dark:border-border/50 rounded-[1.5rem] sm:rounded-3xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 group transition-all",
                        result && isGraded ? "hover:border-brand-500/30 cursor-pointer" : "hover:border-purple-500/20"
                      )}
                      onClick={() => {
                        if (result && isGraded) {
                          router.push(`/courses/exams/result/${result._id}`);
                        }
                      }}
                    >
                      <div className="flex w-full min-w-0 items-center gap-3 sm:w-auto sm:flex-1 sm:gap-4">
                         <div className="h-12 w-12 shrink-0 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-700 dark:text-purple-500">
                            <ShieldCheck className="h-5 w-5" />
                         </div>
                         <div className="min-w-0 flex flex-col gap-1">
                            <span className="truncate text-sm font-black uppercase italic tracking-tighter text-foreground leading-none">{exam.title}</span>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-[8px] font-black text-muted-foreground dark:text-muted-foreground/30 uppercase tracking-widest">
                                {isGraded ? 'EVALUATION COMPLETE' : result ? 'TERMINATED - PENDING GRADING' : 'CYCLE TERMINATED'}
                              </span>
                              {isGraded && (
                                <Badge className="bg-brand-500/10 text-brand-700 dark:text-brand-500 border-none text-[8px] font-black px-1.5 h-4">GRADED</Badge>
                              )}
                              {exam.isPracticeMode && (
                                <Badge className="bg-blue-500/10 text-blue-700 dark:text-blue-500 border-none text-[8px] font-black px-1.5 h-4">PRACTICE</Badge>
                              )}
                            </div>
                         </div>
                      </div>

                      <div className="flex w-full min-w-0 flex-wrap items-center justify-between gap-3 sm:w-auto sm:justify-end">
                        {result && isGraded && (
                           <>
                             <div className="flex shrink-0 items-baseline gap-1 whitespace-nowrap bg-muted/50 px-4 py-2 rounded-xl border border-border dark:border-border/50 group-hover:border-brand-500/20 transition-all [overflow-wrap:normal]">
                                <span className="shrink-0 text-xl font-black italic text-purple-700 dark:text-purple-400 group-hover:text-brand-700 dark:group-hover:text-brand-400 transition-colors">{result.totalMarksObtained}</span>
                                <span className="shrink-0 text-[9px] font-black uppercase text-purple-700 dark:text-purple-500/30">/ {exam.totalMarks}</span>
                             </div>
                             <ChevronRight className="hidden h-5 w-5 shrink-0 text-muted-foreground group-hover:text-brand-500 group-hover:translate-x-1 transition-all sm:block" />
                           </>
                        )}

                        {(!exam.endTime || new Date(exam.endTime) <= currentTime || exam.status === 'completed') && (
                          <Button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleLaunch(exam._id || exam.id, true);
                            }}
                            disabled={startExam.isPending}
                            className="h-auto min-h-11 w-full min-w-0 px-3 py-3 sm:w-auto sm:px-4 rounded-xl bg-blue-500/10 text-blue-700 dark:text-blue-500 hover:bg-blue-500 hover:text-white font-black uppercase tracking-[0.08em] sm:tracking-widest text-[9px] sm:text-[10px] transition-all"
                          >
                             {startExam.isPending ? "SYNCING..." : "PRACTICE — OFFICIAL SCORE SAFE"}
                          </Button>
                        )}
                      </div>
                   </div>
                 );
               }) : (
                 <div className="p-12 text-center border-2 border-dashed border-border dark:border-border/50 rounded-[2.5rem] opacity-10">
                    <History className="h-8 w-8 mx-auto mb-3" />
                    <p className="text-[9px] font-black uppercase tracking-[0.25em]">Identity timeline clear.</p>
                 </div>
               )}
            </div>
         </section>

      {/* Tactical Pagination HUD */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 sm:gap-6 pt-7 sm:pt-10 border-t border-border dark:border-border/50">
          <div className="max-w-full truncate text-[8px] sm:text-[10px] font-black uppercase tracking-[0.12em] sm:tracking-[0.4em] text-muted-foreground dark:text-muted-foreground/30 bg-muted/50 px-4 sm:px-6 py-3 rounded-full border border-border dark:border-border/50">
            Evaluation BATCH <span className="text-brand-700 dark:text-brand-500">{pagination.page}</span> / {pagination.totalPages}
            <span className="mx-3 opacity-20">|</span>
            Total Cycles: <span className="text-brand-700 dark:text-brand-500">{pagination.total}</span>
          </div>

          <div className="flex w-full items-center justify-center gap-1.5 sm:w-auto sm:gap-3">
            <Button
              variant="ghost"
              onClick={() => {
                setPage(p => Math.max(1, p - 1));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              disabled={pagination.page === 1}
              aria-label="Previous page"
              className="h-12 sm:h-14 px-3 sm:px-8 rounded-xl sm:rounded-2xl bg-muted/50 border border-border hover:bg-brand-500/10 hover:text-brand-500 disabled:opacity-20 text-[9px] sm:text-[10px] font-black uppercase tracking-widest transition-all"
            >
              <span className="hidden sm:inline">Previous BATCH</span><span className="sm:hidden">Previous</span>
            </Button>

            <div className="flex items-center gap-2">
              {[...Array(pagination.totalPages)].map((_, i) => {
                const p = i + 1;
                if (p === 1 || p === pagination.totalPages || (p >= pagination.page - 1 && p <= pagination.page + 1)) {
                  return (
                    <Button
                      key={p}
                      variant="ghost"
                      onClick={() => {
                        setPage(p);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className={cn(
                        "h-12 w-10 sm:h-14 sm:w-14 rounded-xl sm:rounded-2xl text-[10px] font-black transition-all",
                        pagination.page === p
                          ? "bg-brand-500 text-black shadow-2xl shadow-brand-500/20"
                          : "hover:bg-muted/50 text-muted-foreground"
                      )}
                    >
                      {p}
                    </Button>
                  );
                }
                if (p === 2 || p === pagination.totalPages - 1) {
                  return <span key={p} className="text-muted-foreground dark:text-muted-foreground/20">...</span>;
                }
                return null;
              })}
            </div>

            <Button
              variant="ghost"
              onClick={() => {
                setPage(p => Math.min(pagination.totalPages, p + 1));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              disabled={pagination.page === pagination.totalPages}
              aria-label="Next page"
              className="h-12 sm:h-14 px-3 sm:px-8 rounded-xl sm:rounded-2xl bg-muted/50 border border-border hover:bg-brand-500/10 hover:text-brand-500 disabled:opacity-20 text-[9px] sm:text-[10px] font-black uppercase tracking-widest transition-all"
            >
              <span className="hidden sm:inline">Next BATCH</span><span className="sm:hidden">Next</span>
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

