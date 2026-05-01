'use client';

import { useState, useEffect, useRef } from 'react';
import { useDoubts } from '@/hooks/api/use-doubts';
import { Doubt } from '@/types/doubt';
import { 
  Search, ChevronRight, ShieldCheck, HelpCircle, Activity, Zap, Layout,
  MessageSquare, CheckCircle2, Clock, ArrowUpCircle, Calendar, X, Send,
  Target, Filter, User, Flame, Paperclip, FileIcon, Loader2, Trash2, Ban, Award
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { useSocket } from '@/providers/socket-provider';
import { useQueryClient } from '@tanstack/react-query';
import { MatrixPagination } from '@/components/shared/matrix-pagination';
import { UploadService } from '@/services/upload-service';

export default function DoubtsPage() {
  const [selectedDoubt, setSelectedDoubt] = useState<any>(null);
  const [replyContent, setReplyContent] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'open' | 'resolved'>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'upvotes' | 'unanswered'>('newest');
  const [currentPage, setCurrentPage] = useState(1);
  const [replyFile, setReplyFile] = useState<File | null>(null);
  const [isReplying, setIsReplying] = useState(false);
  const [bountyInput, setBountyInput] = useState('');
  const [showBountyInput, setShowBountyInput] = useState(false);
  const replyFileInputRef = useRef<any>(null);

  const { socket } = useSocket();
  const queryClient = useQueryClient();

  const { doubts, total, isLoading, replyDoubt, resolveDoubt, updateStatus, upvoteDoubt, upvoteReply, attachBounty, deleteDoubt } = useDoubts({
    search: debouncedSearch || undefined,
    status: filterStatus !== 'all' ? filterStatus : undefined,
    sort: sortBy,
    page: currentPage,
    limit: 20,
  });

  const currentDoubt = doubts?.find((d: any) => d._id === selectedDoubt?._id) || selectedDoubt;
  const totalPages = Math.ceil(total / 20);

  // Real-time sync
  useEffect(() => {
    if (!socket || !currentDoubt?._id) return;
    const eventName = `doubt_sync_${currentDoubt._id}`;
    const handleSync = () => { queryClient.invalidateQueries({ queryKey: ['doubts'] }); };
    socket.on(eventName, handleSync);
    return () => { socket.off(eventName, handleSync); };
  }, [socket, currentDoubt?._id, queryClient]);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchTerm), 400);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const handleReplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyContent.trim()) return;

    let attachmentUrl = '';
    if (replyFile) {
      try {
        setIsReplying(true);
        const res = await UploadService.uploadFile(replyFile);
        attachmentUrl = res.url;
      } catch (error) {
        console.error('Upload failed', error);
        return;
      } finally {
        setIsReplying(false);
      }
    }

    replyDoubt.mutate({ id: selectedDoubt._id, content: replyContent, attachmentUrl }, {
      onSuccess: () => { setReplyContent(''); setReplyFile(null); }
    });
  };

  const handleClose = () => {
    if (!selectedDoubt) return;
    if (window.confirm('TERMINATE ACADEMIC STREAM? This action will finalize the resolution cycle.')) {
      updateStatus.mutate({ id: selectedDoubt._id, status: 'closed' }, {
        onSuccess: () => setSelectedDoubt(null)
      });
    }
  };

  const handleDelete = () => {
    if (!selectedDoubt) return;
    if (window.confirm('PURGE this doubt permanently? This cannot be undone.')) {
      deleteDoubt.mutate(selectedDoubt._id, {
        onSuccess: () => setSelectedDoubt(null)
      });
    }
  };

  const handleBounty = () => {
    if (!selectedDoubt || !bountyInput) return;
    attachBounty.mutate({ id: selectedDoubt._id, bountyXP: Number(bountyInput) }, {
      onSuccess: () => { setBountyInput(''); setShowBountyInput(false); }
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-8 p-4">
        <div className="h-20 w-1/3 bg-white/5 rounded-2xl animate-pulse" />
        <div className="space-y-4">
          {[1,2,3].map(i => <Skeleton key={i} className="h-32 rounded-3xl bg-white/5 w-full" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      {/* Header */}
      <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
              <ShieldCheck className="h-5 w-5 text-emerald-500" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-black uppercase italic tracking-tighter text-white">Query <span className="text-emerald-500 text-3xl sm:text-4xl">Resolution</span></h1>
          </div>
          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.25em] ml-13 opacity-60">Admin Oversight &amp; Resolution Hub</p>
        </div>
        <div className="flex items-center gap-4 bg-white/5 border border-white/10 rounded-2xl px-4 sm:px-6 h-14 sm:h-16 shadow-2xl w-full sm:w-auto">
          <Zap className="h-5 w-5 sm:h-6 sm:w-6 text-emerald-500" />
          <div className="flex flex-col">
            <span className="text-[10px] sm:text-xs font-black italic text-emerald-500">BOUNTY TOTAL</span>
            <span className="text-lg sm:text-xl font-black text-white/80">{(doubts || []).reduce((acc: number, d: any) => acc + (d.bountyXP || 0), 0)} XP</span>
          </div>
        </div>
      </header>

      {/* Search + Filters */}
      <div className="space-y-4">
        <div className="relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-emerald-500 transition-colors" />
          <input 
            placeholder="SEARCH DOUBTS BY TITLE OR CONTENT..."
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
            className="w-full bg-white/5 border border-white/10 focus:border-emerald-500/40 rounded-2xl h-12 pl-12 pr-6 outline-none transition-all text-[10px] font-black tracking-widest placeholder:text-muted-foreground/30 uppercase"
          />
        </div>

        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
          <div className="flex items-center gap-1 bg-white/5 p-1 rounded-xl border border-white/10">
            {(['all', 'open', 'resolved'] as const).map((s) => (
              <Button key={s} variant="ghost" onClick={() => { setFilterStatus(s); setCurrentPage(1); }}
                className={cn("h-8 px-4 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all",
                  filterStatus === s ? "bg-emerald-500 text-black shadow-lg" : "text-muted-foreground hover:text-white"
                )}>{s}</Button>
            ))}
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <Select value={sortBy} onValueChange={(v: any) => { setSortBy(v); setCurrentPage(1); }}>
              <SelectTrigger className="h-8 w-[140px] bg-white/5 border-white/10 rounded-lg text-[9px] font-black uppercase tracking-widest">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-black border-white/10">
                <SelectItem value="newest" className="text-[9px] font-black uppercase">Newest</SelectItem>
                <SelectItem value="upvotes" className="text-[9px] font-black uppercase">Most Upvoted</SelectItem>
                <SelectItem value="unanswered" className="text-[9px] font-black uppercase">Unanswered</SelectItem>
              </SelectContent>
            </Select>
            <span className="text-[9px] font-black text-muted-foreground/40 uppercase tracking-widest">{total} Total</span>
          </div>
        </div>
      </div>

      {/* Doubt Cards */}
      <div className="grid gap-6">
        {doubts?.map((doubt: any) => (
          <div 
            key={doubt._id}
            onClick={() => setSelectedDoubt(doubt)}
            className="group relative bg-black/20 backdrop-blur-3xl border border-white/5 rounded-[1.5rem] sm:rounded-[2rem] p-4 sm:p-6 hover:border-emerald-500/30 transition-all cursor-pointer overflow-hidden flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-8"
          >
            {/* Status */}
            <div className={cn(
              "h-16 w-16 rounded-2xl flex flex-col items-center justify-center border transition-all shrink-0",
              doubt.status === 'resolved' 
                ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-500" 
                : "bg-emerald-500/10 border-emerald-500/20 text-emerald-500 shadow-xl shadow-emerald-500/5 group-hover:scale-110"
            )}>
              {doubt.status === 'resolved' ? <CheckCircle2 className="h-6 w-6" /> : <Clock className="h-6 w-6 animate-pulse" />}
              <span className="text-[7px] font-black uppercase tracking-widest mt-1">{doubt.status}</span>
            </div>

            <div className="flex-1 flex flex-col items-start gap-2 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-lg font-black uppercase italic tracking-tighter text-white truncate">{doubt.title}</h3>
                <Badge variant="outline" className="bg-white/5 border-white/5 text-[8px] font-black uppercase tracking-[0.2em] px-2 py-0.5 shrink-0">
                  {doubt.course?.title || 'General Query'}
                </Badge>
                {doubt.bountyXP > 0 && (
                  <Badge className="bg-amber-500/20 text-amber-400 border-amber-500/30 text-[8px] font-black uppercase px-2 py-0.5 shrink-0 animate-pulse">
                    <Flame className="h-3 w-3 mr-1" />+{doubt.bountyXP} XP
                  </Badge>
                )}
                {doubt.isEscalated && (
                  <Badge className="bg-red-500/10 text-red-400 border-red-500/20 text-[8px] font-black uppercase px-2 py-0.5 shrink-0">
                    <Zap className="h-3 w-3 mr-1" />Escalated
                  </Badge>
                )}
              </div>
              
              <p className="text-[10px] font-bold text-muted-foreground leading-relaxed uppercase tracking-widest opacity-40 line-clamp-1 italic">
                {doubt.description}
              </p>

              {doubt.attachmentUrl && (
                <div className="mt-2 relative h-12 w-20 rounded-lg overflow-hidden border border-white/5 opacity-40 group-hover:opacity-100 transition-opacity">
                  <img src={doubt.attachmentUrl} className="w-full h-full object-cover" />
                </div>
              )}

              <div className="flex items-center gap-6 mt-2 flex-wrap">
                <div className="flex items-center gap-2">
                  <MessageSquare className="h-3 w-3 text-muted-foreground/40" />
                  <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/40">{doubt.replies?.length || 0} Responses</span>
                </div>
                <button onClick={(e) => { e.stopPropagation(); upvoteDoubt.mutate(doubt._id); }} className="flex items-center gap-2 group/upvote">
                  <ArrowUpCircle className="h-3 w-3 text-muted-foreground/40 group-hover/upvote:text-emerald-500 transition-colors" />
                  <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/40 group-hover/upvote:text-emerald-500">{doubt.upvotes || 0} Consensus</span>
                </button>
                <div className="flex items-center gap-2">
                  <User className="h-3 w-3 text-muted-foreground/40" />
                  <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/40">{doubt.student?.fullName || doubt.student?.user?.fullName || 'Student'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-3 w-3 text-muted-foreground/40" />
                  <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/40">{new Date(doubt.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            </div>

            <Button variant="ghost" size="icon" className="h-12 w-12 rounded-xl hover:bg-emerald-500/10 text-muted-foreground hover:text-emerald-500 shrink-0">
              <ChevronRight className="h-6 w-6" />
            </Button>
          </div>
        ))}

        {/* Detail Dialog */}
        <Dialog open={!!selectedDoubt} onOpenChange={(open) => !open && setSelectedDoubt(null)}>
          <DialogContent className="sm:max-w-[700px] bg-black/90 backdrop-blur-3xl border-white/10 p-0 overflow-hidden rounded-[2.5rem] max-h-[85vh] flex flex-col">
            <div className="p-6 sm:p-8 space-y-6 overflow-y-auto flex-1 no-scrollbar">
              <DialogHeader className="space-y-4 text-left">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <Badge className={cn("text-[9px] font-black uppercase tracking-[0.2em] px-3 py-1 rounded-lg", 
                    currentDoubt?.status === 'resolved' ? "bg-emerald-500/20 text-emerald-500" : "bg-emerald-500/20 text-emerald-500"
                  )}>
                    {currentDoubt?.status} SIGNAL
                  </Badge>
                  <div className="flex items-center gap-2 flex-wrap">
                    {currentDoubt?.status !== 'resolved' && currentDoubt?.status !== 'closed' && (
                      <Button onClick={handleClose} variant="outline" size="sm" className="h-7 text-[7px] font-black uppercase tracking-widest border-red-500/30 text-red-400 hover:bg-red-500 hover:text-black gap-1">
                        <Ban className="h-3 w-3" /> Close
                      </Button>
                    )}
                    <Button onClick={handleDelete} variant="outline" size="sm" className="h-7 text-[7px] font-black uppercase tracking-widest border-red-500/30 text-red-400 hover:bg-red-500 hover:text-black gap-1">
                      <Trash2 className="h-3 w-3" /> Delete
                    </Button>
                    <Button onClick={() => setShowBountyInput(!showBountyInput)} variant="outline" size="sm" className="h-7 text-[7px] font-black uppercase tracking-widest border-amber-500/30 text-amber-400 hover:bg-amber-500 hover:text-black gap-1">
                      <Award className="h-3 w-3" /> Bounty
                    </Button>
                  </div>
                </div>
                {showBountyInput && (
                  <div className="flex items-center gap-2 mt-2">
                    <Input placeholder="XP Amount" type="number" value={bountyInput} onChange={(e) => setBountyInput(e.target.value)}
                      className="h-8 w-24 bg-white/5 border-amber-500/20 rounded-lg text-[10px] font-black text-white" />
                    <Button onClick={handleBounty} size="sm" className="h-8 bg-amber-500 hover:bg-amber-600 text-black text-[8px] font-black uppercase tracking-widest rounded-lg px-4">
                      Deploy
                    </Button>
                  </div>
                )}
                <DialogTitle className="text-2xl sm:text-3xl font-black uppercase italic tracking-tighter text-white leading-none">
                  {currentDoubt?.title}
                </DialogTitle>
                <DialogDescription className="sr-only">
                  Resolution thread for query: {currentDoubt?.title}
                </DialogDescription>
                <div className="p-4 sm:p-5 bg-white/5 rounded-2xl border border-white/5 mt-4">
                  <p className="text-[11px] font-bold text-muted-foreground uppercase leading-relaxed tracking-wider opacity-80 whitespace-pre-wrap break-words">
                    {currentDoubt?.description}
                  </p>
                  {currentDoubt?.attachmentUrl && (
                    <div className="mt-4">
                      <img 
                        src={currentDoubt.attachmentUrl} 
                        onClick={() => window.open(currentDoubt.attachmentUrl, '_blank')}
                        className="h-32 w-auto rounded-xl border border-white/10 cursor-pointer hover:scale-105 transition-transform" 
                      />
                    </div>
                  )}
                </div>
              </DialogHeader>

              {/* Replies */}
              <div className="space-y-6">
                <div className="flex items-center gap-3">
                  <Zap className="h-4 w-4 text-emerald-500" />
                  <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-white/40 italic">Response Matrix</h4>
                  <div className="h-px flex-1 bg-gradient-to-r from-white/10 to-transparent" />
                </div>

                <div className="space-y-4">
                  {currentDoubt?.replies?.map((reply: any) => (
                    <div key={reply._id} className={cn(
                      "p-4 sm:p-5 rounded-2xl border transition-all",
                      reply.isSolution ? "bg-emerald-500/5 border-emerald-500/20 ring-1 ring-emerald-500/20" : "bg-white/5 border-white/5"
                    )}>
                      <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-[10px] font-black text-emerald-500">
                            {reply.user?.fullName?.[0]}
                          </div>
                          <div className="flex flex-col">
                            <span className="text-[10px] font-black text-white uppercase tracking-wider">{reply.user?.fullName}</span>
                            <span className="text-[8px] font-bold text-muted-foreground/40 uppercase tracking-widest">{reply.user?.role}</span>
                          </div>
                        </div>
                        {reply.isSolution && (
                          <Badge className="bg-emerald-500 text-black text-[7px] font-black uppercase tracking-widest border-none">Official Resolution</Badge>
                        )}
                        {currentDoubt?.status !== 'resolved' && !reply.isSolution && (
                          <Button 
                            onClick={() => resolveDoubt.mutate({ doubtId: currentDoubt._id, replyId: reply._id })}
                            size="sm" variant="outline" 
                            className="h-7 text-[7px] font-black uppercase tracking-widest border-emerald-500/30 text-emerald-500 hover:bg-emerald-500 hover:text-black"
                          >Mark as Solution</Button>
                        )}
                      </div>
                      <p className="text-[10px] font-medium text-muted-foreground leading-relaxed tracking-wide break-words">{reply.content}</p>
                      {reply.attachmentUrl && (
                        <div className="mt-3">
                          <img src={reply.attachmentUrl} onClick={() => window.open(reply.attachmentUrl, '_blank')}
                            className="h-20 w-auto rounded-lg border border-white/5 cursor-pointer hover:opacity-80 transition-opacity" />
                        </div>
                      )}
                      <div className="mt-3">
                        <button onClick={() => upvoteReply.mutate({ doubtId: currentDoubt._id, replyId: reply._id })}
                          className="flex items-center gap-1.5 text-[8px] font-black uppercase text-muted-foreground/40 hover:text-emerald-500 transition-colors">
                          <ArrowUpCircle className="h-3 w-3" /> {reply.upvotes || 0} Upvotes
                        </button>
                      </div>
                    </div>
                  ))}

                  {(!currentDoubt?.replies || currentDoubt.replies.length === 0) && (
                    <div className="py-12 text-center space-y-3 opacity-20">
                      <Target className="h-10 w-10 mx-auto" />
                      <p className="text-[9px] font-black uppercase tracking-[0.2em]">Awaiting tactical reinforcement...</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Reply Footer */}
            {currentDoubt?.status !== 'resolved' ? (
              <footer className="p-4 sm:p-6 bg-black border-t border-white/5 space-y-4">
                {replyFile && (
                  <div className="flex items-center gap-3 p-2 rounded-xl bg-emerald-500/5 border border-emerald-500/10">
                    <FileIcon className="h-4 w-4 text-emerald-500" />
                    <span className="text-[8px] font-black text-white/60 truncate uppercase flex-1">{replyFile.name}</span>
                    <button onClick={() => setReplyFile(null)} className="text-white/20 hover:text-red-500"><X className="h-3 w-3" /></button>
                  </div>
                )}
                <form onSubmit={handleReplySubmit} className="relative group">
                  <input type="file" ref={replyFileInputRef} onChange={(e) => setReplyFile(e.target.files?.[0] || null)} className="hidden" accept="image/*,.pdf" />
                  <div className="absolute left-2 top-1/2 -translate-y-1/2 z-10">
                    <Button type="button" onClick={() => replyFileInputRef.current?.click()} variant="ghost" size="icon" className="h-10 w-10 text-white/20 hover:text-emerald-500">
                      <Paperclip className="h-4 w-4" />
                    </Button>
                  </div>
                  <Input 
                    placeholder="DEPLOY RESOLUTION INTELLIGENCE..."
                    className="h-14 bg-white/5 border-white/5 rounded-2xl pl-12 pr-16 text-[10px] font-black uppercase tracking-widest text-white placeholder:text-muted-foreground/20"
                    value={replyContent} onChange={(e) => setReplyContent(e.target.value)}
                  />
                  <Button type="submit" size="icon" 
                    className="absolute right-2 top-2 h-10 w-10 bg-emerald-500 hover:bg-emerald-600 text-black rounded-xl shadow-xl shadow-emerald-500/20"
                    disabled={replyDoubt.isPending || isReplying || !replyContent.trim()}>
                    {replyDoubt.isPending || isReplying ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                  </Button>
                </form>
              </footer>
            ) : (
              <footer className="p-6 sm:p-8 bg-emerald-500/5 border-t border-emerald-500/10 flex items-center justify-center gap-4">
                <div className="h-10 w-10 rounded-full bg-emerald-500/10 flex items-center justify-center">
                  <ShieldCheck className="h-5 w-5 text-emerald-500" />
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-500">Resolution Lockdown Active</span>
                  <span className="text-[8px] font-bold text-muted-foreground/60 uppercase tracking-widest">Query resolved and archived.</span>
                </div>
              </footer>
            )}
          </DialogContent>
        </Dialog>

        {/* Empty State */}
        {(!doubts || doubts.length === 0) && (
          <div className="py-32 flex flex-col items-center justify-center text-center space-y-6 border-2 border-dashed border-white/5 rounded-[3rem]">
            <div className="h-20 w-20 rounded-[2rem] bg-white/5 flex items-center justify-center">
              <Activity className="h-10 w-10 text-white/10" />
            </div>
            <div className="space-y-2">
              <h3 className="text-2xl font-black uppercase italic tracking-tighter opacity-20">Matrix <span className="text-white/5">Synced</span></h3>
              <p className="text-[10px] font-black text-muted-foreground/20 uppercase tracking-widest italic">No active query signals detected.</p>
            </div>
          </div>
        )}
      </div>

      <MatrixPagination page={currentPage} totalPages={totalPages} total={total} onPageChange={setCurrentPage} label="Doubts" />
    </div>
  );
}
