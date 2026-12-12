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
      <div className="p-6 sm:p-8 rounded-2xl sm:rounded-[2.5rem] border border-border dark:border-border/50 bg-muted/30 flex flex-col items-center justify-center text-center gap-3 sm:gap-4 group">
         <div className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-muted/50 border border-border group-hover:border-brand-500/20 transition-all">
            <Target className="h-6 w-6 sm:h-8 sm:w-8 text-muted-foreground dark:text-muted-foreground max-sm:text-muted-foreground group-hover:text-brand-500/40 transition-all" />
         </div>
         <div className="space-y-1">
            <p className="text-xs sm:text-xs font-semibold normal-case tracking-[0.2em] sm:tracking-[0.3em] text-muted-foreground dark:text-muted-foreground max-sm:text-muted-foreground italic">No classes scheduled</p>
            <p className="text-xs sm:text-xs font-bold text-muted-foreground dark:text-muted-foreground max-sm:text-muted-foreground normal-case tracking-widest leading-relaxed max-w-[200px]">There are no classes scheduled for this week.</p>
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
                  ? "bg-brand-500/10 border-brand-500/20 shadow-lg shadow-brand-500/5"
                  : hasEvents
                    ? "bg-muted/50 border-border dark:border-border/50"
                    : "bg-transparent border-transparent opacity-40"
              )}
            >
              <div className="w-8 sm:w-10 flex flex-col items-center flex-shrink-0">
                 <span className={cn(
                   "text-xs sm:text-xs font-semibold normal-case tracking-tighter",
                   isToday ? "text-brand-700 dark:text-brand-500" : hasEvents ? "text-muted-foreground" : "text-muted-foreground dark:text-muted-foreground max-sm:text-muted-foreground"
                 )}>{day.substring(0, 3)}</span>
                 {isToday && <Zap className="h-2 w-2 sm:h-2.5 sm:w-2.5 text-brand-700 dark:text-brand-500 animate-pulse mt-0.5" />}
              </div>

              <div className="h-4 w-px bg-muted flex-shrink-0" />

              <div className="flex-1 min-w-0">
                 {hasEvents ? (
                    daySchedules.map((s, i) => (
                      <div key={i} className="flex items-center gap-1.5 min-w-0">
                         <span className="text-xs sm:text-xs font-semibold normal-case tracking-tight text-foreground/80 truncate flex-1">{s.courseTitle}</span>
                         <span className="text-xs sm:text-xs font-semibold text-brand-700 dark:text-brand-400 flex-shrink-0">{s.time}</span>
                      </div>
                    ))
                 ) : (
                    <span className="text-xs sm:text-xs font-bold text-muted-foreground dark:text-muted-foreground max-sm:text-muted-foreground italic">—</span>
                 )}
              </div>

              {isToday && <div className="h-1.5 w-1.5 rounded-full bg-brand-500 shadow-[0_0_8px_rgba(16,185,129,0.8)] flex-shrink-0" />}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
