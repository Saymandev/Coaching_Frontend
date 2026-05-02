'use client';

import { useGamification } from '@/hooks/api/use-gamification';
import { 
  Trophy, 
  Award, 
  ShieldCheck,
  Zap,
  TrendingUp,
  User,
  Activity,
  ChevronRight,
  Flame,
  Star,
  Plus
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

export default function GamificationPage() {
  const { leaderboard, badges, isLoading } = useGamification();

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Sector Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b border-white/5 pb-8">
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-emerald-500">
             <ShieldCheck className="h-4 w-4" />
             <span className="text-[10px] font-black uppercase tracking-[0.3em]">Institutional Sector: Operations</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-black tracking-tighter uppercase italic leading-none">
            Gamification <br/> <span className="text-emerald-500 not-italic">Matrix</span>
          </h1>
          <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground uppercase tracking-widest bg-white/5 py-1 px-3 rounded-full border border-white/5 w-fit">
            Engagement Hub <ChevronRight className="h-3 w-3" /> Personnel Rewards
          </div>
        </div>

        <div className="px-6 py-4 rounded-3xl bg-white/5 border border-white/10 flex items-center gap-6 shadow-2xl">
           <div className="flex flex-col items-end">
              <span className="text-[10px] font-black italic text-emerald-500 uppercase tracking-widest">Active Bounties</span>
              <span className="text-2xl font-black text-white italic">SYNCHRONIZED</span>
           </div>
           <div className="h-12 w-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
              <Flame className="h-6 w-6 text-emerald-500 animate-pulse" />
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
         {/* Leaderboard Sector */}
         <div className="lg:col-span-7 space-y-6">
            <div className="flex items-center justify-between px-4">
               <h3 className="text-xs font-black uppercase tracking-[0.4em] text-emerald-500">High-Performance Roster</h3>
               <span className="text-[10px] font-bold text-muted-foreground uppercase">{leaderboard.length} Personnel Indexed</span>
            </div>

            <div className="space-y-4 overflow-hidden">
               {isLoading ? (
                  Array(5).fill(0).map((_, i) => (
                    <div key={i} className="h-20 rounded-3xl bg-white/[0.02] border border-white/5 animate-pulse" />
                  ))
               ) : (
                  leaderboard.map((entry: any, index: number) => (
                    <div 
                      key={entry._id || `rank-${index}`}
                      className={cn(
                        "p-6 rounded-3xl border transition-all flex items-center gap-6 group relative overflow-hidden",
                        index === 0 
                          ? "bg-emerald-500 border-emerald-500 text-black shadow-2xl shadow-emerald-500/20" 
                          : "bg-white/[0.02] border-white/5 hover:bg-white/[0.05] hover:border-white/10"
                      )}
                    >
                       {/* Rank Index */}
                       <div className={cn(
                         "h-12 w-12 rounded-2xl flex items-center justify-center font-black italic text-2xl transition-colors shrink-0",
                         index === 0 ? "bg-black/20" : "bg-white/5 text-emerald-500"
                       )}>
                          #{index + 1}
                       </div>

                       {/* Personnel Identity */}
                       <div className="flex-1 min-w-0">
                          <h4 className={cn(
                            "text-sm font-black uppercase tracking-widest truncate",
                            index === 0 ? "text-black" : "text-white/90"
                          )}>
                             {entry.student?.user?.fullName}
                          </h4>
                          <div className={cn(
                            "flex items-center gap-4 mt-1",
                            index === 0 ? "text-black/60" : "text-muted-foreground"
                          )}>
                             <span className="text-[9px] font-black flex items-center gap-1 uppercase tracking-widest">
                                <Activity className="h-3 w-3" /> {entry.xp || 0} Meta-Points
                             </span>
                             <div className={cn("h-1 w-1 rounded-full", index === 0 ? "bg-black/20" : "bg-white/10")} />
                             <span className="text-[9px] font-black uppercase tracking-widest">Tier: {entry.tier || 'Novice'}</span>
                          </div>
                       </div>

                       {/* Reward State */}
                       <div className="flex gap-2">
                          {index < 3 && (
                            <div className={cn(
                              "h-10 w-10 rounded-xl flex items-center justify-center",
                              index === 0 ? "bg-black/10" : "bg-emerald-500/10 border border-emerald-500/20"
                            )}>
                               <Trophy className={cn("h-5 w-5", index === 0 ? "text-black" : "text-emerald-500")} />
                            </div>
                          )}
                       </div>

                       {/* Design Decoration */}
                       {index === 0 && (
                          <div className="absolute top-0 right-0 p-12 bg-white/10 rounded-full -m-6 blur-2xl" />
                       )}
                    </div>
                  ))
               )}
            </div>
         </div>

         {/* Reward Forge Sector */}
         <div className="lg:col-span-5 space-y-6">
            <div className="flex items-center justify-between px-4">
               <h3 className="text-xs font-black uppercase tracking-[0.4em] text-emerald-500">Engagement Forge</h3>
            </div>

            <div className="p-10 rounded-[3rem] bg-white/[0.02] border border-white/5 flex flex-col items-center text-center space-y-8 relative overflow-hidden">
               <div className="absolute top-0 right-0 p-32 bg-emerald-500/5 rounded-full -m-16 blur-3xl pointer-events-none" />
               
               <div className="h-24 w-24 rounded-[2rem] bg-emerald-500/5 border border-emerald-500/10 flex items-center justify-center group hover:scale-110 transition-transform">
                  <Star className="h-10 w-10 text-emerald-500 opacity-20 group-hover:opacity-100 transition-opacity" />
               </div>

               <div className="space-y-2 relative z-10">
                  <h3 className="text-2xl font-black uppercase italic tracking-tight leading-none">Official <br/> <span className="text-emerald-500 not-italic text-4xl">Rewards Matrix</span></h3>
                  <p className="max-w-xs text-[10px] font-bold text-muted-foreground uppercase leading-relaxed tracking-[0.2em] mx-auto">
                    Synthesize institutional merit badges and transmit them to high-performing personnel across the curriculum.
                  </p>
               </div>

               <div className="grid grid-cols-2 gap-4 w-full relative z-10">
                  {badges.map((badge) => (
                    <div key={badge._id} className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 hover:border-emerald-500/50 transition-all cursor-pointer group">
                       <div className="h-12 w-12 rounded-xl bg-black/40 flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-all">
                          <Award className="h-6 w-6 text-emerald-500" />
                       </div>
                       <span className="text-[9px] font-black uppercase tracking-widest text-white/80 block">{badge.name}</span>
                    </div>
                  ))}
               </div>

               <Button className="w-full h-14 bg-emerald-500 text-black text-[11px] font-black uppercase tracking-[0.3em] rounded-2xl hover:bg-emerald-600 transition-all shadow-xl shadow-emerald-500/20 gap-3">
                  <Plus className="h-4 w-4" /> Synthesize Merit Protocol
               </Button>
            </div>
            
            <div className="p-8 rounded-[2.5rem] bg-white/[0.01] border border-white/5 flex items-center gap-6">
                <div className="h-12 w-12 rounded-2xl bg-white/5 flex items-center justify-center">
                   <Zap className="h-5 w-5 text-emerald-500" />
                </div>
                <div>
                   <span className="text-[10px] font-black uppercase tracking-widest opacity-60">System Synergy</span>
                   <p className="text-[10px] font-bold text-muted-foreground uppercase leading-relaxed tracking-widest mt-1">
                     Merit protocols are automatically synchronized with the Personnel HUD and Academic Transcript.
                   </p>
                </div>
            </div>
         </div>
      </div>
    </div>
  );
}


