'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { BookOpen, CalendarDays, ClipboardList, CreditCard, ChevronRight, Trophy, Video, Award } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { AppDownloadPrompt } from '@/modules/student/components/app-download-prompt';
import { NexusUpcomingSessions } from '@/modules/student/components/nexus-upcoming-sessions';
import { NexusAchievementVault } from '@/modules/student/components/nexus-achievement-vault';
import { NexusWeeklyTimeline } from '@/modules/student/components/nexus-weekly-timeline';
import { NexusExamProtocol } from '@/modules/student/components/nexus-exam-protocol';
import { useGamification } from '@/hooks/api/use-gamification';
import { useLiveClasses } from '@/hooks/api/use-live-classes';
import { useLearnerNexus } from '@/hooks/api/use-learner-nexus';
import { useResults } from '@/hooks/api/use-results';
import type { Assignment } from '@/types/assignment';
import { useAssignments } from '@/hooks/api/use-assignments';
import { useExams } from '@/hooks/api/use-exams';
import { useAuthStore } from '@/store/use-auth-store';

const links = [
  { name: 'My classes', href: '/courses', icon: BookOpen },
  { name: 'Live classes', href: '/courses/live', icon: Video },
  { name: 'Exam routine', href: '/courses/exams/routine', icon: CalendarDays },
  { name: 'Practice exams', href: '/courses/practice', icon: ClipboardList },
  { name: 'Academic rank', href: '/courses/academic-leaderboard', icon: Trophy },
  { name: 'Payments', href: '/dashboard/payments', icon: CreditCard },
];
const dateLabel = (value?: string) => value && Number.isFinite(new Date(value).getTime()) ? new Date(value).toLocaleDateString('en-GB', { timeZone: 'Asia/Dhaka', day:'numeric', month:'short', year:'numeric' }) : 'Not available';

export default function StudentDashboard() {
  const { user } = useAuthStore();
  const router = useRouter();
  const { syndicate, isLoading: isGamificationLoading } = useGamification();
  const { upcomingSessions, studentSessions, isStudentSessionsLoading } = useLiveClasses();
  const { enrollments, isLoading: isNexusLoading } = useLearnerNexus();
  const { assignments, isLoading: isAssignmentsLoading } = useAssignments();
  const { ongoingExams, startExam, isLoading: isExamsLoading } = useExams({ excludeAttended: true });
  const { results, certificates, isLoading: isResultsLoading, isError: isResultsError } = useResults();

  // Only display an official graded result, using the same explicit practice
  // distinction as the reports page. Never derive academic rank from XP.
  const latest = [...results].filter((r:any) => r.isGraded && !r.isFlagged && r.isPracticeAttempt === false && r.exam?.isPracticeMode === false)
    .sort((a,b) => new Date(b.submittedAt).getTime()-new Date(a.submittedAt).getTime())[0];
  const batches = Array.from(new Set<string>(enrollments.map((item:any)=>item.batch?.name).filter((name:unknown):name is string=>typeof name==='string' && !!name.trim())));
  const now = new Date();
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - (now.getDay() === 0 ? 6 : now.getDay()-1));
  startOfWeek.setHours(0,0,0,0);
  const endOfWeek = new Date(startOfWeek);
  endOfWeek.setDate(startOfWeek.getDate()+6);
  endOfWeek.setHours(23,59,59,999);
  const mappedSchedules = (studentSessions || []).filter((session:any)=>{
    const date=new Date(session.scheduledAt);return date>=startOfWeek && date<=endOfWeek;
  }).map((session:any)=>{
    const date=new Date(session.scheduledAt);
    return {day:date.toLocaleDateString('en-US',{weekday:'long'}),time:date.toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit',hour12:false}),courseTitle:session.title,batchName:session.batch?.name || 'Class'};
  });

  const handleExamLaunch = (examId: string) => {
    startExam.mutate({ id: examId }, {
      onSuccess: (data) => { router.push(`/courses/exams/${data.attemptId}`); },
    });
  };

  return <div className="mx-auto w-full max-w-[1400px] space-y-5 pb-10">
    <header className="space-y-2">
      <p className="text-sm text-muted-foreground">Welcome back</p>
      <h1 className="break-words text-2xl font-semibold tracking-tight sm:text-3xl">{user?.fullName || 'Student'}</h1>
      {batches.length>0 && <div className="flex flex-wrap items-center gap-2 text-sm"><span className="text-muted-foreground">Your batches:</span>{batches.map(name=><span key={name} className="rounded-md border bg-card px-2.5 py-1">{name}</span>)}</div>}
    </header>
    <div className="grid min-w-0 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(300px,0.75fr)]">
      <section aria-label="Available exams" className="min-w-0">
        {isExamsLoading ? <Skeleton className="h-48 rounded-xl"/> : <NexusExamProtocol activeExams={ongoingExams.slice(0,5)} results={results} onLaunch={handleExamLaunch}/>}
        <Link href="/courses/exams" className="mt-2 inline-flex min-h-11 items-center gap-1 text-sm font-medium text-brand-700 dark:text-brand-400">View all exams <ChevronRight className="h-4 w-4"/></Link>
      </section>
      <div className="min-w-0 space-y-3">
        <section aria-label="Learning overview" className="grid grid-cols-3 gap-2">
          {[
            {label:'Available exams',value:ongoingExams.length,loading:isExamsLoading,href:'/courses/exams'},
            {label:'Assignments',value:assignments.length,loading:isAssignmentsLoading,href:'/courses/assignments'},
            {label:'Courses',value:enrollments.length,loading:isNexusLoading,href:'/courses'},
          ].map(item=><Link key={item.href} href={item.href} className="min-w-0 rounded-xl border bg-card p-3 hover:bg-muted"><p className="text-xl font-semibold tabular-nums sm:text-2xl">{item.loading?'—':item.value}</p><p className="mt-1 break-words text-xs text-muted-foreground sm:text-sm">{item.label}</p></Link>)}
        </section>
        <section className="grid grid-cols-2 gap-3" aria-label="Results and ranking">
          <Link href="/courses/academic-leaderboard" className="min-w-0 rounded-xl border bg-card p-4 hover:border-brand-500"><Trophy className="mb-3 h-5 w-5 text-brand-700 dark:text-brand-400"/><h2 className="font-semibold">Academic rank</h2><p className="mt-1 text-sm text-muted-foreground">View your course ranking</p><p className="mt-3 text-sm font-medium text-brand-700 dark:text-brand-400">View ranking</p></Link>
          <Link href={latest?`/courses/exams/result/${latest._id}`:'/courses/reports'} className="min-w-0 rounded-xl border bg-card p-4 hover:border-brand-500"><ClipboardList className="mb-3 h-5 w-5 text-brand-700 dark:text-brand-400"/><h2 className="text-sm font-medium">Latest official result</h2>{isResultsLoading?<Skeleton className="mt-2 h-7 w-16"/>:isResultsError?<p className="mt-2 text-sm text-muted-foreground">Unavailable</p>:latest?<><p className="mt-2 text-2xl font-semibold tabular-nums">{latest.totalMarksObtained}<span className="ml-1 text-xs font-normal text-muted-foreground">marks</span></p><p className="mt-1 text-xs text-muted-foreground break-words">{latest.exam?.title}</p></>:<p className="mt-2 text-sm text-muted-foreground">No confirmed result in this list</p>}<p className="mt-3 text-sm font-medium text-brand-700 dark:text-brand-400">{latest?'View result':'View results'}</p></Link>
        </section>
        <section aria-label="Quick access" className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {links.map(({name,href,icon:Icon})=><Link key={href} href={href} className="flex min-h-12 min-w-0 items-center gap-2 rounded-lg border bg-card px-3 py-2 text-sm font-medium hover:bg-muted"><Icon className="h-4 w-4 shrink-0 text-brand-700 dark:text-brand-400"/>{name}</Link>)}
        </section>
      </div>
    </div>
    <section className="space-y-3" aria-labelledby="continue-heading">
      <div className="flex flex-wrap items-center justify-between gap-2"><h2 id="continue-heading" className="text-lg font-semibold">Continue learning</h2><Link href="/courses" className="inline-flex min-h-11 items-center text-sm font-medium text-brand-700 dark:text-brand-400">View all courses <ChevronRight className="h-4 w-4"/></Link></div>
      {isNexusLoading?<div className="grid gap-3 sm:grid-cols-3">{[1,2,3].map(i=><Skeleton key={i} className="h-28 rounded-xl"/>)}</div>:enrollments.length===0?<div className="rounded-xl border border-dashed p-5 text-sm text-muted-foreground">You have no courses in this list yet. <Link href="/courses" className="font-medium underline">Browse courses</Link></div>:<div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{enrollments.slice(0,3).map((enrollment:any)=>{
        const course=enrollment.batch?.course;
        const id=typeof course==='string'?course:course?._id;
        const progress=Math.min(100,Math.max(0,Number(enrollment.progressPercentage||0)));
        return <Link key={enrollment._id} href={id?`/courses/watch/${id}`:'/courses'} className="min-w-0 space-y-3 rounded-xl border bg-card p-4 hover:border-brand-500"><div className="flex items-start justify-between gap-2"><div className="min-w-0"><p className="font-medium break-words">{course?.title || 'Course'}</p><p className="mt-1 text-sm text-muted-foreground">{enrollment.batch?.name}</p></div><ChevronRight className="h-4 w-4 shrink-0"/></div><div className="flex justify-between gap-2 text-xs text-muted-foreground"><span>Course progress</span><span className="tabular-nums">{progress}%</span></div><Progress value={progress} className="h-2"/></Link>;
      })}</div>}
    </section>
    <div className="grid min-w-0 gap-4 lg:grid-cols-2">
      <section className="min-w-0 rounded-xl border bg-card p-4"><NexusUpcomingSessions sessions={upcomingSessions} isLoading={isStudentSessionsLoading}/></section>
      <section className="min-w-0 rounded-xl border bg-card p-4 space-y-3"><div className="flex items-center justify-between gap-2"><h2 className="text-lg font-semibold">Assignments</h2><Link href="/courses/assignments" className="inline-flex min-h-11 items-center text-sm font-medium text-brand-700 dark:text-brand-400">View all</Link></div>{isAssignmentsLoading?<Skeleton className="h-28"/>:assignments.length?<div className="divide-y">{assignments.slice(0,3).map((assignment: Assignment)=><div key={assignment._id} className="flex flex-wrap items-center justify-between gap-3 py-3"><div className="min-w-0"><p className="text-sm font-medium break-words">{assignment.title}</p><p className="text-xs text-muted-foreground">Due: {dateLabel(assignment.dueDate)}</p></div><Button variant="outline" size="sm" asChild><Link href="/courses/assignments">View assignment</Link></Button></div>)}</div>:<p className="py-4 text-sm text-muted-foreground">No assignments yet.</p>}</section>
      <section className="min-w-0 rounded-xl border bg-card p-4 space-y-3"><h2 className="text-lg font-semibold">This week’s schedule</h2>{isStudentSessionsLoading?<Skeleton className="h-40"/>:<NexusWeeklyTimeline schedules={mappedSchedules}/>}</section>
      <section className="min-w-0 space-y-3"><div className="rounded-xl border bg-card p-4 space-y-3"><h2 className="flex items-center gap-2 font-semibold"><Award className="h-5 w-5 text-brand-700 dark:text-brand-400"/> Learning achievements</h2><p className="text-xs text-muted-foreground">XP rewards are separate from academic rank.</p><div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{[['Level',syndicate?.level||1],['XP',syndicate?.totalXP||syndicate?.xp||0],['XP rank',syndicate?.globalRank?'#'+syndicate.globalRank:'—'],['Badges',syndicate?.badges?.length||0]].map(([label,value])=><div key={label} className="rounded-lg bg-muted p-3"><p className="text-xs text-muted-foreground">{label}</p><p className="mt-1 text-lg font-semibold tabular-nums">{isGamificationLoading?'—':value}</p></div>)}</div></div><NexusAchievementVault badges={syndicate?.badges||[]} achievements={certificates} isLoading={isGamificationLoading||isResultsLoading}/></section>
    </div>
    <AppDownloadPrompt />
  </div>;
}
