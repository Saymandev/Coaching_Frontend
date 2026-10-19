'use client';

import { useGamification } from '@/hooks/api/use-gamification';
import { useResults } from '@/hooks/api/use-results';
import { motion } from 'framer-motion';
import {
  Trophy,
  Crown,
  Star,
  Activity,
  Flame,
  ExternalLink
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { NexusAchievementVault } from '@/modules/student/components/nexus-achievement-vault';
import Link from 'next/link';

export default function AchievementsPage() {
  const { syndicate, isLoading: isGamificationLoading } = useGamification();
  const { certificates, isLoading: isResultsLoading } = useResults();

  const isLoading = isGamificationLoading || isResultsLoading;

  if (isLoading) {
    return (
      <div className="space-y-6 sm:space-y-12 p-1 sm:p-4">
        <div className="h-48 w-full bg-muted/50 rounded-[3.5rem] animate-pulse" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
           {[1,2,3,4].map(i => <Skeleton key={i} className="h-40 rounded-3xl bg-muted/50" />)}
        </div>
      </div>
    );
  }

  const xp = syndicate?.xp || 0;
  const level = syndicate?.level || Math.floor(xp / 100) + 1;

  return (
    <div className="space-y-7 sm:space-y-12 pb-20 animate-in fade-in duration-1000">

      {/* Prime Prestige Header */}
      <section className="relative p-5 sm:p-10 lg:p-14 rounded-[1.75rem] sm:rounded-[4rem] bg-background border border-border dark:border-border/50 overflow-hidden shadow-2xl group">
         <div className="absolute inset-0 pointer-events-none opacity-20">
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-brand-500 rounded-full blur-[140px] translate-x-1/4 -translate-y-1/4" />
            <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-blue-600 rounded-full blur-[120px] -translate-x-1/4 translate-y-1/4" />
         </div>

         <div className="relative z-10 flex flex-col lg:flex-row items-center gap-8 sm:gap-12 lg:gap-16">
            <div className="relative">
               <div className="h-32 w-32 sm:h-44 sm:w-44 rounded-[2rem] sm:rounded-[3.5rem] bg-brand-500/10 border border-brand-500/20 flex items-center justify-center p-3">
                  <div className="h-full w-full rounded-[3.1rem] bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center shadow-[0_0_60px_rgba(16,185,129,0.3)]">
                     <span className="text-5xl sm:text-6xl font-black text-black italic tracking-tighter">
                        {level}
                     </span>
                  </div>
               </div>
               <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 bg-background border border-brand-500/30 px-6 py-2 rounded-full flex items-center gap-3 shadow-2xl ring-1 ring-brand-500/20">
                  <Crown className="h-4 w-4 text-brand-700 dark:text-brand-400" />
                  <span className="text-[11px] font-black uppercase tracking-[0.3em] text-brand-700 dark:text-brand-400">{syndicate?.tier || 'Novice'}</span>
               </div>
            </div>

            <div className="min-w-0 flex-1 space-y-6 sm:space-y-8 text-center lg:text-left">
               <div className="space-y-2">
                  <div className="flex items-center justify-center lg:justify-start gap-3">
                     <div className="h-2 w-2 rounded-full bg-brand-500 animate-ping" />
                     <span className="text-[8px] sm:text-[10px] font-black uppercase tracking-[0.18em] sm:tracking-[0.6em] text-brand-700 dark:text-brand-500/60 italic">Profile Sync: Elite Status</span>
                  </div>
                  <h1 className="text-4xl sm:text-6xl lg:text-8xl font-black uppercase italic tracking-tighter text-foreground leading-[0.85]">
                    Prestige <span className="bg-gradient-to-r from-brand-400 to-blue-500 bg-clip-text text-transparent">Vault</span>
                  </h1>
               </div>

               <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-8 pt-4">
                  <div className="space-y-1">
                     <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground dark:text-white/20">Cognitive XP</span>
                     <p className="text-3xl font-black italic tracking-tighter text-brand-700 dark:text-brand-400">{xp} <span className="text-[10px] font-black uppercase">pts</span></p>
                  </div>
                  <div className="space-y-1">
                     <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground dark:text-white/20">Global XP Rank</span>
                     <p className="text-3xl font-black italic tracking-tighter text-foreground">#{syndicate?.globalRank || '--'}</p>
                  </div>
                  <div className="space-y-1">
                     <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground dark:text-white/20">Operational Streak</span>
                     <p className="text-3xl font-black italic tracking-tighter text-orange-700 dark:text-orange-500 flex items-center justify-center lg:justify-start gap-3">
                        <Flame className="h-6 w-6" /> {syndicate?.currentStreak || 0}
                     </p>
                  </div>
                  <div className="space-y-1">
                     <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground dark:text-white/20">Unlocked Medals</span>
                     <p className="text-3xl font-black italic tracking-tighter text-blue-700 dark:text-blue-400">{syndicate?.badges?.length || 0}</p>
                  </div>
               </div>
            </div>
         </div>
      </section>

      {/* Modular Achievement Vault Integration */}
      <NexusAchievementVault
        badges={syndicate?.badges}
        achievements={certificates}
        isLoading={isLoading}
      />

      {/* Institutional CTA */}
      <div className="relative p-6 sm:p-10 lg:p-14 rounded-[2rem] sm:rounded-[4.5rem] bg-background border border-border dark:border-border/50 group overflow-hidden shadow-2xl">
         <div className="absolute top-0 right-0 p-48 -m-12 bg-blue-600/5 blur-[120px]" />
         <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-7 sm:gap-12">
            <div className="space-y-4 text-center md:text-left">
               <div className="flex items-center justify-center md:justify-start gap-4">
                  <div className="p-3 rounded-2xl bg-blue-600/10 text-blue-700 dark:text-blue-500">
                     <Trophy className="h-8 w-8" />
                  </div>
                  <h3 className="text-2xl sm:text-4xl font-black uppercase italic tracking-tighter text-foreground">XP <span className="text-blue-700 dark:text-blue-500">Leaderboard</span></h3>
               </div>
               <p className="text-[9px] sm:text-xs font-bold text-muted-foreground dark:text-muted-foreground/40 uppercase tracking-[0.15em] sm:tracking-[0.4em] italic">Ranked by learning activity XP, not exam marks.</p>
            </div>
            <Link href="/syndicate">
              <Button className="h-12 sm:h-16 px-6 sm:px-14 rounded-xl sm:rounded-[2rem] bg-white text-black hover:bg-blue-600 hover:text-white transition-all duration-500 font-black uppercase tracking-[0.15em] sm:tracking-[0.25em] text-[9px] sm:text-[11px] shadow-2xl flex items-center gap-3">
                 Enter The Syndicate <ExternalLink className="h-4 w-4" />
              </Button>
            </Link>
         </div>
      </div>
    </div>
  );
}
