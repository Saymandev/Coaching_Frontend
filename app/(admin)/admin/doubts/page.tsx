'use client';

import { useState } from 'react';
import { useDoubts } from '@/hooks/api/use-doubts';
import { DoubtFeed } from '@/modules/doubt/components/doubt-feed';
import { DoubtDetail } from '@/modules/doubt/components/doubt-detail';
import { Doubt } from '@/types/doubt';
import { 
  Plus, 
  Search, 
  Filter, 
  ChevronRight,
  ShieldCheck,
  HelpCircle,
  Activity,
  Zap,
  Layout
} from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function DoubtsPage() {
  const [selectedDoubt, setSelectedDoubt] = useState<Doubt | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const { 
    doubts, 
    isLoading, 
    replyDoubt, 
    resolveDoubt,
    updateStatus
  } = useDoubts();

  const handleReply = (content: string) => {
    if (!selectedDoubt) return;
    replyDoubt.mutate({ id: selectedDoubt._id, content });
  };

  const handleResolve = (replyId: string) => {
    if (!selectedDoubt) return;
    resolveDoubt.mutate({ doubtId: selectedDoubt._id, replyId });
  };

  const handleClose = () => {
    if (!selectedDoubt) return;
    if (window.confirm('TERMINATE ACADEMIC STREAM? This action will finalize the resolution cycle.')) {
      updateStatus.mutate({ id: selectedDoubt._id, status: 'closed' });
    }
  };

  const filteredData = (doubts || []).filter((d: Doubt) => 
    d.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Sector Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b border-white/5 pb-4">
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-emerald-500">
             <ShieldCheck className="h-4 w-4" />
             <span className="text-[10px] font-black uppercase tracking-[0.3em]">Institutional Sector: Live Operations</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-black tracking-tighter uppercase italic leading-none">
            Query <br/> <span className="text-emerald-500 not-italic">Resolution</span>
          </h1>
          <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground uppercase tracking-widest bg-white/5 py-1 px-3 rounded-full border border-white/5 w-fit">
            Live Ops <ChevronRight className="h-3 w-3" /> Doubt Portal
          </div>
        </div>

        <div className="flex items-center gap-4 bg-white/5 border border-white/10 rounded-2xl px-6 h-16 shadow-2xl">
           <Zap className="h-6 w-6 text-emerald-500" />
           <div className="flex flex-col">
              <span className="text-xs font-black italic text-emerald-500">BOUNTY TOTAL</span>
              <span className="text-xl font-black text-white/80">{doubts.reduce((acc, d) => acc + (d.bountyXP || 0), 0)} XP</span>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-[calc(100vh-180px)]">
         {/* Feed Sector */}
         <div className="lg:col-span-5 flex flex-col gap-6 overflow-hidden">
            <div className="relative group flex-shrink-0">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-emerald-500 transition-colors" />
              <input 
                placeholder="PROBE QUERY ROSTER..."
                className="w-full bg-white/5 border border-white/10 focus:border-emerald-500/40 rounded-[1.5rem] h-14 pl-12 pr-6 outline-none transition-all text-[10px] font-black tracking-widest placeholder:text-muted-foreground/30"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="flex-1 overflow-y-auto pr-2 no-scrollbar">
               <DoubtFeed 
                 doubts={filteredData} 
                 isLoading={isLoading} 
                 selectedId={selectedDoubt?._id}
                 onSelect={setSelectedDoubt} 
               />
            </div>
         </div>

         {/* Detail/Resolution Sector */}
         <div className="lg:col-span-7 overflow-hidden flex flex-col">
            {selectedDoubt ? (
              <DoubtDetail 
                doubt={selectedDoubt} 
                onReply={handleReply} 
                onResolve={handleResolve}
                onClose={handleClose}
                isReplying={replyDoubt.isPending}
              />
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center border border-white/5 rounded-[3rem] bg-white/[0.01] gap-6 text-center px-12 relative overflow-hidden">
                {/* HUD Background Decoration */}
                <div className="absolute inset-0 pointer-events-none opacity-[0.02]">
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-emerald-500 rounded-full blur-[100px]" />
                </div>

                <div className="h-20 w-20 rounded-[1.5rem] bg-white/5 border border-white/10 flex items-center justify-center group hover:rotate-12 transition-transform">
                   <Layout className="h-8 w-8 text-emerald-500/40 group-hover:text-emerald-500 transition-colors" />
                </div>
                <div className="space-y-2 relative z-10">
                   <h3 className="text-xl font-black uppercase italic tracking-tight italic">Resolution <span className="text-emerald-500">Standby</span></h3>
                   <p className="max-w-md text-[10px] font-bold text-muted-foreground/60 leading-relaxed uppercase tracking-[0.2em] mx-auto">
                     Initialize a resolution protocol by selecting an academic query from the live roster.
                   </p>
                </div>
                
                <div className="flex items-center gap-6 pt-6 opacity-20">
                   <div className="flex items-center gap-2">
                      <Activity className="h-3 w-3" />
                      <span className="text-[8px] font-black uppercase tracking-widest">Active Probe</span>
                   </div>
                   <div className="flex items-center gap-2">
                      <ShieldCheck className="h-3 w-3" />
                      <span className="text-[8px] font-black uppercase tracking-widest">Sync Secure</span>
                   </div>
                </div>
              </div>
            )}
         </div>
      </div>
    </div>
  );
}
