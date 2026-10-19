'use client';

import { useLiveClasses } from '@/hooks/api/use-live-classes';
import {
  Video,
  Wifi,
  CalendarDays,
  Clock,
  ExternalLink,
  Radio,
  ChevronRight
} from 'lucide-react';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';

export default function LiveAcademyPage() {
  const { currentSessions, upcomingSessions, isStudentSessionsLoading, isStudentSessionsError, retryStudentSessions, recordHeartbeat } = useLiveClasses();
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);

  useEffect(() => {
    if (!activeSessionId) return;

    // Initial heartbeat on join
    recordHeartbeat.mutate(activeSessionId);

    // Continuous heartbeat every 60 seconds
    const interval = setInterval(() => {
      recordHeartbeat.mutate(activeSessionId);
    }, 60000);

    return () => clearInterval(interval);
  }, [activeSessionId]);

  return (
    <div className="space-y-7 sm:space-y-12 pb-24 animate-in fade-in slide-in-from-bottom-4 duration-1000">

      {/* 1. Tactical Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-6">
        <div className="min-w-0 space-y-1">
           <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-blue-500/10 border border-blue-500/20">
                 <Video className="h-5 w-5 text-blue-700 dark:text-blue-400" />
              </div>
              <h1 className="text-3xl font-black uppercase italic tracking-tighter leading-none">
                Live <span className="text-blue-700 dark:text-blue-400">Academy</span>
              </h1>
           </div>
           <p className="ml-12 truncate text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.12em] sm:tracking-[0.2em] text-muted-foreground dark:text-muted-foreground/50">Real-time academic transmission hub</p>
        </div>

        <div className="w-fit px-3 sm:px-4 py-2 rounded-full border border-border dark:border-border/50 bg-muted/50 flex items-center gap-2 sm:gap-3">
           <div className="h-2 w-2 rounded-full bg-brand-500 animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
           <span className="text-[8px] sm:text-[10px] font-black uppercase tracking-widest text-brand-700 dark:text-brand-500/80">Synchronized with Node</span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-7 sm:gap-10 lg:grid-cols-12">

        {/* 2. Ongoing Transmissions (Left - Priority) */}
        <div className="lg:col-span-8 space-y-8">
           <div className="flex items-center gap-2 sm:gap-3 px-2">
              <Radio className="h-4 w-4 text-red-700 dark:text-red-500 animate-pulse" />
              <h2 className="text-[10px] sm:text-sm font-black uppercase tracking-[0.18em] sm:tracking-[0.3em] text-red-700 dark:text-red-500/60">Ongoing Transmissions</h2>
           </div>

           {isStudentSessionsLoading ? (
             <div className="h-64 rounded-[2.5rem] bg-muted/50 border border-border dark:border-border/50 animate-pulse" />
           ) : isStudentSessionsError ? (
             <div role="alert" className="rounded-2xl border border-border bg-card p-6 space-y-3">
               <p>Could not load your live classes. Please try again.</p>
               <Button variant="outline" onClick={() => retryStudentSessions()}>Try again</Button>
             </div>
           ) : currentSessions.length === 0 ? (
             <div className="p-10 sm:p-20 rounded-[1.75rem] sm:rounded-[2.5rem] border border-dashed border-border bg-muted/30 flex flex-col items-center justify-center text-center gap-4">
                <div className="relative">
                   <Wifi className="h-12 w-12 text-muted-foreground dark:text-muted-foreground/20" />
                   <div className="absolute inset-0 bg-red-500/5 blur-2xl rounded-full" />
                </div>
                <div className="space-y-1">
                   <h3 className="text-sm font-semibold text-foreground">No classes are live right now.</h3>
                   <p className="text-sm text-muted-foreground">Your upcoming classes appear in the schedule.</p>
                </div>
             </div>
           ) : (
             <div className="space-y-4 sm:space-y-6">
                {currentSessions.map((session: any) => (
                  <motion.div
                    key={session._id}
                    initial={{ scale: 0.98, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="relative group overflow-hidden rounded-[1.75rem] sm:rounded-[3rem] border border-red-500/20 bg-gradient-to-br from-red-500/5 to-transparent p-1 shadow-2xl"
                  >
                     <div className="absolute top-0 right-0 p-12 -m-4 bg-red-500/10 blur-3xl rounded-full opacity-50 group-hover:scale-150 transition-transform duration-700" />

                     <div className="relative rounded-[1.6rem] sm:rounded-[2.8rem] bg-card p-5 sm:p-8 lg:p-10 flex flex-col md:flex-row items-center gap-6 sm:gap-10">
                        <div className="relative shrink-0">
                           <div className="absolute inset-0 bg-red-500/20 blur-2xl rounded-full animate-pulse" />
                           <div className="relative h-24 w-24 rounded-[1.5rem] border border-red-500/30 bg-red-500/10 flex items-center justify-center">
                              <Radio className="h-10 w-10 text-red-700 dark:text-red-500" />
                           </div>
                        </div>

                        <div className="flex-1 space-y-4 text-center md:text-left">
                           <div className="min-w-0 space-y-2">
                              <div className="flex items-center justify-center md:justify-start gap-3">
                                 <Badge className="bg-red-500 text-white border-none animate-pulse px-3 py-1 text-[10px] font-black uppercase tracking-widest">Live Now</Badge>
                                 <span className="text-[9px] font-black text-muted-foreground dark:text-muted-foreground/40 uppercase tracking-[0.2em]">Matrix: {session.batch?.name || 'Academic Node'}</span>
                              </div>
                              <h3 className="line-clamp-2 text-2xl sm:text-3xl font-black uppercase tracking-tighter leading-tight italic group-hover:text-red-400 transition-colors">{session.title}</h3>
                           </div>
                           <p className="text-sm font-bold text-muted-foreground dark:text-muted-foreground/60 max-w-lg mb-6 leading-relaxed">
                              Accessing the current academic broadcast to synchronize with curriculum progress protocols.
                           </p>
                        </div>

                         <Button
                            onClick={() => {
                               try {
                                 const url = new URL(session.joinUrl);
                                 if (!['https:', 'http:'].includes(url.protocol)) return;
                                 setActiveSessionId(session._id);
                                 window.open(url.href, '_blank', 'noopener,noreferrer');
                               } catch { /* Invalid join links are not opened. */ }
                            }}
                            className="h-12 w-full md:w-auto sm:h-16 lg:h-20 px-5 sm:px-8 lg:px-10 rounded-xl sm:rounded-[1.5rem] bg-red-500 hover:bg-red-600 text-white font-black uppercase tracking-[0.15em] sm:tracking-[0.3em] text-[9px] sm:text-[10px] group/btn transition-all shadow-xl shadow-red-500/20 border-none"
                         >
                            Join class <ExternalLink className="ml-3 h-5 w-5 group-hover/btn:translate-x-1 transition-transform" />
                         </Button>
                     </div>
                  </motion.div>
                ))}
             </div>
           )}
        </div>

        {/* 3. Temporal Schedule (Right) */}
        <div className="lg:col-span-4 space-y-8">
           <div className="flex items-center gap-3 px-2">
              <CalendarDays className="h-4 w-4 text-blue-700 dark:text-blue-400/60" />
              <h2 className="text-sm font-black uppercase tracking-[0.3em] text-blue-700 dark:text-blue-400/60">Temporal Schedule</h2>
           </div>

           <div className="space-y-4">
              {upcomingSessions.length === 0 ? (
                 <div className="h-64 flex flex-col items-center justify-center text-muted-foreground dark:text-muted-foreground/20 italic rounded-[2.5rem] border border-border dark:border-border/50 bg-muted/30">
                    <span className="text-[10px] font-black uppercase tracking-widest">Schedule Clear</span>
                 </div>
              ) : (
                 upcomingSessions.map((session: any) => (
                    <div key={session._id} className="group p-4 sm:p-6 rounded-[1.5rem] sm:rounded-[2.5rem] bg-muted/50 border border-border dark:border-border/50 hover:border-blue-500/30 hover:bg-blue-500/[0.02] transition-all relative overflow-hidden">
                       <div className="flex items-center gap-3 sm:gap-6 relative z-10">
                          <div className="flex flex-col items-center justify-center px-4 py-3 rounded-2xl bg-muted/50 border border-border group-hover:border-blue-500/20 transition-all">
                             <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground dark:text-muted-foreground/50">{format(new Date(session.scheduledAt), 'MMM')}</span>
                             <span className="text-xl font-black tracking-tighter text-blue-700 dark:text-blue-400">{format(new Date(session.scheduledAt), 'dd')}</span>
                          </div>

                          <div className="flex-1 space-y-1">
                             <div className="flex items-center gap-2">
                                <Clock className="h-3 w-3 text-muted-foreground dark:text-muted-foreground/30" />
                                <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground dark:text-muted-foreground/40">{format(new Date(session.scheduledAt), 'HH:mm')}</span>
                             </div>
                             <h4 className="text-sm font-bold tracking-tight uppercase group-hover:text-blue-400 transition-colors line-clamp-1">{session.title}</h4>
                             <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground dark:text-muted-foreground/20 italic">{session.batch?.name}</p>
                          </div>

                          <ChevronRight className="h-4 w-4 text-muted-foreground dark:text-white/10 group-hover:text-blue-500 transition-all" />
                       </div>
                    </div>
                 ))
              )}
           </div>

           <div className="p-5 sm:p-8 rounded-[1.5rem] sm:rounded-[2rem] bg-indigo-500/10 border border-indigo-500/20 relative overflow-hidden group hover:bg-indigo-500/20 transition-all">
              <div className="absolute top-0 right-0 p-12 -m-4 bg-indigo-500/10 blur-2xl rounded-full" />
              <div className="relative z-10 space-y-4">
                 <h4 className="text-xs font-black uppercase tracking-widest text-indigo-700 dark:text-indigo-400">Tactical Tip</h4>
                 <p className="text-[11px] leading-relaxed text-muted-foreground dark:text-muted-foreground/70 italic uppercase font-bold">
                    Mark your calendar nodes for institutional updates to ensure zero latency in curriculum sync.
                 </p>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}
