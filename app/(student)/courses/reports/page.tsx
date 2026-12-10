'use client';

import { countOmrDuplicateMarks } from '@/lib/omr-marks';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/button';

import { useAnalytics } from '@/hooks/api/use-analytics';
import { useAttendance } from '@/hooks/api/use-attendance';
import { useResults } from '@/hooks/api/use-results';
import {
  BarChart3,
  TrendingUp,
  Calendar,
  Target,
  Award,
  Activity,
  FileText
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

type ResultKind = 'official' | 'practice' | 'unknown';
function resultKind(result: any): ResultKind {
  if (result.isPracticeAttempt === true || result.exam?.isPracticeMode === true) return 'practice';
  if (result.isPracticeAttempt === false && result.exam?.isPracticeMode === false) return 'official';
  return 'unknown';
}

export default function ReportsPage() {
  const [kind, setKind] = useState<ResultKind>('official');
  const { pulse, isLoading: isPulseLoading, isPulseError } = useAnalytics();
  const { summary, isLoading: isAttendanceLoading, isError: isAttendanceError } = useAttendance();
  const { results: allResults, isLoading: isResultsLoading, isError: isResultsError } = useResults();
  const router = useRouter();

  const isLoading = isPulseLoading || isAttendanceLoading || isResultsLoading;

  if (isLoading) {
    return (
      <div className="space-y-6 sm:space-y-12 p-1 sm:p-4">
        <div className="h-48 w-full bg-muted/50 rounded-[2.5rem] animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
           {[1,2,3].map(i => <Skeleton key={i} className="h-32 rounded-3xl bg-muted/50" />)}
        </div>
        <div className="h-80 w-full bg-muted/50 rounded-[3rem] animate-pulse" />
      </div>
    );
  }

  if (isPulseError || isAttendanceError || isResultsError) return <div role="alert" className="rounded-2xl border border-border bg-card p-6">Could not load your full report. Please refresh this page to try again.</div>;

  const results = allResults || [];
  const officialCount = results.filter((result: any) => resultKind(result) === 'official').length;
  const practiceCount = results.filter((result: any) => resultKind(result) === 'practice').length;
  const unknownCount = results.length - officialCount - practiceCount;
  const visibleResults = results.filter((result: any) => resultKind(result) === kind)
    .sort((a: any, b: any) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());
  // Attendance Data for Pie
  const attendanceData = [
    { name: 'Present', value: summary?.present || 0, color: '#10b981' },
    { name: 'Absent', value: (summary?.total || 0) - (summary?.present || 0), color: '#ef4444' },
  ];

  return (
    <div className="space-y-7 sm:space-y-12 pb-20 animate-in fade-in duration-1000 pt-3 sm:pt-8">

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-2 gap-3 sm:gap-6 md:grid-cols-2 lg:grid-cols-4">
         <div className="p-4 sm:p-8 rounded-[1.5rem] sm:rounded-[2.5rem] bg-background/40 border border-border dark:border-border/50 space-y-3 sm:space-y-4 relative overflow-hidden group hover:border-brand-500/20 transition-all shadow-xl">
            <div className="absolute top-0 right-0 p-8 -m-4 bg-brand-500/5 blur-2xl rounded-full" />
            <div className="flex items-center justify-between relative z-10">
               <div className="h-12 w-12 rounded-2xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center">
                  <Activity className="h-6 w-6 text-brand-700 dark:text-brand-500" />
               </div>
               <Badge className="bg-brand-500/10 text-brand-700 dark:text-brand-500 border-none text-[8px] font-black uppercase tracking-widest leading-none">VITAL</Badge>
            </div>
            <div className="space-y-1 relative z-10">
               <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground dark:opacity-20">Attendance Status</span>
               <p className="text-3xl font-black italic text-foreground flex items-baseline gap-2">
                  {summary?.percentage || 0}<span className="text-xs font-bold text-brand-700 dark:text-brand-500">%</span>
               </p>
            </div>
         </div>

         <div className="p-4 sm:p-8 rounded-[1.5rem] sm:rounded-[2.5rem] bg-background/40 border border-border dark:border-border/50 space-y-3 sm:space-y-4 relative overflow-hidden group hover:border-blue-500/20 transition-all shadow-xl">
            <div className="absolute top-0 right-0 p-8 -m-4 bg-blue-500/5 blur-2xl rounded-full" />
            <div className="flex items-center justify-between relative z-10">
               <div className="h-12 w-12 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
                  <Target className="h-6 w-6 text-blue-700 dark:text-blue-500" />
               </div>
               <Badge className="bg-blue-500/10 text-blue-700 dark:text-blue-500 border-none text-[8px] font-black uppercase tracking-widest leading-none">STABLE</Badge>
            </div>
            <div className="space-y-1 relative z-10">
               <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground dark:opacity-20">Missions Completed</span>
               <p className="text-3xl font-black italic text-foreground">
                  {pulse?.totalAssessments || 0}<span className="text-xs font-bold text-blue-700 dark:text-blue-400"> Cycles</span>
               </p>
            </div>
         </div>

         <div className="p-4 sm:p-8 rounded-[1.5rem] sm:rounded-[2.5rem] bg-background/40 border border-border dark:border-border/50 space-y-3 sm:space-y-4 relative overflow-hidden group hover:border-purple-500/20 transition-all shadow-xl">
            <div className="absolute top-0 right-0 p-8 -m-4 bg-purple-500/5 blur-2xl rounded-full" />
            <div className="flex items-center justify-between relative z-10">
               <div className="h-12 w-12 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center">
                  <Award className="h-6 w-6 text-purple-700 dark:text-purple-400" />
               </div>
               <Badge className="bg-purple-500/10 text-purple-700 dark:text-purple-500 border-none text-[8px] font-black uppercase tracking-widest leading-none">ELITE</Badge>
            </div>
            <div className="space-y-1 relative z-10">
               <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Official exam results</span>
               <p className="text-3xl font-black italic text-foreground">{officialCount}</p>
            </div>
         </div>

         <div className="p-4 sm:p-8 rounded-[1.5rem] sm:rounded-[2.5rem] bg-background/40 border border-border dark:border-border/50 space-y-3 sm:space-y-4 relative overflow-hidden group hover:border-orange-500/20 transition-all shadow-xl">
            <div className="absolute top-0 right-0 p-8 -m-4 bg-orange-500/5 blur-2xl rounded-full" />
            <div className="flex items-center justify-between relative z-10">
               <div className="h-12 w-12 rounded-2xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center">
                  <TrendingUp className="h-6 w-6 text-orange-700 dark:text-orange-500" />
               </div>
               <Badge className="bg-orange-500/10 text-orange-700 dark:text-orange-500 border-none text-[8px] font-black uppercase tracking-widest leading-none">POSITIVE</Badge>
            </div>
            <div className="space-y-1 relative z-10">
               <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground dark:opacity-20">Mastery Index</span>
               <p className="text-3xl font-black italic text-foreground">{pulse?.mastery || '0.0'}<span className="text-xs font-bold text-orange-700 dark:text-orange-400">%</span></p>
            </div>
         </div>
      </div>

      {/* Detailed Diagnostic Table (Moved up for better mobile UX) */}
      <section className="space-y-6 md:space-y-8">
         <div className="flex items-center gap-3 sm:gap-4 px-2 sm:px-4">
            <div className="h-8 w-8 sm:h-10 sm:w-10 rounded-lg sm:rounded-xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center shrink-0">
               <FileText className="h-4 w-4 sm:h-5 sm:w-5 text-orange-700 dark:text-orange-500" />
            </div>
            <h2 className="text-xl sm:text-2xl font-black uppercase italic tracking-tighter text-foreground">Exam <span className="text-orange-700 dark:text-orange-500">Results</span></h2>
         </div>

         <div className="space-y-2">
           <div className="flex flex-wrap gap-2" aria-label="Exam result type">
             <Button type="button" size="sm" variant={kind === 'official' ? 'default' : 'outline'} aria-pressed={kind === 'official'} onClick={() => setKind('official')}>Official exams ({officialCount})</Button>
             <Button type="button" size="sm" variant={kind === 'practice' ? 'default' : 'outline'} aria-pressed={kind === 'practice'} onClick={() => setKind('practice')}>Practice exams ({practiceCount})</Button>
             {unknownCount > 0 && <Button type="button" size="sm" variant={kind === 'unknown' ? 'default' : 'outline'} aria-pressed={kind === 'unknown'} onClick={() => setKind('unknown')}>Unclassified ({unknownCount})</Button>}
           </div>
           <p className="text-sm text-muted-foreground">{kind === 'official' ? 'Only graded official exams qualify for exam and batch ranking.' : kind === 'practice' ? 'Practice scores do not affect official academic rank.' : 'The exam type could not be verified. Open the result for details.'}</p>
         </div>
         <div className="overflow-x-auto rounded-2xl sm:rounded-[2.5rem] border border-border dark:border-border/50 bg-background/20 shadow-2xl custom-scrollbar-emerald">
            <table className="w-full text-left border-collapse min-w-[600px]">
               <thead>
                  <tr className="bg-muted/50">
                     <th className="p-4 sm:p-6 text-[9px] sm:text-[10px] font-black uppercase tracking-widest opacity-40">Exam name</th>
                     <th className="p-4 sm:p-6 text-[9px] sm:text-[10px] font-black uppercase tracking-widest opacity-40">Status</th>
                     <th className="p-4 sm:p-6 text-[9px] sm:text-[10px] font-black uppercase tracking-widest opacity-40 text-center">Score</th>
                     <th className="p-4 sm:p-6 text-[9px] sm:text-[10px] font-black uppercase tracking-widest opacity-40 text-center">Submitted date</th>
                     <th className="p-4 sm:p-6 text-xs font-semibold text-right">Details</th>
                  </tr>
               </thead>
               <tbody className="divide-y divide-border">
                  {visibleResults.length === 0 && <tr><td colSpan={5} className="p-8 text-center text-sm text-muted-foreground">No results in this category.</td></tr>}
                  {visibleResults.map((result: any) => (
                    <tr
                      key={result._id}
                      onClick={() => router.push(`/courses/exams/result/${result._id}`)}
                      className="group hover:bg-muted/50 transition-colors cursor-pointer"
                    >
                       <td className="p-4 sm:p-6">
                          <span className="text-xs sm:text-sm font-black uppercase italic tracking-tight text-foreground group-hover:text-blue-400 transition-colors">
                             {result.exam?.title || 'External Assessment'}
                          </span>
                          <div className="mt-1 text-xs text-muted-foreground">{kind === 'practice' ? 'Practice exam' : kind === 'official' ? 'Official exam' : 'Type unverified'}</div>
                       </td>
                       <td className="p-4 sm:p-6">
                          <Badge className={cn(
                             "border-none text-[8px] font-black uppercase tracking-widest px-2 sm:px-3 py-1",
                             result.isPassed ? "bg-brand-500/10 text-brand-700 dark:text-brand-500" : "bg-red-500/10 text-red-700 dark:text-red-500"
                          )}>
                             {result.isPassed ? 'Passed' : 'Not passed'}
                          </Badge>
                          {(countOmrDuplicateMarks(result.submissionSource, result.answers) ?? 0) > 0 && <Badge className="bg-amber-500/10 text-amber-800 dark:text-amber-300">Duplicate marks: {countOmrDuplicateMarks(result.submissionSource, result.answers)}</Badge>}
                       </td>
                       <td className="p-4 sm:p-6 text-center">
                          <span className="text-base sm:text-lg font-black italic text-foreground/80">{result.totalMarksObtained}</span>
                       </td>
                       <td className="p-4 sm:p-6 text-center">
                          <span className="text-[9px] sm:text-[10px] font-bold text-muted-foreground dark:text-muted-foreground/30 uppercase tracking-widest">
                             {new Date(result.submittedAt).toLocaleDateString()}
                          </span>
                       </td>
                       <td className="p-4 sm:p-6 text-right"><button type="button" className="rounded-lg border border-border px-3 py-2 text-xs font-bold text-brand-700 dark:text-brand-500" onClick={event => { event.stopPropagation(); router.push(`/courses/exams/result/${result._id}`); }}>{kind === 'practice' ? 'View practice result' : kind === 'unknown' ? 'View result' : result.isGraded !== true ? 'View result · Grading pending' : 'View result & rank'}</button></td>
                    </tr>
                  ))}
               </tbody>
            </table>
         </div>
      </section>

      {/* Visualization Matrix */}
      <div className="grid grid-cols-1 gap-5 sm:gap-8 lg:grid-cols-12">
         <div className="lg:col-span-8 p-5 sm:p-8 lg:p-12 rounded-[1.75rem] sm:rounded-[3.5rem] bg-background border border-border dark:border-border/50 relative overflow-hidden group shadow-2xl">
            <div className="relative z-10 space-y-8 h-full flex flex-col">
               <div className="flex items-center justify-between">
                  <div className="space-y-1">
                     <h2 className="text-2xl font-black uppercase italic tracking-tighter text-foreground">Mark <span className="text-blue-700 dark:text-blue-500">Telemetry</span></h2>
                     <p className="text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground dark:text-muted-foreground/40">Chronological Performance Mapping</p>
                  </div>
                  <Calendar className="h-6 w-6 text-muted-foreground dark:text-muted-foreground/50" />
               </div>

               <div className="flex-1 w-full min-h-[220px] sm:min-h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                     <AreaChart data={pulse?.trend || []}>
                        <defs>
                           <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                           </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                        <XAxis dataKey="name" stroke="var(--muted-foreground)" fontSize={10} tickLine={false} axisLine={false} />
                        <YAxis stroke="var(--muted-foreground)" fontSize={10} tickLine={false} axisLine={false} />
                        <Tooltip
                           contentStyle={{ backgroundColor: 'var(--background)', border: '1px solid var(--border)', borderRadius: '1rem', color: 'var(--foreground)' }}
                           itemStyle={{ color: '#3b82f6', fontWeight: 'bold' }}
                         labelStyle={{ color: 'var(--foreground)', fontSize: '10px', fontWeight: 'bold', marginBottom: '4px' }}/>
                        <Area type="monotone" dataKey="score" stroke="#3b82f6" strokeWidth={4} fill="url(#colorScore)" />
                     </AreaChart>
                  </ResponsiveContainer>
               </div>
            </div>
         </div>

         <div className="lg:col-span-4 p-5 sm:p-8 lg:p-12 rounded-[1.75rem] sm:rounded-[3.5rem] bg-background border border-border dark:border-border/50 relative overflow-hidden flex flex-col items-center justify-center text-center space-y-8 shadow-2xl">
            <div className="relative z-10 w-full space-y-8">
               <div className="space-y-1">
                  <h2 className="text-2xl font-black uppercase italic tracking-tighter text-foreground">Engagement <span className="text-brand-700 dark:text-brand-500">Pulse</span></h2>
                  <p className="text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground dark:text-muted-foreground/40">Present vs Absent Logic</p>
               </div>

               <div className="h-48 w-full relative">
                  <ResponsiveContainer width="100%" height="100%">
                     <PieChart>
                        <Pie data={attendanceData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={8} dataKey="value">
                           {attendanceData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                           ))}
                        </Pie>
                     </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                     <span className="text-3xl font-black text-foreground italic leading-none">{summary?.percentage || 100}%</span>
                     <span className="text-[8px] font-black uppercase tracking-widest text-brand-700 dark:text-brand-500 mt-1">OPERATIONAL</span>
                  </div>
               </div>

               <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-muted/50 border border-border dark:border-border/50 space-y-1">
                     <span className="text-[8px] font-black uppercase tracking-widest text-brand-700 dark:text-brand-500/60">Sessions Present</span>
                     <p className="text-xl font-black text-foreground">{summary?.present || 0}</p>
                  </div>
                  <div className="p-4 rounded-2xl bg-muted/50 border border-border dark:border-border/50 space-y-1">
                     <span className="text-[8px] font-black uppercase tracking-widest text-red-700 dark:text-red-500/60">Sessions Absent</span>
                     <p className="text-xl font-black text-foreground">{(summary?.total || 0) - (summary?.present || 0)}</p>
                  </div>
               </div>
            </div>
         </div>
      </div>



    </div>
  );
}
