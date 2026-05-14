'use client';

import { useState, useEffect } from 'react';

import { motion } from 'framer-motion';
import { useGamification } from '@/hooks/api/use-gamification';
import { useLiveClasses } from '@/hooks/api/use-live-classes';
import { useLearnerNexus } from '@/hooks/api/use-learner-nexus';
import { useExams } from '@/hooks/api/use-exams';
import { useResults } from '@/hooks/api/use-results';
import { useAssignments } from '@/hooks/api/use-assignments';
import { useAuthStore } from '@/store/use-auth-store';
import { NexusStatsHeader } from '@/modules/student/components/nexus-stats-header';
import { NexusUpcomingSessions } from '@/modules/student/components/nexus-upcoming-sessions';
import { NexusAchievementVault } from '@/modules/student/components/nexus-achievement-vault';
import { NexusWeeklyTimeline } from '@/modules/student/components/nexus-weekly-timeline';
import { NexusResumeEngine } from '@/modules/student/components/nexus-resume-engine';
import { NexusExamProtocol } from '@/modules/student/components/nexus-exam-protocol';
import { useRouter } from 'next/navigation';
import { 
  ShieldCheck, 
  Zap, 
  ChevronRight,
  LayoutGrid,
  History,
  FileText,
  Rocket,
  Search,
  ArrowRight,
  Target
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import Link from 'next/link';
import { cn } from '@/lib/utils';

export default function StudentDashboard() {
  const { user } = useAuthStore();
  const router = useRouter();
  const { syndicate, isLoading: isGamificationLoading } = useGamification();
  const { upcomingSessions, studentSessions, isStudentSessionsLoading } = useLiveClasses();
  const { enrollments, isLoading: isNexusLoading } = useLearnerNexus();
  const { assignments, isLoading: isAssignmentsLoading } = useAssignments();
  const { exams, ongoingExams, startExam, isLoading: isExamsLoading } = useExams({ excludeAttended: true });
  const { results, certificates, isLoading: isResultsLoading } = useResults();
  const [tacticalTip, setTacticalTip] = useState("");

  const isLoading = isGamificationLoading || isStudentSessionsLoading || isNexusLoading || isResultsLoading || isAssignmentsLoading;

  // 1. Dynamic Institutional Intelligence
  useEffect(() => {
    const tips = [
      "Accelerate your cognitive journey by synchronizing with daily curriculum streams.",
      "Peak performance detected. Maintain neural sync for maximum rewards.",
      "Institutional archives show 85% success for students submitting assignments within 48h.",
      "Advanced modules unlocked. Recalibrate your learning trajectory for higher XP gain.",
      "Neural link warning: Unallocated skill points detected. Optimize your talent tree."
    ];
    setTacticalTip(tips[Math.floor(Math.random() * tips.length)]);
  }, []);

  // 2. Tactical Subtitle Logic
  const getTacticalSubtitle = () => {
    const level = syndicate?.level || 1;
    if (level > 10) return "Strategic Commander: Neural link optimized. Elite sector clearance authorized.";
    if (level > 5) return "Tactical Officer: Synchronization active. Standard orbital protocols engaged.";
    return "Authorized access granted to institutional matrix. Tactical protocols are operational within your sector.";
  };

  // 3. Temporal Grid Mapping (Weekly Timeline) — Use ALL sessions for this week
  const getWeekRange = () => {
    const now = new Date();
    const dayOfWeek = now.getDay();
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));
    startOfWeek.setHours(0, 0, 0, 0);
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    endOfWeek.setHours(23, 59, 59, 999);
    return { startOfWeek, endOfWeek };
  };
  const { startOfWeek, endOfWeek } = getWeekRange();
  const allSessions = studentSessions || [];
  const thisWeekSessions = allSessions.filter((session: any) => {
    const d = new Date(session.scheduledAt);
    return d >= startOfWeek && d <= endOfWeek;
  });
  const mappedSchedules = thisWeekSessions.map((session: any) => ({
    day: new Date(session.scheduledAt).toLocaleDateString('en-US', { weekday: 'long' }),
    time: new Date(session.scheduledAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }),
    courseTitle: session.title,
    batchName: session.batch?.name || 'Class Segment'
  }));

  // Shared Exam Launch Handler
  const handleExamLaunch = (examId: string) => {
    startExam.mutate(examId, {
      onSuccess: (data) => {
        router.push(`/courses/exams/${data.attemptId}`);
      }
    });
  };

  return (
    <div className="max-w-[1400px] mx-auto space-y-8 md:space-y-12 pb-20 animate-in fade-in slide-in-from-bottom-4 duration-1000">
      
      {/* ════════════════════════════════════════════════════════════════ */}
      {/* 1. HERO: Tactical Command Center */}
      {/* ════════════════════════════════════════════════════════════════ */}
      <section className="relative overflow-hidden rounded-2xl sm:rounded-[2.5rem] lg:rounded-[3.5rem] border border-white/5 bg-[#030303] shadow-2xl p-1 sm:p-1.5 group">
         {/* Dynamic Grid Background with Glows */}
         <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))] opacity-10 pointer-events-none" />
         <div className="absolute top-0 right-0 p-24 sm:p-48 -m-12 sm:-m-24 bg-emerald-500/10 blur-[100px] sm:blur-[140px] rounded-full animate-pulse transition-all duration-[3000ms]" />
         <div className="absolute bottom-0 left-0 p-24 sm:p-48 -m-12 sm:-m-24 bg-blue-500/5 blur-[80px] sm:blur-[120px] rounded-full" />
         
         <div className="relative rounded-2xl sm:rounded-[2rem] lg:rounded-[3.4rem] bg-[#080808]/50 backdrop-blur-xl md:backdrop-blur-3xl p-5 sm:p-8 md:p-10 lg:p-14 border border-white/[0.02]">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
               
               {/* Left: Tactical Identity */}
               <div className="space-y-5 sm:space-y-6 md:space-y-8 relative z-10">
                  <div className="space-y-3 md:space-y-4">
                     <div className="flex items-center gap-2 md:gap-3">
                        <div className="h-1.5 w-1.5 md:h-2 md:w-2 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.8)] animate-ping" />
                        <span className="text-[8px] sm:text-[9px] md:text-[10px] font-black uppercase tracking-[0.3em] sm:tracking-[0.4em] md:tracking-[0.6em] text-emerald-500/80 italic">Neural Link: Synchronized</span>
                     </div>
                     <div className="space-y-0.5 md:space-y-1">
                        <h1 className="text-2xl sm:text-3xl md:text-5xl lg:text-7xl font-black uppercase italic tracking-tighter leading-[0.9]">
                          <span className="text-white/20">Active</span> <br/>
                          <span className="text-white">Commander</span> <br/>
                          <span className="bg-gradient-to-r from-emerald-400 to-emerald-600 bg-clip-text text-transparent drop-shadow-2xl">{user?.fullName?.split(' ')[0]}</span>
                        </h1>
                     </div>
                      <p className="text-[8px] sm:text-[9px] md:text-[11px] font-bold text-muted-foreground/40 leading-relaxed max-w-sm uppercase tracking-wider italic decoration-emerald-500/20 underline underline-offset-8 hidden sm:block">
                        {getTacticalSubtitle()}
                      </p>
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3 md:gap-4 pt-2 md:pt-4">
                     <Link href="/courses" className="w-full sm:w-auto">
                        <Button className="h-11 sm:h-12 md:h-14 px-5 sm:px-6 md:px-10 rounded-xl md:rounded-2xl bg-white text-black hover:bg-emerald-500 hover:text-black transition-all duration-500 font-black uppercase tracking-[0.15em] sm:tracking-[0.2em] text-[9px] md:text-[10px] gap-2 group shadow-xl shadow-white/5 w-full sm:w-auto">
                           Enter Study Matrix <Rocket className="h-3 w-3 md:h-4 md:w-4 group-hover:-translate-y-1 group-hover:translate-x-1 transition-transform" />
                        </Button>
                     </Link>
                     <div className="flex gap-2.5 sm:gap-3">
                       <Link href="/courses/live" className="flex-1 sm:flex-none">
                          <Button variant="outline" className="h-11 sm:h-12 md:h-14 px-5 sm:px-6 md:px-10 rounded-xl md:rounded-2xl border-white/10 bg-white/5 hover:bg-white/10 text-white font-black uppercase tracking-[0.15em] sm:tracking-[0.2em] text-[9px] md:text-[10px] gap-2 w-full sm:w-auto">
                             Live Academy
                          </Button>
                       </Link>
                       <Link href="/courses/exams/routine" className="flex-1 sm:flex-none">
                          <Button variant="outline" className="h-11 sm:h-12 md:h-14 px-5 sm:px-6 md:px-10 rounded-xl md:rounded-2xl border-blue-500/20 bg-blue-500/5 hover:bg-blue-500/10 text-blue-500 font-black uppercase tracking-[0.15em] sm:tracking-[0.2em] text-[9px] md:text-[10px] gap-2 w-full sm:w-auto">
                             Admit & Routine
                          </Button>
                       </Link>
                     </div>
                  </div>
               </div>

               {/* Right: Integrated Sync Modules (Stats Grid) */}
               <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2.5 sm:gap-3 md:gap-4 relative">
                  <div className="absolute inset-0 bg-emerald-500/5 blur-3xl rounded-full hidden lg:block" />
                  
                  <div className="relative group p-4 sm:p-5 md:p-8 rounded-2xl sm:rounded-[1.5rem] md:rounded-[2.5rem] bg-white/[0.02] border border-white/5 flex flex-col items-center justify-center gap-1 md:gap-2 hover:border-emerald-500/30 transition-all duration-500">
                     <div className="absolute top-1.5 md:top-2 right-2.5 sm:right-3 md:right-4 text-[7px] md:text-[8px] font-black text-emerald-500/20 uppercase tracking-widest">IQ Index</div>
                     <span className="text-xl sm:text-2xl md:text-4xl font-black italic text-emerald-500 drop-shadow-[0_0_15px_rgba(16,185,129,0.3)]">{syndicate?.level || 1}</span>
                     <span className="text-[7px] sm:text-[7px] md:text-[8px] font-black uppercase tracking-[0.15em] sm:tracking-[0.2em] text-muted-foreground/30">Intelligence</span>
                  </div>

                  <div className="relative group p-4 sm:p-5 md:p-8 rounded-2xl sm:rounded-[1.5rem] md:rounded-[2.5rem] bg-white/[0.02] border border-white/5 flex flex-col items-center justify-center gap-1 md:gap-2 hover:border-amber-500/30 transition-all duration-500">
                     <div className="absolute top-1.5 md:top-2 right-2.5 sm:right-3 md:right-4 text-[7px] md:text-[8px] font-black text-amber-500/20 uppercase tracking-widest">Cognitive</div>
                     <span className="text-xl sm:text-2xl md:text-4xl font-black italic text-amber-500 drop-shadow-[0_0_15px_rgba(245,158,11,0.3)]">{syndicate?.totalXP || syndicate?.xp || 0}</span>
                     <span className="text-[7px] sm:text-[7px] md:text-[8px] font-black uppercase tracking-[0.15em] sm:tracking-[0.2em] text-muted-foreground/30">Neural XP</span>
                  </div>

                  <div className="relative group p-4 sm:p-5 md:p-8 rounded-2xl sm:rounded-[1.5rem] md:rounded-[2.5rem] bg-white/[0.02] border border-white/5 flex flex-col items-center justify-center gap-1 md:gap-2 hover:border-blue-500/30 transition-all duration-500">
                     <div className="absolute top-1.5 md:top-2 right-2.5 sm:right-3 md:right-4 text-[7px] md:text-[8px] font-black text-blue-500/20 uppercase tracking-widest">Position</div>
                     <span className="text-xl sm:text-2xl md:text-4xl font-black italic text-blue-500 drop-shadow-[0_0_15px_rgba(59,130,246,0.3)]">#{syndicate?.globalRank || 'N/A'}</span>
                     <span className="text-[7px] sm:text-[7px] md:text-[8px] font-black uppercase tracking-[0.15em] sm:tracking-[0.2em] text-muted-foreground/30">Academy Rank</span>
                  </div>

                  <div className="relative group p-4 sm:p-5 md:p-8 rounded-2xl sm:rounded-[1.5rem] md:rounded-[2.5rem] bg-white/[0.02] border border-white/5 flex flex-col items-center justify-center gap-1 md:gap-2 hover:border-purple-500/30 transition-all duration-500">
                     <div className="absolute top-1.5 md:top-2 right-2.5 sm:right-3 md:right-4 text-[7px] md:text-[8px] font-black text-purple-500/20 uppercase tracking-widest">Merit</div>
                     <span className="text-xl sm:text-2xl md:text-4xl font-black italic text-purple-500 drop-shadow-[0_0_15px_rgba(168,85,247,0.3)]">{syndicate?.badges?.length || 0}</span>
                     <span className="text-[7px] sm:text-[7px] md:text-[8px] font-black uppercase tracking-[0.15em] sm:tracking-[0.2em] text-muted-foreground/30">Badges</span>
                  </div>
               </div>

            </div>
         </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════ */}
      {/* MOBILE ONLY: Exam Protocol (Promoted for Mobile UX) */}
      {/* On mobile, exams should be immediately visible — not buried at the bottom */}
      {/* ════════════════════════════════════════════════════════════════ */}
      {ongoingExams.length > 0 && (
        <div className="lg:hidden">
          <NexusExamProtocol 
            activeExams={ongoingExams.slice(0, 5)} 
            results={results}
            onLaunch={handleExamLaunch}
          />
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════════ */}
      {/* 2. BODY: Main Content + Sidebar */}
      {/* ════════════════════════════════════════════════════════════════ */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] xl:grid-cols-[1fr_360px] gap-6 md:gap-8">
        
        {/* Left: Tactical Mission Control (Main Content) */}
        <div className="space-y-8 md:space-y-10 min-w-0">
           
           {/* Section 1: Active Protocols Grid (Enrolled Courses) */}
           <div className="space-y-4 sm:space-y-6">
              <div className="flex items-center justify-between px-1 sm:px-2">
                 <div className="flex items-center gap-2 sm:gap-3">
                    <Target className="h-4 w-4 sm:h-5 sm:w-5 text-emerald-500" />
                    <h2 className="text-base sm:text-lg font-black uppercase italic tracking-tighter">Current <span className="text-emerald-500">Operation Pulse</span></h2>
                 </div>
                 <Link href="/courses" className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-muted-foreground/40 hover:text-emerald-500 transition-colors">Tactical Overview</Link>
              </div>

              {!isLoading && enrollments.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5 md:gap-6">
                  {enrollments.slice(0, 3).map((enrollment: any) => (
                    <Link 
                      key={enrollment._id}
                      href={`/courses/watch/${(enrollment.batch as any)?.course?._id}`}
                      className="group relative min-h-[140px] sm:min-h-[160px] md:min-h-[180px] rounded-2xl sm:rounded-[2rem] md:rounded-[2.5rem] border border-white/5 bg-[#0a0a0a] p-5 sm:p-6 hover:border-emerald-500/40 transition-all shadow-xl overflow-hidden flex flex-col justify-between"
                    >
                       <div className="absolute top-0 right-0 p-8 opacity-0 group-hover:opacity-5 transition-all scale-150 transform">
                          <Rocket className="h-24 w-24 text-emerald-500" />
                       </div>
                       <div className="space-y-3 sm:space-y-4 relative z-10">
                          <div className="flex items-start justify-between">
                             <div className="space-y-1 min-w-0 flex-1 mr-2">
                                <h4 className="text-xs sm:text-sm font-black tracking-tight leading-tight uppercase group-hover:text-emerald-400 transition-colors line-clamp-2">{(enrollment.batch as any)?.course?.title}</h4>
                                <p className="text-[8px] sm:text-[9px] font-black text-muted-foreground/20 uppercase tracking-widest italic">{(enrollment.batch as any)?.name}</p>
                             </div>
                             <ChevronRight className="h-4 w-4 text-white/10 group-hover:text-emerald-500 flex-shrink-0 mt-0.5" />
                          </div>
                          <div className="space-y-1.5 sm:space-y-2">
                             <div className="flex items-center justify-between text-[8px] sm:text-[9px] font-black tracking-widest uppercase">
                                <span className="text-muted-foreground/30">Curriculum Sync</span>
                                <span className="text-emerald-500">{Math.min(100, enrollment.progressPercentage || 0)}%</span>
                             </div>
                             <Progress value={Math.min(100, enrollment.progressPercentage || 0)} className="h-1 bg-white/5" />
                          </div>
                       </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <NexusResumeEngine enrollments={enrollments} isLoading={isLoading} />
              )}
           </div>

           {/* Section 2: Upcoming Sessions + Mission Log (Assignments) */}
           <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 md:gap-8">
              {/* Upcoming Segments */}
              <div className="space-y-6 bg-white/[0.01] border border-white/5 rounded-2xl sm:rounded-[2rem] md:rounded-[3rem] p-5 sm:p-6 md:p-8">
                 <NexusUpcomingSessions sessions={upcomingSessions} isLoading={isLoading} />
              </div>

              {/* Mission Archive (Assignments) */}
              <div className="space-y-6 bg-white/[0.01] border border-white/5 rounded-2xl sm:rounded-[2rem] md:rounded-[3rem] p-5 sm:p-6 md:p-8">
                 <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 sm:gap-3">
                       <div className="p-1.5 sm:p-2 rounded-lg sm:rounded-xl bg-blue-500/10 border border-blue-500/20">
                          <FileText className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-blue-400" />
                       </div>
                       <h3 className="text-xs sm:text-sm font-black uppercase tracking-[0.15em] sm:tracking-[0.2em] italic">Mission <span className="text-blue-400">Log</span></h3>
                    </div>
                 </div>
                 
                 <div className="space-y-2.5 sm:space-y-3">
                    {assignments.length > 0 ? assignments.slice(0, 3).map((a:any) => (
                      <div key={a._id} className="flex items-center justify-between p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-white/[0.02] border border-white/5 hover:border-blue-500/30 transition-all gap-3">
                        <div className="flex flex-col gap-0.5 sm:gap-1 min-w-0 flex-1">
                          <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-tight truncate">{a.title}</span>
                          <span className="text-[7px] sm:text-[8px] font-black text-muted-foreground/40 uppercase">DUE: {new Date(a.dueDate).toLocaleDateString()}</span>
                        </div>
                        <Button className="h-6 sm:h-7 px-2.5 sm:px-3 text-[7px] sm:text-[8px] font-black uppercase tracking-widest bg-blue-500 hover:bg-blue-600 text-white rounded-md sm:rounded-lg flex-shrink-0">Deploy</Button>
                      </div>
                    )) : (
                      <div className="h-20 sm:h-24 flex flex-col items-center justify-center text-[8px] sm:text-[9px] font-black text-muted-foreground/20 italic uppercase tracking-widest">No active segments.</div>
                    )}
                 </div>
              </div>
           </div>

           {/* Section 3: Achievements Row */}
           <NexusAchievementVault 
             badges={syndicate?.badges || []} 
             achievements={certificates}
             isLoading={isLoading} 
           />
        </div>

        {/* ════════════════════════════════════════════════════════════════ */}
        {/* Right: Operational Status Sidebar */}
        {/* On mobile, this stacks below. On desktop, it's the right column */}
        {/* ════════════════════════════════════════════════════════════════ */}
        <div className="space-y-6 md:space-y-8">
           {/* Examination Protocol (Desktop version — hidden on mobile where it's promoted above) */}
           <div className={cn(ongoingExams.length > 0 ? "hidden lg:block" : "block")}>
             <NexusExamProtocol 
               activeExams={ongoingExams.slice(0, 5)} 
               results={results}
               onLaunch={handleExamLaunch}
             />
           </div>

           {/* Tactical Weekly Timeline */}
           <div className="bg-[#050505] border border-white/5 rounded-2xl sm:rounded-[2rem] md:rounded-[3rem] p-5 sm:p-6 md:p-8 relative overflow-hidden">
              <div className="flex items-center gap-2 sm:gap-3 mb-6 sm:mb-8">
                 <div className="p-1.5 sm:p-2 rounded-lg sm:rounded-xl bg-orange-500/10 border border-orange-500/20">
                    <History className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-orange-500" />
                 </div>
                 <h3 className="text-xs sm:text-sm font-black uppercase italic tracking-[0.15em] sm:tracking-[0.2em]">Growth <span className="text-orange-500">Vector</span></h3>
              </div>
               <NexusWeeklyTimeline schedules={mappedSchedules} />
           </div>

           {/* Operational Broadcaster (Tip Card) */}
           <div className="p-5 sm:p-6 md:p-8 rounded-2xl sm:rounded-[2rem] md:rounded-[2.5rem] bg-indigo-500/10 border border-indigo-500/20 relative group overflow-hidden">
              <div className="absolute top-0 right-0 p-8 sm:p-12 -m-4 bg-indigo-500/10 blur-2xl group-hover:scale-150 transition-all duration-700" />
              <div className="relative z-10 space-y-3 sm:space-y-4">
                 <div className="flex items-center gap-2">
                    <Zap className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-indigo-400" />
                    <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-[0.2em] sm:tracking-[0.3em] text-indigo-400">Institutional Tip</span>
                 </div>
                  <p className="text-[10px] sm:text-xs font-bold leading-relaxed text-muted-foreground/70 uppercase tracking-wider italic">
                    "{tacticalTip || "Synchronizing with academy archives for latest tactical briefing..."}"
                  </p>
                 <Link href="/courses">
                    <Button variant="ghost" className="p-0 text-[8px] sm:text-[9px] font-black uppercase tracking-widest text-indigo-400 hover:text-indigo-300">
                      Access Curriculum Matrix <ChevronRight className="ml-1 h-3 w-3" />
                    </Button>
                 </Link>
              </div>
           </div>
        </div>

      </div>
    </div>
  );
}
