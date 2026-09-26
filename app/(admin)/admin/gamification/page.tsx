'use client';

import { useState, useEffect } from 'react';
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
  Plus,
  Search,
  ChevronLeft
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useDebounce } from '@/hooks/use-debounce';

export default function GamificationPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(searchTerm, 500);

  // Reset page when search changes
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch]);

  const { leaderboard, pagination, isLoading } = useGamification({
    page,
    limit: 50,
    search: debouncedSearch || undefined
  });

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* BATCH Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b border-border/50 pb-8">
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-brand-500">
             <ShieldCheck className="h-4 w-4" />
             <span className="text-[10px] font-black uppercase tracking-[0.3em]">Module: Operations</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-black tracking-tighter uppercase italic leading-none">
            Gamification  <span className="text-brand-500 not-italic">Matrix</span>
          </h1>
          <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground uppercase tracking-widest bg-muted/50 py-1 px-3 rounded-full border border-border/50 w-fit">
            Engagement Hub <ChevronRight className="h-3 w-3" /> STUDENT Rewards
          </div>
        </div>

        <div className="px-6 py-4 rounded-3xl bg-muted/50 border border-border flex items-center gap-6 shadow-2xl">
           <div className="flex flex-col items-end">
              <span className="text-[10px] font-black italic text-brand-500 uppercase tracking-widest">Active Bounties</span>
              <span className="text-2xl font-black text-foreground italic">SYNCHRONIZED</span>
           </div>
           <div className="h-12 w-12 rounded-2xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center">
              <Flame className="h-6 w-6 text-brand-500 animate-pulse" />
           </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto">
         {/* Leaderboard BATCH */}
         <div className="space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between px-4 gap-4">
               <div>
                 <h3 className="text-xs font-black uppercase tracking-[0.4em] text-brand-500">XP Activity Leaderboard</h3>
                 <p className="mt-1 text-[9px] font-bold uppercase tracking-wider text-muted-foreground">Ranked by learning activity XP, not exam marks.</p>
               </div>
               <div className="flex items-center gap-4 w-full sm:w-auto">
                 <div className="relative w-full sm:w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input 
                      placeholder="Search name or OMR roll..."
                      className="pl-9 bg-background/50 border-border/50 rounded-full"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                 </div>
                 <span className="text-[10px] font-bold text-muted-foreground uppercase whitespace-nowrap shrink-0">{pagination.total} Indexed</span>
               </div>
            </div>

            <div className="space-y-4 overflow-hidden">
               {isLoading ? (
                  Array(5).fill(0).map((_, i) => (
                    <div key={i} className="h-20 rounded-3xl bg-muted/50 border border-border/50 animate-pulse" />
                  ))
               ) : (
                  leaderboard.map((entry: any, index: number) => (
                    <div 
                      key={entry._id || `rank-${index}`}
                      className={cn(
                        "p-6 rounded-3xl border transition-all flex items-center gap-6 group relative overflow-hidden",
                        index === 0 
                          ? "bg-brand-500 border-brand-500 text-black shadow-2xl shadow-brand-500/20" 
                          : "bg-muted/50 border-border/50 hover:bg-muted hover:border-border"
                      )}
                    >
                       {/* Rank Index */}
                       <div className={cn(
                         "h-12 w-12 rounded-2xl flex items-center justify-center font-black italic text-2xl transition-colors shrink-0",
                         index === 0 ? "bg-background/20" : "bg-muted/50 text-brand-500"
                       )}>
                          #{entry.rank}
                       </div>

                       {/* STUDENT Avatar */}
                       <div className="h-12 w-12 rounded-2xl overflow-hidden bg-background/20 flex shrink-0 border border-black/10">
                          {entry.student?.user?.avatarUrl ? (
                            <img src={entry.student.user.avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center opacity-50">
                               <User className="h-5 w-5" />
                            </div>
                          )}
                       </div>

                       {/* STUDENT Identity */}
                       <div className="flex-1 min-w-0">
                          <h4 className={cn(
                            "text-sm font-black uppercase tracking-widest truncate flex items-center gap-2",
                            index === 0 ? "text-black" : "text-white/90"
                          )}>
                             {entry.student?.user?.fullName}
                             {entry.student?.omrRoll && (
                               <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-black/10 border border-black/10">
                                 {entry.student.omrRoll}
                               </span>
                             )}
                          </h4>
                          <div className={cn(
                            "flex items-center gap-4 mt-1",
                            index === 0 ? "text-black/60" : "text-muted-foreground"
                          )}>
                             {entry.student?.batch?.name && (
                               <>
                                 <span className="text-[9px] font-black uppercase tracking-widest">
                                   Batch: {entry.student.batch.name}
                                 </span>
                                 <div className={cn("h-1 w-1 rounded-full", index === 0 ? "bg-background/20" : "bg-muted")} />
                               </>
                             )}
                             <span className="text-[9px] font-black flex items-center gap-1 uppercase tracking-widest">
                                <Activity className="h-3 w-3" /> {entry.xp || 0} Meta-Points
                             </span>
                             <div className={cn("h-1 w-1 rounded-full", index === 0 ? "bg-background/20" : "bg-muted")} />
                             <span className="text-[9px] font-black uppercase tracking-widest">Tier: {entry.tier || 'Novice'}</span>
                          </div>
                       </div>

                       {/* Reward State */}
                       <div className="flex gap-2 relative z-10">
                          {index < 3 && (
                            <div className={cn(
                              "h-10 w-10 rounded-xl flex items-center justify-center",
                              index === 0 ? "bg-background/10" : "bg-brand-500/10 border border-brand-500/20"
                            )}>
                               <Trophy className={cn("h-5 w-5", index === 0 ? "text-black" : "text-brand-500")} />
                            </div>
                          )}
                       </div>

                       {/* Design Decoration */}
                       {index === 0 && (
                          <div className="absolute top-0 right-0 p-12 bg-muted rounded-full -m-6 blur-2xl pointer-events-none" />
                       )}
                    </div>
                  ))
               )}
            </div>

            {/* Pagination Controls */}
            {pagination.totalPages > 1 && (
              <div className="flex items-center justify-between px-4 pt-4 border-t border-border/50 mt-4">
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                  Page {pagination.page} of {pagination.totalPages}
                </span>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="rounded-full px-6 bg-muted/50 border-border/50 hover:bg-muted"
                    disabled={pagination.page <= 1}
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                  >
                    <ChevronLeft className="h-4 w-4 mr-2" /> Prev
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="rounded-full px-6 bg-muted/50 border-border/50 hover:bg-muted"
                    disabled={pagination.page >= pagination.totalPages}
                    onClick={() => setPage(p => Math.min(pagination.totalPages, p + 1))}
                  >
                    Next <ChevronRight className="h-4 w-4 ml-2" />
                  </Button>
                </div>
              </div>
            )}
         </div>
      </div>
    </div>
  );
}


