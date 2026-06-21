'use client';

import { useEffect, useState } from 'react';
import { useLiveClasses } from '@/hooks/api/use-live-classes';
import { Button } from '@/components/ui/button';
import { Video, Radio, ArrowRight, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { LiveClass } from '@/types/live-class';

interface LiveAlertBannerProps {
  activeSessions?: LiveClass[];
  onJoin?: (id: string) => void;
}

export function LiveAlertBanner({ activeSessions: propSessions, onJoin }: LiveAlertBannerProps) {
  const { studentSessions: hookSessions, isStudentSessionsLoading, recordHeartbeat } = useLiveClasses();
  const [activeSession, setActiveSession] = useState<any>(null);
  const [isVisible, setIsVisible] = useState(true);

  const sessions = propSessions || hookSessions;

  useEffect(() => {
    if (sessions.length > 0) {
      // Find the first session that is 'live'
      const live = sessions.find(s => s.status === 'live');
      if (live) {
        setActiveSession(live);
      }
    }
  }, [sessions]);

  const handleJoin = () => {
    if (!activeSession) return;
    
    if (onJoin) {
      onJoin(activeSession._id);
    } else if (activeSession.joinUrl) {
      recordHeartbeat.mutate(activeSession._id);
      window.open(activeSession.joinUrl, '_blank');
    }
  };

  if (isStudentSessionsLoading || !activeSession || !isVisible) return null;

  return (
    <div className="relative group overflow-hidden rounded-[2rem] border border-red-500/20 bg-red-500/5 backdrop-blur-xl p-6 mb-8 animate-in fade-in slide-in-from-top-4 duration-1000">
      <div className="absolute top-0 right-0 p-4">
         <Button 
           variant="ghost" 
           size="icon" 
           onClick={() => setIsVisible(false)}
           className="h-6 w-6 rounded-full hover:bg-muted/50 opacity-40 hover:opacity-100"
         >
            <X className="h-3 w-3" />
         </Button>
      </div>

      <div className="flex flex-col md:flex-row items-center gap-6">
        <div className="relative flex-shrink-0">
          <div className="absolute inset-0 bg-red-500 rounded-2xl blur-xl opacity-20 animate-pulse" />
          <div className="relative w-16 h-16 rounded-[1.5rem] bg-red-500 flex items-center justify-center shadow-2xl shadow-red-500/40">
            <Radio className="h-8 w-8 text-foreground animate-bounce" />
          </div>
        </div>

        <div className="flex-1 text-center md:text-left space-y-2">
          <div className="flex items-center justify-center md:justify-start gap-2">
             <span className="flex h-2 w-2 rounded-full bg-red-500 animate-ping" />
             <span className="text-[10px] font-black uppercase tracking-[0.3em] text-red-400">Emergent Academic Broadcast</span>
          </div>
          <h2 className="text-2xl font-black tracking-tighter italic uppercase underline decoration-red-500/30">
            {activeSession.title}
          </h2>
          <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">
             Batch: <span className="text-foreground">{activeSession.batch?.name}</span> // Teacher: <span className="text-foreground">{activeSession.teacher?.user?.fullName}</span>
          </p>
        </div>

        <div className="flex-shrink-0 w-full md:w-auto">
          <Button 
            onClick={handleJoin}
            className="w-full md:w-auto h-14 px-10 rounded-[1.5rem] bg-white text-black hover:bg-red-500 hover:text-white transition-all font-black uppercase tracking-[0.2em] text-[11px] group shadow-2xl shadow-white/10"
          >
            Bridge Nexus <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
          </Button>
        </div>
      </div>

      {/* Decorative Matrix Lines */}
      <div className="absolute bottom-0 right-0 h-24 w-48 opacity-[0.03] pointer-events-none">
         <svg width="100%" height="100%" viewBox="0 0 100 100">
            <defs>
               <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
                  <path d="M 10 0 L 0 0 0 10" fill="none" stroke="currentColor" strokeWidth="0.5"/>
               </pattern>
            </defs>
            <rect width="100" height="100" fill="url(#grid)" />
         </svg>
      </div>
    </div>
  );
}
