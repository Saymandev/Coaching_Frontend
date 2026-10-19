'use client';

import { Calendar, Clock, Video, Radio, Bell } from 'lucide-react';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

interface Session {
  _id: string;
  title: string;
  scheduledAt: string;
  batch: {
    name: string;
  };
}

interface NexusUpcomingSessionsProps {
  sessions: Session[];
  isLoading: boolean;
}

export function NexusUpcomingSessions({ sessions, isLoading }: NexusUpcomingSessionsProps) {
  if (isLoading) {
    return (
      <div className="space-y-3 sm:space-y-4">
        {[1, 2].map((i) => (
          <div key={i} className="h-16 sm:h-20 w-full bg-muted/50 border border-border dark:border-border/50 rounded-xl sm:rounded-2xl animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-5 sm:space-y-6 md:space-y-8">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="p-1.5 sm:p-2 rounded-lg sm:rounded-xl bg-brand-500/10 border border-brand-500/20">
            <Radio className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-brand-700 dark:text-brand-500 animate-pulse" />
          </div>
          <div>
            <h3 className="text-xs sm:text-sm font-black uppercase italic tracking-[0.15em] sm:tracking-[0.2em]">Upcoming <span className="text-brand-700 dark:text-brand-500">classes</span></h3>
            <p className="text-[8px] max-sm:text-xs sm:text-[9px] font-bold uppercase tracking-[0.15em] sm:tracking-[0.2em] text-muted-foreground dark:text-muted-foreground/30 max-sm:text-muted-foreground">Your next live sessions</p>
          </div>
        </div>
        {sessions.length > 0 && (
          <Badge variant="outline" className="text-[7px] max-sm:text-xs sm:text-[8px] font-black uppercase tracking-widest border-brand-500/20 bg-brand-500/5 text-brand-700 dark:text-brand-500 flex-shrink-0">
            {sessions.length} classes
          </Badge>
        )}
      </div>

      <div className="space-y-3 sm:space-y-4">
        {sessions.length === 0 ? (
          <div className="py-6 sm:py-8 px-4 rounded-xl sm:rounded-[2rem] border border-dashed border-border flex flex-col items-center justify-center text-center gap-3 sm:gap-4">
             <div className="h-8 w-8 sm:h-10 sm:w-10 rounded-full bg-muted/50 flex items-center justify-center">
                <Bell className="h-4 w-4 sm:h-5 sm:w-5 text-muted-foreground dark:text-muted-foreground/20 max-sm:text-muted-foreground" />
             </div>
             <div className="space-y-1">
                <p className="text-[9px] max-sm:text-xs sm:text-[10px] font-black uppercase tracking-widest text-muted-foreground dark:text-muted-foreground/40 max-sm:text-muted-foreground italic">No upcoming classes yet.</p>
                <Link href="/courses/live">
                  <Button variant="ghost" className="text-[7px] max-sm:text-xs sm:text-[8px] font-black uppercase tracking-widest text-brand-700 dark:text-brand-500/60 hover:text-brand-500 mt-1 sm:mt-2 h-auto p-1">
                    View class schedule
                  </Button>
                </Link>
             </div>
          </div>
        ) : (
          sessions.map((session, idx) => (
            <motion.div
              key={session._id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="group flex items-center gap-3 sm:gap-4 p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-muted/50 border border-border dark:border-border/50 hover:border-brand-500/30 transition-all hover:bg-brand-500/[0.02]"
            >
              <div className="h-10 w-10 sm:h-12 sm:w-12 rounded-lg sm:rounded-xl bg-muted/50 border border-border flex flex-col items-center justify-center group-hover:border-brand-500/20 transition-all flex-shrink-0">
                <span className="text-[7px] max-sm:text-xs sm:text-[8px] font-black uppercase tracking-tighter text-muted-foreground dark:text-muted-foreground/40 max-sm:text-muted-foreground">{format(new Date(session.scheduledAt), 'MMM')}</span>
                <span className="text-xs sm:text-sm font-black text-foreground/90 leading-none">{format(new Date(session.scheduledAt), 'dd')}</span>
              </div>

              <div className="flex-1 min-w-0">
                <h4 className="text-[10px] max-sm:text-xs sm:text-[11px] font-black uppercase tracking-tight text-foreground/80 line-clamp-2 group-hover:text-brand-400 transition-colors">
                  {session.title}
                </h4>
                <div className="flex items-center gap-1.5 sm:gap-2 mt-0.5 sm:mt-1">
                  <Clock className="h-2.5 w-2.5 sm:h-3 sm:w-3 text-muted-foreground dark:text-muted-foreground/30 max-sm:text-muted-foreground flex-shrink-0" />
                  <span className="text-[8px] max-sm:text-xs sm:text-[9px] font-bold text-muted-foreground dark:text-muted-foreground/40 max-sm:text-muted-foreground uppercase tracking-widest">{format(new Date(session.scheduledAt), 'HH:mm')}</span>
                </div>
              </div>

              <Link href="/courses/live" aria-label={"View live class: " + session.title}>
                <div className="h-11 w-11 sm:h-8 sm:w-8 rounded-md sm:rounded-lg bg-brand-500/10 flex items-center justify-center sm:opacity-0 sm:group-hover:opacity-100 transition-all hover:bg-brand-500/20 hover:scale-110 flex-shrink-0">
                   <Video className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-brand-700 dark:text-brand-500" />
                </div>
              </Link>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
