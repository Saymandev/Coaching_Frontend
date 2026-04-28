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
      <div className="space-y-4">
        {[1, 2].map((i) => (
          <div key={i} className="h-20 w-full bg-white/[0.02] border border-white/5 rounded-2xl animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
            <Radio className="h-4 w-4 text-emerald-500 animate-pulse" />
          </div>
          <div>
            <h3 className="text-sm font-black uppercase italic tracking-[0.2em]">Upcoming <span className="text-emerald-500">Segments</span></h3>
            <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-muted-foreground/30">Temporal Schedule</p>
          </div>
        </div>
        {sessions.length > 0 && (
          <Badge variant="outline" className="text-[8px] font-black uppercase tracking-widest border-emerald-500/20 bg-emerald-500/5 text-emerald-500">
            {sessions.length} NODES
          </Badge>
        )}
      </div>

      <div className="space-y-4">
        {sessions.length === 0 ? (
          <div className="py-8 px-4 rounded-[2rem] border border-dashed border-white/10 flex flex-col items-center justify-center text-center gap-4">
             <div className="h-10 w-10 rounded-full bg-white/5 flex items-center justify-center">
                <Bell className="h-5 w-5 text-muted-foreground/20" />
             </div>
             <div className="space-y-1">
                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/40 italic">No scheduled transmissions detected.</p>
                <Link href="/courses/live">
                  <Button variant="ghost" className="text-[8px] font-black uppercase tracking-widest text-emerald-500/60 hover:text-emerald-500 mt-2">
                    Check Academy Full Schedule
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
              className="group flex items-center gap-4 p-4 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-emerald-500/30 transition-all hover:bg-emerald-500/[0.02]"
            >
              <div className="h-12 w-12 rounded-xl bg-white/5 border border-white/10 flex flex-col items-center justify-center group-hover:border-emerald-500/20 transition-all">
                <span className="text-[8px] font-black uppercase tracking-tighter text-muted-foreground/40">{format(new Date(session.scheduledAt), 'MMM')}</span>
                <span className="text-sm font-black text-white/90 leading-none">{format(new Date(session.scheduledAt), 'dd')}</span>
              </div>
              
              <div className="flex-1 min-w-0">
                <h4 className="text-[11px] font-black uppercase tracking-tight text-white/80 line-clamp-1 group-hover:text-emerald-400 transition-colors">
                  {session.title}
                </h4>
                <div className="flex items-center gap-2 mt-1">
                  <Clock className="h-3 w-3 text-muted-foreground/30" />
                  <span className="text-[9px] font-bold text-muted-foreground/40 uppercase tracking-widest">{format(new Date(session.scheduledAt), 'HH:mm')}</span>
                </div>
              </div>

              <Link href="/courses/live">
                <div className="h-8 w-8 rounded-lg bg-emerald-500/10 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all hover:bg-emerald-500/20 hover:scale-110">
                   <Video className="h-3.5 w-3.5 text-emerald-500" />
                </div>
              </Link>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
