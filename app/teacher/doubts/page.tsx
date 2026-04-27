'use client';

import { useState } from 'react';
import { 
  HelpCircle, 
  Search, 
  Filter, 
  MessageSquare, 
  CheckCircle2, 
  ShieldAlert, 
  Zap, 
  ArrowUpRight,
  Clock,
  ChevronRight,
  Target
} from 'lucide-react';
import { useSession } from '@/hooks/api/use-session';
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useDoubts } from '@/hooks/api/use-doubts';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DoubtDetail } from '@/modules/doubt/components/doubt-detail';
import { Doubt } from '@/types/doubt';
import { useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { motion, AnimatePresence } from 'framer-motion';



export default function TeacherDoubtsPage() {
 
  const [filterStatus, setFilterStatus] = useState<'open' | 'resolved' | 'all'>('open');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDoubt, setSelectedDoubt] = useState<Doubt | null>(null);
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const { doubts, isLoading, replyDoubt, resolveDoubt } = useDoubts({
    status: filterStatus === 'all' ? undefined : filterStatus,
    search: searchTerm
  });

  const handleReply = async (content: string) => {
    if (!selectedDoubt) return;
    try {
      await replyDoubt.mutateAsync({ id: selectedDoubt._id, content });
      toast({
        title: "RESPONSE DEPLOYED",
        description: "Your academic resolution has been successfully synthesized and transmitted.",
      });
      // Refresh the selected doubt data from the main list
      const updatedDoubt = doubts?.find((d: any) => d._id === selectedDoubt._id);
      if (updatedDoubt) setSelectedDoubt(updatedDoubt);
    } catch (error) {
      toast({
        title: "SYNTHESIS FAILURE",
        description: "The resolution stream could not be established. Check terminal logs.",
        variant: "destructive"
      });
      console.error('[Doubt Matrix] Synthesis Failure:', error);
    }
  };

  const handleResolve = async (replyId: string) => {
    if (!selectedDoubt) return;
    try {
      await resolveDoubt.mutateAsync({ doubtId: selectedDoubt._id, replyId });
      toast({
        title: "SECTOR RESOLVED",
        description: "The inquiry has been officially neutralized and archived.",
      });
      setSelectedDoubt(null);
    } catch (error) {
      toast({
        title: "RESOLUTION FAILURE",
        description: "The final handshake failed. Signal integrity compromised.",
        variant: "destructive"
      });
      console.error('[Doubt Matrix] Resolution Failure:', error);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Doubt Sector Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-amber-500">
             <HelpCircle className="h-4 w-4" />
             <span className="text-[10px] font-black uppercase tracking-[0.3em]">Institutional Support: Doubt Protocol</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-black tracking-tighter uppercase italic leading-none">
            Mentorship <br/> <span className="text-amber-500 not-italic">Resolution Matrix</span>
          </h1>
          <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground uppercase tracking-widest bg-white/5 py-1 px-3 rounded-full border border-white/5 w-fit">
            Tactical Feedback <ChevronRight className="h-3 w-3" /> Real-time Support
          </div>
        </div>

        <div className="flex items-center gap-2 bg-white/5 p-1 rounded-2xl border border-white/10">
          {(['open', 'resolved', 'all'] as const).map((status) => (
            <Button
              key={status}
              variant="ghost"
              onClick={() => setFilterStatus(status)}
              className={cn(
                "h-10 px-6 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all",
                filterStatus === status 
                  ? "bg-amber-500 text-black shadow-lg shadow-amber-500/20" 
                  : "text-muted-foreground hover:text-white"
              )}
            >
              {status}
            </Button>
          ))}
        </div>
      </div>

      <div className="relative group max-w-2xl">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-amber-500 transition-colors" />
        <input 
          placeholder="SEARCH DOUBT SIGNALS BY CONTENT OR TITLE..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-white/5 border border-white/10 focus:border-amber-500/40 rounded-2xl h-14 pl-12 pr-6 outline-none transition-all text-[9px] font-black tracking-widest placeholder:text-muted-foreground/30 uppercase"
        />
      </div>

      {/* Resolution Matrix Grid */}
      <div className="flex flex-col xl:flex-row gap-8 items-start relative min-h-[600px]">
        <div className={cn(
          "space-y-4 transition-all duration-700 ease-in-out",
          selectedDoubt ? "w-full xl:max-w-xl shrink-0" : "w-full"
        )}>
          {isLoading ? (
            Array(5).fill(0).map((_, i) => <Skeleton key={i} className="h-32 rounded-3xl bg-white/5 w-full" />)
          ) : doubts?.length === 0 ? (
            <div className="py-20 text-center border border-dashed border-white/10 rounded-[3rem]">
               <ShieldAlert className="h-10 w-10 text-muted-foreground/20 mx-auto mb-4" />
               <p className="text-xs font-black uppercase tracking-widest text-muted-foreground/40">No matching signals detected in this sector</p>
            </div>
          ) : (
            doubts?.map((doubt: any) => (
              <Card 
                key={doubt._id} 
                onClick={() => setSelectedDoubt(doubt)}
                className={cn(
                  "bg-[#0a0a0a] border-white/5 rounded-3xl overflow-hidden group hover:border-amber-500/30 transition-all duration-500 p-6 cursor-pointer relative",
                  selectedDoubt?._id === doubt._id && "border-amber-500/50 bg-white/[0.02] ring-1 ring-amber-500/20"
                )}
              >
                 {selectedDoubt?._id === doubt._id && (
                    <div className="absolute top-0 right-0 p-8 -m-4 bg-amber-500/10 blur-2xl rounded-full animate-pulse" />
                 )}

                 <div className={cn(
                   "flex gap-6 items-start relative z-10",
                   selectedDoubt ? "flex-col" : "flex-col md:flex-row md:items-center"
                 )}>
                    {/* Doubt Content */}
                    <div className="shrink-0 flex flex-col items-center gap-2">
                       <div className={cn(
                          "h-14 w-14 rounded-2xl flex items-center justify-center border transition-all",
                          doubt.status === 'resolved' 
                            ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-500" 
                            : "bg-amber-500/10 border-amber-500/20 text-amber-500 animate-pulse"
                       )}>
                          {doubt.status === 'resolved' ? <CheckCircle2 className="h-7 w-7" /> : <HelpCircle className="h-7 w-7" />}
                       </div>
                       {doubt.bountyXP > 0 && (
                          <Badge className="bg-amber-500 text-black text-[8px] font-black uppercase px-2 py-0 h-4 border-none">
                             +{doubt.bountyXP} XP
                          </Badge>
                       )}
                    </div>
  
                    <div className="flex-1 space-y-2 min-w-0">
                       <div className="flex items-center gap-3 flex-wrap">
                          <Badge variant="outline" className="text-[8px] font-black uppercase tracking-widest border-white/10 text-muted-foreground">
                             {doubt.course?.title || 'General Module'}
                          </Badge>
                          {doubt.isEscalated && (
                             <Badge className="bg-red-500/10 text-red-500 border-red-500/20 text-[8px] font-black uppercase px-2 py-0 h-4">
                                Escalated
                             </Badge>
                          )}
                          <span className="text-[9px] font-bold text-muted-foreground/40 uppercase tracking-widest flex items-center gap-2">
                             <Clock className="h-3 w-3" /> {formatDistanceToNow(new Date(doubt.createdAt))} ago
                          </span>
                       </div>
                       <h3 className="text-lg font-black uppercase italic tracking-tighter leading-tight group-hover:text-amber-500 transition-colors truncate">
                          {doubt.title}
                       </h3>
                       <p className="text-[11px] text-muted-foreground leading-relaxed line-clamp-1 italic opacity-60">
                          {doubt.description}
                       </p>
                    </div>
  
                    <div className={cn(
                      "shrink-0 flex items-center gap-6 w-full border-t border-white/5 pt-6",
                      !selectedDoubt && "md:w-auto md:border-t-0 md:border-l md:pt-0 md:pl-6"
                    )}>
                       <div className="flex flex-col items-start gap-1">
                          <span className="text-[8px] font-black text-muted-foreground uppercase tracking-widest">Origin Student</span>
                          <div className="flex items-center gap-2">
                             <Avatar className="h-6 w-6 border border-white/10">
                                <AvatarImage src={doubt.student?.avatarUrl} />
                                <AvatarFallback className="bg-white/5 text-[10px] font-black text-white/40">S</AvatarFallback>
                             </Avatar>
                             <span className="text-[10px] font-black uppercase italic">{doubt.student?.fullName || 'Personnel'}</span>
                          </div>
                       </div>
  
                       <div className="flex-1 md:flex-none flex justify-end">
                          <Button 
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedDoubt(doubt);
                              // Scroll to detail on mobile
                              if (window.innerWidth < 1280) {
                                window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
                              }
                            }}
                            className={cn(
                              "h-14 px-8 rounded-2xl transition-all gap-3 shadow-xl text-[10px] font-black uppercase tracking-[0.2em]",
                              selectedDoubt?._id === doubt._id 
                                ? "bg-amber-500 text-black border-amber-500" 
                                : "bg-white/[0.03] hover:bg-amber-500 hover:text-black border border-white/10 group-hover:border-amber-500/40"
                            )}
                          >
                             Neutralize Doubt <ArrowUpRight className="h-4 w-4" />
                          </Button>
                       </div>
                    </div>
                 </div>
              </Card>
            ))
          )}
        </div>

        {/* Tactical Resolution HUD - Split view only for XL */}
        <AnimatePresence>
          {selectedDoubt && (
            <motion.div 
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 50 }}
              className="flex-1 sticky top-8 h-[calc(100vh-12rem)] hidden xl:block z-20"
            >
               <DoubtDetail 
                  doubt={selectedDoubt}
                  onReply={handleReply}
                  onResolve={handleResolve}
                  onClose={() => setSelectedDoubt(null)}
                  isReplying={replyDoubt.isPending}
               />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mobile/Tablet Modal Overlay for DoubtDetail */}
        <AnimatePresence>
          {selectedDoubt && (
            <motion.div 
              initial={{ opacity: 0, y: 100 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 100 }}
              className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-xl xl:hidden p-4 md:p-12 flex items-center justify-center"
            >
              <div className="w-full max-w-4xl h-full max-h-[90vh] relative">
                 <Button 
                   onClick={() => setSelectedDoubt(null)}
                   className="absolute -top-12 right-0 h-10 w-10 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 z-[110]"
                 >
                    <ShieldAlert className="h-4 w-4 rotate-180" />
                 </Button>
                 <DoubtDetail 
                    doubt={selectedDoubt}
                    onReply={handleReply}
                    onResolve={handleResolve}
                    onClose={() => setSelectedDoubt(null)}
                    isReplying={replyDoubt.isPending}
                 />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
  