'use client';

import { QrCode, ShieldCheck, Activity, Target, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';

interface NexusPresenceCheckinProps {
  summary: {
    percentage: number;
    total: number;
    present: number;
  } | null;
  onScan: () => void;
}

export function NexusPresenceCheckin({ summary, onScan }: NexusPresenceCheckinProps) {
  return (
    <div className="rounded-[2.5rem] border border-border dark:border-border/50 bg-card p-8 space-y-8 shadow-2xl relative overflow-hidden">
       <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 blur-[60px] rounded-full -translate-y-1/2 translate-x-1/2" />

       <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
             <div className="p-3 rounded-2xl bg-blue-500/10 border border-blue-500/20">
                <Activity className="h-6 w-6 text-blue-700 dark:text-blue-400" />
             </div>
             <div>
                <h3 className="text-xl font-black uppercase italic tracking-tighter">Attendance <span className="text-blue-700 dark:text-blue-400">Record</span></h3>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground dark:text-muted-foreground/40">Engagement Tracking</p>
             </div>
          </div>

          <div className="text-right">
             <span className="text-4xl font-black tracking-tighter text-blue-700 dark:text-blue-400">{summary?.percentage || 0}%</span>
             <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground dark:text-muted-foreground/30">Attendance Rate</p>
          </div>
       </div>

       <div className="grid grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-muted/50 border border-border dark:border-border/50 space-y-1">
             <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground dark:text-muted-foreground/40">Sessions</span>
             <p className="text-xl font-black tracking-tight">{summary?.total || 0}</p>
          </div>
          <div className="p-4 rounded-2xl bg-muted/50 border border-border dark:border-border/50 space-y-1">
             <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground dark:text-muted-foreground/40">Verified</span>
             <p className="text-xl font-black tracking-tight text-brand-700 dark:text-brand-500">{summary?.present || 0}</p>
          </div>
       </div>

       <Button
         onClick={onScan}
         className="w-full h-20 rounded-[1.5rem] bg-blue-600 hover:bg-blue-500 text-white shadow-xl shadow-blue-600/20 group relative overflow-hidden"
       >
          <div className="absolute inset-x-0 bottom-0 h-1 bg-accent transform scale-x-0 group-hover:scale-x-100 transition-transform SCHOOL-left duration-500" />
          <div className="flex items-center justify-center gap-4">
             <QrCode className="h-6 w-6" />
             <span className="text-xs font-black uppercase tracking-[0.4em]">Check-in Now</span>
          </div>
       </Button>

       <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-blue-500/5 border border-blue-500/10">
          <ShieldCheck className="h-4 w-4 text-blue-700 dark:text-blue-400" />
          <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-blue-700 dark:text-blue-400/80">Secure Check-in Ready</span>
       </div>
    </div>
  );
}
