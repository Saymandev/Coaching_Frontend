'use client';

import { Doubt } from '@/types/doubt';
import { cn } from '@/lib/utils';
import {
  MessageCircle,
  ChevronRight,
  Clock,
  Award,
  User,
  CheckCircle2,
  HelpCircle,
  Activity,
  ArrowUpCircle,
  Paperclip,
  Layers
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface DoubtFeedProps {
  doubts: Doubt[];
  selectedId?: string;
  onSelect: (doubt: Doubt) => void;
  isLoading: boolean;
}

export const DoubtFeed = ({ doubts, selectedId, onSelect, isLoading }: DoubtFeedProps) => {
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PENDING':
        return <Badge className="bg-orange-500/10 text-orange-700 dark:text-orange-400 border-orange-500/20 text-[8px] font-black uppercase tracking-widest px-2 py-0.5">Pending</Badge>;
      case 'RESOLVED':
        return <Badge className="bg-brand-500/10 text-brand-700 dark:text-brand-400 border-brand-500/20 text-[8px] font-black uppercase tracking-widest px-2 py-0.5">Resolved</Badge>;
      default:
        return <Badge variant="outline" className="text-[8px] font-black uppercase tracking-widest px-2 py-0.5 text-muted-foreground">{status}</Badge>;
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        {Array(4).fill(0).map((_, i) => (
          <div key={i} className="h-32 rounded-3xl bg-muted/50 border border-border dark:border-border/50 animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {doubts.length === 0 ? (
        <div className="p-12 text-center border border-dashed border-border dark:border-border/50 rounded-[2rem] bg-muted/30">
          <HelpCircle className="h-12 w-12 text-muted-foreground dark:text-muted-foreground/20 mx-auto mb-4" />
          <p className="text-xs font-black uppercase tracking-widest text-muted-foreground dark:text-muted-foreground/40">No Academic Queries Indexed</p>
        </div>
      ) : (
        doubts.map((doubt) => (
          <div
            key={doubt._id}
            onClick={() => onSelect(doubt)}
            className={cn(
              "p-6 rounded-[2rem] border transition-all cursor-pointer group relative overflow-hidden",
              selectedId === doubt._id
                ? "bg-muted border-brand-500/50 shadow-2xl shadow-brand-500/10"
                : "bg-muted/50 border-border dark:border-border/50 hover:bg-white/[0.04] hover:border-border"
            )}
          >
            {/* Design Decoration */}
            <div className={cn(
              "absolute top-0 right-0 p-12 bg-brand-500/10 rounded-full -m-6 blur-2xl transition-opacity",
              selectedId === doubt._id ? "opacity-100" : "opacity-0"
            )} />

            <div className="flex justify-between items-start relative z-10">
              <div className="space-y-3 flex-1">
                <div className="flex items-center gap-3">
                   {getStatusBadge(doubt.status)}
                   <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest bg-muted/50 px-2 py-0.5 rounded-full border border-border dark:border-border/50">
                      {doubt.course?.title}
                   </span>
                </div>

                <h3 className="text-lg font-black uppercase italic tracking-tighter group-hover:text-brand-500 transition-colors">
                  {doubt.title}
                </h3>

                <p className="text-[11px] font-bold text-muted-foreground dark:text-muted-foreground/60 leading-relaxed uppercase tracking-widest line-clamp-2">
                  {doubt.description}
                </p>

                <div className="flex items-center gap-6 pt-2">
                   <div className="flex items-center gap-2">
                      <User className="h-3.5 w-3.5 text-brand-700 dark:text-brand-500" />
                      <span className="text-[10px] font-black uppercase text-muted-foreground tracking-tighter">{doubt.student?.fullName || (doubt.student as any)?.user?.fullName || 'STUDENT'}</span>
                   </div>
                   {doubt.batch && (
                     <div className="flex items-center gap-2">
                        <Layers className="h-3.5 w-3.5 text-blue-700 dark:text-blue-500/60" />
                        <span className="text-[10px] font-bold text-muted-foreground dark:text-muted-foreground/40 uppercase tracking-widest">{(doubt.batch as any).name || 'Direct'}</span>
                     </div>
                   )}
                   <div className="flex items-center gap-2">
                      <Clock className="h-3.5 w-3.5 text-muted-foreground dark:text-muted-foreground/40" />
                      <span className="text-[10px] font-bold text-muted-foreground dark:text-muted-foreground/40">{new Date(doubt.createdAt).toLocaleDateString()}</span>
                   </div>
                </div>
              </div>

              <div className="flex flex-col items-end gap-3 relative z-10">
                <div className="flex items-center gap-2">
                  {doubt.attachmentUrl && (
                    <div className="h-7 w-7 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
                       <Paperclip className="h-3.5 w-3.5 text-blue-700 dark:text-blue-500" />
                    </div>
                  )}
                  {doubt.upvotes > 0 && (
                    <div className="h-7 px-2 rounded-lg bg-brand-500/10 border border-brand-500/20 flex items-center gap-1.5 text-brand-700 dark:text-brand-500">
                       <ArrowUpCircle className="h-3.5 w-3.5" />
                       <span className="text-[10px] font-black">{doubt.upvotes}</span>
                    </div>
                  )}
                  {doubt.bountyXP > 0 && (
                    <div className="h-7 px-2 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center gap-1.5 text-amber-700 dark:text-amber-500">
                       <Award className="h-3.5 w-3.5" />
                       <span className="text-[10px] font-black italic">{doubt.bountyXP}</span>
                    </div>
                  )}
                </div>
                 <div className="flex items-center gap-1.5 opacity-40">
                    <MessageCircle className="h-4 w-4" />
                    <span className="text-xs font-black">{doubt.replies?.length || 0}</span>
                 </div>
                 <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full hover:bg-brand-500 hover:text-black">
                    <ChevronRight className="h-4 w-4" />
                 </Button>
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
};
