'use client';

import { useGamification } from '@/hooks/api/use-gamification';
import { 
  Trophy, 
  Crown, 
  Flame,
  Activity,
  Star,
  ShieldAlert,
  Zap,
  User,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { MatrixPagination } from '@/components/shared/matrix-pagination';
import { useState } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

export default function SyndicateLeaderboardPage() {
  const [page, setPage] = useState(1);
  const { leaderboard, pagination, syndicate, isLoading } = useGamification({ page, limit: 5 });

  return (
    <div className="space-y-12 pb-20 animate-in fade-in duration-1000">
      
      {/* Syndicate Header */}
      <section className="relative p-10 lg:p-14 rounded-[4rem] bg-background border border-border/50 overflow-hidden shadow-2xl group">
         <div className="absolute inset-0 pointer-events-none opacity-20">
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-600 rounded-full blur-[140px] translate-x-1/4 -translate-y-1/4" />
            <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-brand-500 rounded-full blur-[120px] -translate-x-1/4 translate-y-1/4" />
         </div>

         <div className="relative z-10 flex flex-col items-center gap-6 text-center">
            <div className="flex items-center gap-3">
               <div className="h-2 w-2 rounded-full bg-blue-500 animate-ping" />
               <span className="text-[10px] font-black uppercase tracking-[0.6em] text-blue-500/60 italic">Global Sync Active</span>
            </div>
            
            <div className="h-24 w-24 rounded-[2rem] bg-gradient-to-br from-blue-500/20 to-brand-500/20 border border-border flex items-center justify-center mb-2 shadow-[0_0_60px_rgba(59,130,246,0.2)]">
               <Crown className="h-10 w-10 text-foreground drop-shadow-[0_0_15px_rgba(255,255,255,0.5)]" />
            </div>

            <h1 className="text-5xl lg:text-7xl font-black uppercase italic tracking-tighter text-foreground leading-none">
              The <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-brand-400">Syndicate</span>
            </h1>
            <p className="max-w-xl text-xs font-bold text-muted-foreground uppercase leading-relaxed tracking-[0.2em]">
              The official institutional LIST. Synchronize your cognitive signature and climb the ranks. Only the elite survive the matrix.
            </p>
         </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
         {/* Leaderboard List */}
         <div className="lg:col-span-8 space-y-6">
            <div className="flex items-center justify-between px-4">
               <h3 className="text-xs font-black uppercase tracking-[0.4em] text-white/50">High-Performance LIST</h3>
               <span className="text-[10px] font-bold text-brand-400 uppercase">{leaderboard.length} STUDENT</span>
            </div>

            <div className="space-y-4">
               {isLoading ? (
                  Array(7).fill(0).map((_, i) => (
                    <div key={i} className="h-24 rounded-[2rem] bg-muted/50 border border-border/50 animate-pulse" />
                  ))
               ) : (
                  leaderboard.map((entry: any, index: number) => {
                     const isMe = syndicate && entry._id === syndicate._id;
                     const isTop3 = entry.rank <= 3;

                     return (
                        <div 
                           key={entry._id || index}
                           className={cn(
                              "p-6 rounded-[2rem] border transition-all flex items-center gap-6 group relative overflow-hidden",
                              isMe 
                                 ? "bg-blue-600/10 border-blue-500/30 hover:border-blue-500/50" 
                                 : isTop3
                                    ? "bg-brand-500/5 border-brand-500/20 hover:bg-brand-500/10"
                                    : "bg-muted/50 border-border/50 hover:bg-muted"
                           )}
                        >
                           {/* Rank Badge */}
                           <div className={cn(
                              "h-14 w-14 rounded-2xl flex items-center justify-center font-black italic text-2xl transition-colors shrink-0 shadow-inner",
                              isTop3 
                                 ? "bg-gradient-to-br from-brand-400 to-brand-600 text-black shadow-brand-500/50" 
                                 : "bg-muted/50 text-muted-foreground/50"
                           )}>
                              #{entry.rank}
                           </div>

                           {/* STUDENT Avatar */}
                           <div className="h-14 w-14 rounded-2xl overflow-hidden bg-background/20 flex shrink-0 border border-black/10">
                              {entry.student?.user?.avatarUrl ? (
                                <img src={entry.student.user.avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center opacity-50">
                                   <User className="h-6 w-6" />
                                </div>
                              )}
                           </div>

                           <div className="flex-1 min-w-0 z-10">
                              <h4 className={cn(
                                 "text-lg font-black uppercase tracking-widest truncate flex items-center gap-3",
                                 isMe ? "text-blue-400" : "text-white/90"
                              )}>
                                 {entry.student?.user?.fullName || 'Unknown Operator'}
                                 {isMe && <span className="text-[9px] px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-400 border border-blue-500/30">YOU</span>}
                              </h4>
                              
                              <div className="flex items-center gap-4 mt-1.5 text-muted-foreground">
                                 {entry.student?.batch?.name && (
                                    <>
                                       <span className="text-[10px] font-black uppercase tracking-widest">
                                          Batch: {entry.student.batch.name}
                                       </span>
                                       <div className="h-1 w-1 rounded-full bg-muted" />
                                    </>
                                 )}
                                 <span className={cn(
                                    "text-[10px] font-black flex items-center gap-1.5 uppercase tracking-widest",
                                    isTop3 && "text-brand-400/80"
                                 )}>
                                    <Activity className="h-3.5 w-3.5" /> {entry.xp || 0} PTS
                                 </span>
                                 <div className="h-1 w-1 rounded-full bg-muted" />
                                 <span className="text-[10px] font-black flex items-center gap-1.5 uppercase tracking-widest">
                                    <Star className="h-3 w-3" /> Tier {entry.tier || 'Novice'}
                                 </span>
                                 <div className="h-1 w-1 rounded-full bg-muted" />
                                 <span className="text-[10px] font-black flex items-center gap-1.5 uppercase tracking-widest">
                                    <Trophy className="h-3 w-3" /> {entry.badges?.length || 0} Badges
                                 </span>
                              </div>
                           </div>

                           {/* Streak & Top Rank Decorator */}
                           <div className="flex gap-3 items-center z-10 relative">
                              {entry.currentStreak > 0 && (
                                 <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-orange-500/10 border border-orange-500/20 text-orange-500 hidden sm:flex">
                                    <Flame className="h-4 w-4" />
                                    <span className="text-[10px] font-black">{entry.currentStreak} Day</span>
                                 </div>
                              )}
                              {isTop3 && (
                                 <div className="h-12 w-12 rounded-xl bg-brand-500/20 flex items-center justify-center">
                                    <Crown className="h-6 w-6 text-brand-400" />
                                 </div>
                              )}
                           </div>

                           {/* Background Glow for Top Ranks */}
                           {isTop3 && (
                              <div className="absolute right-0 top-1/2 -translate-y-1/2 p-24 bg-brand-500/10 rounded-full blur-3xl pointer-events-none" />
                           )}
                           {isMe && (
                              <div className="absolute right-0 top-1/2 -translate-y-1/2 p-24 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
                           )}
                        </div>
                     );
                  })
               )}
            </div>

            <div className="pt-10">
               <MatrixPagination 
                  page={pagination.page}
                  totalPages={pagination.totalPages}
                  total={pagination.total}
                  onPageChange={setPage}
                  label="STUDENT"
               />
            </div>
         </div>

         {/* Sidebar: Personal Stats */}
         <div className="lg:col-span-4 space-y-6">
            <div className="flex items-center justify-between px-4">
               <h3 className="text-xs font-black uppercase tracking-[0.4em] text-white/50">Your Status</h3>
            </div>

            {isLoading ? (
               <Skeleton className="h-64 rounded-[3rem] bg-muted/50" />
            ) : syndicate ? (
               <div className="p-8 rounded-[3rem] bg-blue-600/5 border border-blue-500/20 flex flex-col items-center text-center relative overflow-hidden shadow-2xl">
                  <div className="absolute top-0 right-0 p-32 bg-blue-500/10 rounded-full -m-16 blur-3xl pointer-events-none" />
                  
                  <div className="h-20 w-20 rounded-[2rem] bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center shadow-xl shadow-blue-500/30 mb-6">
                     <span className="text-3xl font-black text-black italic">
                        #{syndicate.globalRank || '--'}
                     </span>
                  </div>

                  <h3 className="text-2xl font-black uppercase italic tracking-tight text-foreground mb-2">{syndicate.tier || 'Novice'}</h3>
                  <div className="w-full flex justify-between px-4 py-4 bg-background/40 rounded-2xl border border-border/50 mb-6">
                     <div className="space-y-1">
                        <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/50">Total XP</span>
                        <p className="text-lg font-black text-blue-400">{syndicate.xp || 0}</p>
                     </div>
                     <div className="h-full w-px bg-muted mx-2" />
                     <div className="space-y-1">
                        <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/50">Level</span>
                        <p className="text-lg font-black text-foreground">{syndicate.level || 1}</p>
                     </div>
                     <div className="h-full w-px bg-muted mx-2" />
                     <div className="space-y-1">
                        <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/50">Streak</span>
                        <p className="text-lg font-black text-orange-500">{syndicate.currentStreak || 0}</p>
                     </div>
                  </div>

                  <p className="text-[10px] font-bold text-blue-400/80 uppercase leading-relaxed tracking-[0.2em]">
                     Maintain your operational streak by logging in daily to accelerate your standing.
                  </p>
               </div>
            ) : (
               <div className="p-8 rounded-[3rem] bg-red-500/5 border border-red-500/20 flex flex-col items-center text-center">
                  <ShieldAlert className="h-10 w-10 text-red-500 mb-4 opacity-50" />
                  <span className="text-[10px] font-black uppercase tracking-widest text-red-400">Profile Not Synchronized</span>
               </div>
            )}

            <div className="p-8 rounded-[2.5rem] bg-muted/30 border border-border/50 flex items-start gap-5">
               <div className="h-10 w-10 shrink-0 rounded-xl bg-muted/50 flex items-center justify-center">
                  <Zap className="h-4 w-4 text-yellow-500" />
               </div>
               <div className="space-y-2">
                  <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">XP Mechanisms</span>
                  <ul className="space-y-1.5 text-[9px] font-bold text-muted-foreground uppercase tracking-widest">
                     <li className="flex justify-between"><span>Daily Login</span><span className="text-brand-400">+5 XP</span></li>
                     <li className="flex justify-between"><span>Lesson Completion</span><span className="text-brand-400">+10 XP</span></li>
                     <li className="flex justify-between"><span>Doubt Resolution</span><span className="text-brand-400">+15 XP</span></li>
                     <li className="flex justify-between"><span>Assignment Submission</span><span className="text-brand-400">+20 XP</span></li>
                     <li className="flex justify-between"><span>Exam Passed</span><span className="text-brand-400">+50 XP</span></li>
                  </ul>
               </div>
            </div>

         </div>
      </div>
    </div>
  );
}
