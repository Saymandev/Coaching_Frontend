'use client';

import { Calendar, Clock, ChevronRight, Zap, Target } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface ScheduleItem {
  day: string;
  time: string;
  courseTitle: string;
  batchName: string;
}

interface NexusWeeklyTimelineProps {
  schedules?: ScheduleItem[];
}

export function NexusWeeklyTimeline({ schedules = [] }: NexusWeeklyTimelineProps) {
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long' });

  // Filter days that actually have events
  const activeSchedules = schedules.filter(s => days.includes(s.day));
  const activeDays = Array.from(new Set(activeSchedules.map(s => s.day)));

  // If no sessions scheduled at all, show a compact empty state
  if (schedules.length === 0) {
    return (
      <div className="p-6 sm:p-8 rounded-2xl sm:rounded-[2.5rem] border border-white/5 bg-white/[0.01] flex flex-col items-center justify-center text-center gap-3 sm:gap-4 group">
         <div className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-white/5 border border-white/10 group-hover:border-emerald-500/20 transition-all">
            <Target className="h-6 w-6 sm:h-8 sm:w-8 text-muted-foreground/20 group-hover:text-emerald-500/40 transition-all" />
         </div>
         <div className="space-y-1">
            <p className="text-[9px] sm:text-[10px] font-black uppercase tracking-[0.2em] sm:tracking-[0.3em] text-muted-foreground/40 italic">Temporal Grid Empty</p>
            <p className="text-[7px] sm:text-[8px] font-bold text-muted-foreground/20 uppercase tracking-widest leading-relaxed max-w-[200px]">No operational segments scheduled for this cycle.</p>
         </div>
      </div>
    );
  }

  return (
    <div className="space-y-3 sm:space-y-4">
      {/* Full 7-Day Weekly Grid */}
      <div className="space-y-1.5 sm:space-y-2">
        {days.map((day) => {
          const daySchedules = schedules.filter(s => s.day === day);
          const isToday = day === today;
          const hasEvents = daySchedules.length > 0;

          return (
            <motion.div 
              key={day} 
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className={cn(
                "flex items-center gap-2.5 sm:gap-3 p-2 sm:p-2.5 rounded-lg sm:rounded-xl border transition-all",
                isToday 
                  ? "bg-emerald-500/10 border-emerald-500/20 shadow-lg shadow-emerald-500/5" 
                  : hasEvents 
                    ? "bg-white/[0.02] border-white/5" 
                    : "bg-transparent border-transparent opacity-40"
              )}
            >
              <div className="w-8 sm:w-10 flex flex-col items-center flex-shrink-0">
                 <span className={cn(
                   "text-[8px] sm:text-[9px] font-black uppercase tracking-tighter",
                   isToday ? "text-emerald-500" : hasEvents ? "text-white/60" : "text-muted-foreground/30"
                 )}>{day.substring(0, 3)}</span>
                 {isToday && <Zap className="h-2 w-2 sm:h-2.5 sm:w-2.5 text-emerald-500 animate-pulse mt-0.5" />}
              </div>

              <div className="h-4 w-px bg-white/10 flex-shrink-0" />

              <div className="flex-1 min-w-0">
                 {hasEvents ? (
                    daySchedules.map((s, i) => (
                      <div key={i} className="flex items-center gap-1.5 min-w-0">
                         <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-tight text-white/80 truncate flex-1">{s.courseTitle}</span>
                         <span className="text-[7px] sm:text-[8px] font-black text-emerald-500/60 flex-shrink-0">{s.time}</span>
                      </div>
                    ))
                 ) : (
                    <span className="text-[7px] sm:text-[8px] font-bold text-muted-foreground/20 italic">—</span>
                 )}
              </div>
              
              {isToday && <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)] flex-shrink-0" />}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
