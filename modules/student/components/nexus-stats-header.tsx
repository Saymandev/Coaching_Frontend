'use client';

import { useAuthStore } from '@/store/use-auth-store';
import {
  Terminal,
  Cpu,
  ShieldCheck,
  Zap,
  Award,
  Trophy,
  Rocket
} from 'lucide-react';
import { motion } from 'framer-motion';

interface NexusStatsHeaderProps {
  profile: any;
  isLoading: boolean;
}

export function NexusStatsHeader({ profile, isLoading }: NexusStatsHeaderProps) {
  const { user } = useAuthStore();

  const stats = [
    { label: 'Level', value: profile?.level || 1, icon: Cpu, color: 'text-blue-700 dark:text-blue-500', bg: 'bg-blue-500/10' },
    { label: 'XP Points', value: profile?.xp || 0, icon: Zap, color: 'text-amber-700 dark:text-amber-500', bg: 'bg-amber-500/10' },
    { label: 'XP Rank', value: `#${profile?.globalRank || 'N/A'}`, icon: Trophy, color: 'text-brand-700 dark:text-brand-500', bg: 'bg-brand-500/10' },
    { label: 'Badges earned', value: profile?.badges?.length || 0, icon: Award, color: 'text-purple-700 dark:text-purple-500', bg: 'bg-purple-500/10' },
  ];

  if (isLoading) {
    return (
      <div className="h-48 w-full bg-muted/50 border border-border dark:border-border/50 rounded-[2.5rem] animate-pulse" />
    );
  }

  return (
    <div className="relative group overflow-hidden rounded-[2.5rem] border border-border dark:border-border/50 bg-card p-6 md:p-8 lg:p-12 shadow-2xl">
      {/* Abstract Background Elements */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-brand-500/5 blur-[120px] rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-500/5 blur-[100px] rounded-full translate-y-1/2 -translate-x-1/2 pointer-events-none" />

      <div className="relative z-10 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-12">
        <div className="space-y-6 flex-1">
          <div className="flex items-center gap-3">
             <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-700 dark:text-brand-500">
                <Terminal className="h-3 w-3" />
                <span className="text-[10px] font-black uppercase tracking-[0.4em]">Profile Authenticated</span>
             </div>
             <motion.div
               animate={{ scale: [1, 1.2, 1] }}
               transition={{ repeat: Infinity, duration: 2 }}
               className="h-2 w-2 rounded-full bg-brand-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]"
             />
          </div>

          <div className="space-y-2">
            <h1 className="text-4xl md:text-5xl lg:text-7xl font-black uppercase italic tracking-tighter leading-none">
              Welcome Back,
              <span className="text-brand-700 dark:text-brand-500 leading-normal">{user?.fullName.split(' ')[0]}</span>
            </h1>
            <p className="text-muted-foreground dark:text-muted-foreground/60 text-xs lg:text-sm font-bold uppercase tracking-[0.2em] max-w-xl italic">
               You are on track with your studies. Keep up the good work!
            </p>
          </div>

          <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-3 md:gap-4 pt-4">
             {stats.map((stat, i) => (
               <div key={i} className="flex items-center gap-2 md:gap-3 px-3 md:px-4 py-2 md:py-3 rounded-2xl bg-muted/10 border border-border group-hover:border-border transition-all min-w-0">
                  <div className={`p-1.5 md:p-2 rounded-xl shrink-0 ${stat.bg}`}>
                     <stat.icon className={`h-3.5 w-3.5 md:h-4 md:w-4 ${stat.color}`} />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-[7px] md:text-[9px] font-black uppercase tracking-widest text-muted-foreground dark:text-muted-foreground/40 truncate">{stat.label}</h4>
                    <p className="text-xs md:text-sm font-black tracking-tight truncate">{stat.value}</p>
                  </div>
               </div>
             ))}
          </div>
        </div>

        {/* Visual Rank Badge */}
        <div className="relative flex-shrink-0 lg:w-48 lg:h-48 flex items-center justify-center">
            <div className="absolute inset-0 bg-brand-500/10 blur-3xl rounded-full animate-pulse" />
            <div className="relative w-32 h-32 rounded-[2.5rem] bg-gradient-to-br from-brand-500/20 to-blue-500/20 border border-border flex flex-col items-center justify-center backdrop-blur-sm group-hover:scale-110 transition-transform duration-500">
               <Rocket className="h-8 w-8 text-brand-700 dark:text-brand-500 mb-2" />
               <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground dark:text-muted-foreground/50">Status</span>
               <span className="text-sm font-black uppercase tracking-tighter text-brand-700 dark:text-brand-400">Advanced</span>
            </div>
        </div>
      </div>
    </div>
  );
}
