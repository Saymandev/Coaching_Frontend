'use client';

import { useState, useEffect, useRef } from 'react';
import { useDoubts } from '@/hooks/api/use-doubts';
import { useLearnerNexus } from '@/hooks/api/use-learner-nexus';
import {
  HelpCircle,
  Plus,
  MessageSquare,
  CheckCircle2,
  Clock,
  ChevronRight,
  ArrowUpCircle,
  Calendar,
  X,
  Send,
  Zap,
  Target,
  Activity,
  ShieldCheck,
  Search,
  Flame,
  Filter,
  User
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuthStore } from '@/store/use-auth-store';
import { MatrixPagination } from '@/components/shared/matrix-pagination';
import { UploadService } from '@/services/upload-service';
import { useSocket } from '@/providers/socket-provider';
import { useQueryClient } from '@tanstack/react-query';
import { FileIcon, ImageIcon, Paperclip, Loader2 } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function DoubtsPage() {
  const { user } = useAuthStore();
  const { enrollments } = useLearnerNexus();

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedDoubt, setSelectedDoubt] = useState<any>(null);
  const [replyContent, setReplyContent] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'open' | 'resolved'>('all');
  const [showMyDoubts, setShowMyDoubts] = useState(false);
  const [sortBy, setSortBy] = useState<'newest' | 'upvotes' | 'unanswered'>('newest');
  const [currentPage, setCurrentPage] = useState(1);
  const [attachedFile, setAttachedFile] = useState<File | null>(null);
  const [replyFile, setReplyFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isReplying, setIsReplying] = useState(false);
  const fileInputRef = useRef<any>(null);
  const replyFileInputRef = useRef<any>(null);

  const { socket } = useSocket();
  const queryClient = useQueryClient();

  // Backend-driven query params
  const { doubts, total, isLoading, createDoubt, replyDoubt, resolveDoubt } = useDoubts({
    search: debouncedSearch || undefined,
    status: filterStatus !== 'all' ? filterStatus : undefined,
    sort: sortBy,
    myDoubts: showMyDoubts ? 'true' : undefined,
    page: currentPage,
    limit: 20,
  });

  const currentDoubt = doubts?.find((d: any) => d._id === selectedDoubt?._id) || selectedDoubt;

  useEffect(() => {
    if (!socket || !currentDoubt?._id) return;
    const eventName = `doubt_sync_${currentDoubt._id}`;
    const handleSync = () => {
        queryClient.invalidateQueries({ queryKey: ['doubts'] });
    };
    socket.on(eventName, handleSync);
    return () => { socket.off(eventName, handleSync); };
  }, [socket, currentDoubt?._id, queryClient]);

  // Debounce search to avoid hitting backend on every keystroke
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchTerm), 400);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const totalPages = Math.ceil(total / 20);

  const [newDoubt, setNewDoubt] = useState({
    title: '',
    description: '',
    batch: '',
    course: ''
  });

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    let attachmentUrl = '';
    if (attachedFile) {
        try {
            setIsUploading(true);
            const res = await UploadService.uploadFile(attachedFile);
            attachmentUrl = res.url;
        } catch (error) {
            console.error('Upload failed', error);
            return;
        } finally {
            setIsUploading(false);
        }
    }

    createDoubt.mutate({ ...newDoubt, attachmentUrl }, {
      onSuccess: () => {
        setIsCreateOpen(false);
        setNewDoubt({ title: '', description: '', batch: '', course: '' });
        setAttachedFile(null);
      }
    });
  };

  const { upvoteDoubt, upvoteReply } = useDoubts();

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
      onSuccess: () => {
        setReplyContent('');
        setReplyFile(null);
      }
    });
  };


  if (isLoading) {
    return (
      <div className="space-y-6 sm:space-y-8 p-1 sm:p-4">
        <div className="h-20 w-1/3 bg-muted/50 rounded-2xl animate-pulse" />
        <div className="space-y-4">
           {[1,2,3].map(i => <Skeleton key={i} className="h-32 rounded-3xl bg-muted/50 w-full" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-700">
      <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
         <div className="flex flex-col gap-2">
            <div className="flex items-center gap-3">
               <div className="h-10 w-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center shrink-0">
                  <HelpCircle className="h-5 w-5 text-blue-700 dark:text-blue-500" />
               </div>
               <h1 className="text-2xl sm:text-3xl font-black uppercase italic tracking-tighter text-foreground">Query <span className="text-blue-700 dark:text-blue-500 text-3xl sm:text-4xl">Matrix</span></h1>
            </div>
            <p className="ml-13 truncate text-[8px] sm:text-[10px] font-bold text-muted-foreground uppercase tracking-[0.12em] sm:tracking-[0.25em] opacity-60">Academic Support & Neural Hub</p>
         </div>

         <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button className="h-12 px-6 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black uppercase tracking-widest shadow-xl shadow-blue-600/20 group text-[10px] sm:text-xs w-full sm:w-auto">
                  <Plus className="mr-2 h-4 w-4 group-hover:rotate-90 transition-transform" />
                  <span className="hidden sm:inline">Initialize Query Signal</span>
                  <span className="sm:hidden">New Query</span>
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px] bg-background/90 backdrop-blur-2xl border-border p-0 overflow-hidden rounded-[1.5rem] sm:rounded-[2rem]">
              <div className="h-2 w-full bg-blue-600 animate-pulse" />
              <div className="p-5 sm:p-8 space-y-5 sm:space-y-6">
                <DialogHeader>
                  <DialogTitle className="text-2xl font-black uppercase italic tracking-tighter text-foreground">New <span className="text-blue-700 dark:text-blue-500">Query Signal</span></DialogTitle>
                  <DialogDescription className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest leading-relaxed">
                    Broadcast your academic blocker to the institutional collective for tactical resolution.
                  </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleCreateSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Academic Context (Course/Batch)</label>
                    <Select onValueChange={(val) => {
                      const enrollment = enrollments?.find((e: any) => e.batch?._id === val);
                      const course = (enrollment?.batch as any)?.course;
                      const courseId = course?._id || course; // Handle both populated and raw ID

                      setNewDoubt({
                        ...newDoubt,
                        batch: val,
                        course: courseId
                      });
                    }}>
                      <SelectTrigger className="h-12 bg-muted/50 border-border dark:border-border/50 rounded-xl text-foreground font-bold uppercase tracking-widest text-[10px]">
                        <SelectValue placeholder="SELECT BATCH" />
                      </SelectTrigger>
                      <SelectContent className="bg-background border-border">
                        {enrollments?.map((e: any) => (
                          <SelectItem key={e.batch?._id} value={e.batch?._id} className="text-[9px] font-black uppercase tracking-widest py-3">
                            {e.batch?.course?.title} - {e.batch?.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Query Designation</label>
                    <Input
                      placeholder="SHORT, TACTICAL TITLE"
                      className="h-12 bg-muted/50 border-border dark:border-border/50 rounded-xl text-foreground font-bold uppercase tracking-widest text-[10px]"
                      value={newDoubt.title}
                      onChange={(e) => setNewDoubt({ ...newDoubt, title: e.target.value })}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Substantive Intelligence</label>
                    <Textarea
                      placeholder="PROVIDE FULL BLOCKER CONTEXT..."
                      className="min-h-[120px] bg-muted/50 border-border dark:border-border/50 rounded-2xl text-foreground font-bold uppercase tracking-widest text-[10px] p-4"
                      value={newDoubt.description}
                      onChange={(e) => setNewDoubt({ ...newDoubt, description: e.target.value })}
                      required
                    />
                   </div>

                   <div className="space-y-2">
                     <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Auxiliary Intelligence (Attachment)</label>
                     {attachedFile ? (
                        <div className="flex items-center gap-3 p-3 rounded-xl bg-blue-500/5 border border-blue-500/10">
                           <FileIcon className="h-5 w-5 text-blue-700 dark:text-blue-500" />
                           <span className="text-[10px] font-black text-foreground truncate uppercase flex-1">{attachedFile.name}</span>
                           <Button variant="ghost" size="icon" onClick={() => setAttachedFile(null)} className="h-8 w-8 text-muted-foreground dark:text-white/20 hover:text-red-500">
                              <X className="h-4 w-4" />
                           </Button>
                        </div>
                     ) : (
                        <Button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          variant="outline"
                          className="w-full h-12 border-dashed border-border bg-muted/50 hover:bg-muted rounded-xl text-[9px] font-black uppercase tracking-widest text-muted-foreground"
                        >
                           <Paperclip className="h-4 w-4 mr-2" /> Upload Visual Artifact
                        </Button>
                     )}
                     <input
                        type="file"
                        ref={fileInputRef}
                        className="hidden"
                        onChange={(e) => setAttachedFile(e.target.files?.[0] || null)}
                        accept="image/*,.pdf,.zip"
                     />
                   </div>

                   <Button
                     type="submit"
                     className="w-full h-14 bg-white hover:bg-white/90 text-black font-black uppercase tracking-[0.2em] rounded-2xl text-[11px] shadow-2xl shadow-white/10"
                     disabled={createDoubt.isPending || isUploading}
                   >
                     {createDoubt.isPending || isUploading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : "DISPATCH SIGNAL"}
                   </Button>
                 </form>
              </div>
            </DialogContent>
         </Dialog>
      </header>

      {/* Search + Filter Controls */}
      <div className="space-y-4">
        <div className="relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-blue-500 transition-colors" />
          <input
            placeholder="SEARCH DOUBTS BY TITLE OR CONTENT..."
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
            className="w-full bg-muted/50 border border-border focus:border-blue-500/40 rounded-2xl h-12 pl-12 pr-6 outline-none transition-all text-[10px] font-black tracking-widest placeholder:text-muted-foreground/30 uppercase"
          />
        </div>

        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
          {/* Status Tabs */}
          <div className="flex w-full sm:w-auto items-center gap-1 bg-muted/50 p-1 rounded-xl border border-border">
            {(['all', 'open', 'resolved'] as const).map((s) => (
              <Button key={s} variant="ghost" onClick={() => { setFilterStatus(s); setCurrentPage(1); }}
                className={cn("h-8 flex-1 sm:flex-none px-2 sm:px-4 rounded-lg text-[8px] sm:text-[9px] font-black uppercase tracking-[0.08em] sm:tracking-widest transition-all",
                  filterStatus === s ? "bg-blue-600 text-white shadow-lg" : "text-muted-foreground hover:text-foreground"
                )}>{s}</Button>
            ))}
          </div>

          <div className="flex w-full sm:w-auto items-center gap-2 sm:gap-3 flex-wrap">
            {/* My Doubts Toggle */}
            <Button variant="ghost" onClick={() => { setShowMyDoubts(!showMyDoubts); setCurrentPage(1); }}
              className={cn("h-8 px-3 sm:px-4 rounded-lg text-[8px] sm:text-[9px] font-black uppercase tracking-[0.08em] sm:tracking-widest border transition-all",
                showMyDoubts ? "bg-blue-500/20 text-blue-700 dark:text-blue-400 border-blue-500/30" : "border-border text-muted-foreground"
              )}>
              <User className="h-3 w-3 mr-1.5" /> My Doubts
            </Button>

            {/* Sort */}
            <Select value={sortBy} onValueChange={(v: any) => { setSortBy(v); setCurrentPage(1); }}>
              <SelectTrigger className="h-8 w-[140px] bg-muted/50 border-border rounded-lg text-[9px] font-black uppercase tracking-widest">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-background border-border">
                <SelectItem value="newest" className="text-[9px] font-black uppercase">Newest</SelectItem>
                <SelectItem value="upvotes" className="text-[9px] font-black uppercase">Most Upvoted</SelectItem>
                <SelectItem value="unanswered" className="text-[9px] font-black uppercase">Unanswered</SelectItem>
              </SelectContent>
            </Select>

            <span className="text-[9px] font-black text-muted-foreground dark:text-muted-foreground/40 uppercase tracking-widest">{total} Total</span>
          </div>
        </div>
      </div>

      <div className="grid gap-6">
        {doubts?.map((doubt: any) => (
          <div
            key={doubt._id}
            onClick={() => setSelectedDoubt(doubt)}
            className="group relative bg-background/20 backdrop-blur-3xl border border-border dark:border-border/50 rounded-[1.5rem] sm:rounded-[2rem] p-4 sm:p-6 hover:border-blue-500/30 transition-all cursor-pointer overflow-hidden flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-8"
          >
            {/* Status Vector */}
            <div className={cn(
              "h-16 w-16 rounded-2xl flex flex-col items-center justify-center border transition-all",
              doubt.status === 'resolved'
                ? "bg-brand-500/10 border-brand-500/20 text-brand-700 dark:text-brand-500"
                : "bg-blue-500/10 border-blue-500/20 text-blue-700 dark:text-blue-500 shadow-xl shadow-blue-500/5 group-hover:scale-110"
            )}>
               {doubt.status === 'resolved' ? <CheckCircle2 className="h-6 w-6" /> : <Clock className="h-6 w-6 animate-pulse" />}
               <span className="text-[7px] font-black uppercase tracking-widest mt-1">{doubt.status}</span>
            </div>

            <div className="flex-1 flex flex-col items-start gap-2 min-w-0">
               <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-lg font-black uppercase italic tracking-tighter text-foreground truncate">
                    {doubt.title}
                  </h3>
                  <Badge variant="outline" className="bg-muted/50 border-border dark:border-border/50 text-[8px] font-black uppercase tracking-[0.2em] px-2 py-0.5 shrink-0">
                    {doubt.course?.title || 'General Query'}
                  </Badge>
                  {doubt.bountyXP > 0 && (
                    <Badge className="bg-amber-500/20 text-amber-700 dark:text-amber-400 border-amber-500/30 text-[8px] font-black uppercase px-2 py-0.5 shrink-0 animate-pulse">
                      <Flame className="h-3 w-3 mr-1" />+{doubt.bountyXP} XP
                    </Badge>
                  )}
                  {doubt.isEscalated && (
                    <Badge className="bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/20 text-[8px] font-black uppercase px-2 py-0.5 shrink-0">
                      <Zap className="h-3 w-3 mr-1" />Escalated
                    </Badge>
                  )}
               </div>

               <p className="text-[10px] font-bold text-muted-foreground leading-relaxed uppercase tracking-widest opacity-40 line-clamp-1 italic">
                  {doubt.description}
               </p>

                {doubt.attachmentUrl && (
                  <div className="mt-2 relative h-12 w-20 rounded-lg overflow-hidden border border-border dark:border-border/50 opacity-40 group-hover:opacity-100 transition-opacity">
                     <img src={doubt.attachmentUrl} className="w-full h-full object-cover" />
                  </div>
                )}

               <div className="flex flex-wrap items-center gap-x-4 gap-y-2 sm:gap-6 mt-2">
                  <div className="flex items-center gap-2">
                     <MessageSquare className="h-3 w-3 text-muted-foreground dark:text-muted-foreground/40" />
                     <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground dark:text-muted-foreground/40">{doubt.replies?.length || 0} Responses</span>
                  </div>
                  <button
                    onClick={(e) => { e.stopPropagation(); upvoteDoubt.mutate(doubt._id); }}
                    className="flex items-center gap-2 group/upvote"
                  >
                     <ArrowUpCircle className="h-3 w-3 text-muted-foreground dark:text-muted-foreground/40 group-hover/upvote:text-brand-500 transition-colors" />
                     <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground dark:text-muted-foreground/40 group-hover/upvote:text-brand-500">{doubt.upvotes || 0} Consensus</span>
                  </button>
                  <div className="flex items-center gap-2">
                     <Calendar className="h-3 w-3 text-muted-foreground dark:text-muted-foreground/40" />
                     <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground dark:text-muted-foreground/40">{new Date(doubt.createdAt).toLocaleDateString()}</span>
                  </div>
               </div>
            </div>

            <Button variant="ghost" size="icon" className="h-12 w-12 rounded-xl hover:bg-blue-500/10 text-muted-foreground hover:text-blue-500">
               <ChevronRight className="h-6 w-6" />
            </Button>
          </div>
        ))}

        {/* Thread Dialog */}
        <Dialog open={!!selectedDoubt} onOpenChange={(open) => !open && setSelectedDoubt(null)}>
          <DialogContent className="sm:max-w-[700px] bg-background/90 backdrop-blur-3xl border-border p-0 overflow-hidden rounded-[1.5rem] sm:rounded-[2.5rem] max-h-[85vh] flex flex-col">
            <div className="p-5 sm:p-8 space-y-5 sm:space-y-6 overflow-y-auto flex-1 custom-scrollbar">
               <DialogHeader className="space-y-4 text-left">
                  <div className="flex items-center justify-between">
                     <Badge className={cn("text-[9px] font-black uppercase tracking-[0.2em] px-3 py-1 rounded-lg",
                       currentDoubt?.status === 'resolved' ? "bg-brand-500/20 text-brand-700 dark:text-brand-500" : "bg-blue-500/20 text-blue-700 dark:text-blue-500"
                     )}>
                        {currentDoubt?.status} SIGNAL
                     </Badge>
                     <span className="text-[9px] font-black text-muted-foreground dark:text-muted-foreground/40 uppercase tracking-widest">Signal Hash: {currentDoubt?._id.slice(-8)}</span>
                  </div>
                  <DialogTitle className="text-2xl sm:text-3xl font-black uppercase italic tracking-tighter text-foreground leading-none underline decoration-blue-500/30 underline-offset-8 decoration-4">
                     {currentDoubt?.title}
                  </DialogTitle>
                  <DialogDescription className="sr-only">
                    Tactical discussion and resolution matrix for query thread: {currentDoubt?.title}
                  </DialogDescription>
                  <div className="p-5 bg-muted/50 rounded-2xl border border-border dark:border-border/50 mt-4">
                     <p className="text-[11px] font-bold text-muted-foreground uppercase leading-relaxed tracking-wider opacity-80 whitespace-pre-wrap">
                        {currentDoubt?.description}
                     </p>
                     {currentDoubt?.attachmentUrl && (
                        <div className="mt-4">
                           <img
                              src={currentDoubt.attachmentUrl}
                              onClick={() => window.open(currentDoubt.attachmentUrl, '_blank')}
                              className="h-32 w-auto rounded-xl border border-border cursor-pointer hover:scale-105 transition-transform"
                           />
                        </div>
                     )}
                  </div>
               </DialogHeader>

               <div className="space-y-6">
                  <div className="flex items-center gap-3">
                     <Zap className="h-4 w-4 text-blue-700 dark:text-blue-500" />
                     <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground dark:text-muted-foreground/50 italic">Response Matrix</h4>
                     <div className="h-px flex-1 bg-gradient-to-r from-white/10 to-transparent" />
                  </div>

                  <div className="space-y-4">
                    {currentDoubt?.replies?.map((reply: any) => (
                      <div
                        key={reply._id}
                        className={cn(
                          "p-5 rounded-2xl border transition-all",
                          reply.isAcceptedSolution
                            ? "bg-brand-500/5 border-brand-500/20 ring-1 ring-brand-500/20"
                            : "bg-muted/50 border-border dark:border-border/50"
                        )}
                      >
                        <div className="flex items-center justify-between mb-3">
                           <div className="flex items-center gap-3">
                              <div className="h-8 w-8 rounded-lg bg-blue-500/10 flex items-center justify-center text-[10px] font-black text-blue-700 dark:text-blue-500">
                                 {reply.user?.fullName?.[0]}
                              </div>
                              <div className="flex flex-col">
                                 <span className="text-[10px] font-black text-foreground uppercase tracking-wider">{reply.user?.fullName}</span>
                                 <span className="text-[8px] font-bold text-muted-foreground dark:text-muted-foreground/40 uppercase tracking-widest">{reply.user?.role}</span>
                              </div>
                           </div>
                           {reply.isAcceptedSolution && (
                             <Badge className="bg-brand-500 text-black text-[7px] font-black uppercase tracking-widest border-none">Accepted Solution</Badge>
                           )}
                           {currentDoubt?.status !== 'resolved' && (user?.id === currentDoubt?.student?._id || user?.id === currentDoubt?.student) && (
                             <Button
                              onClick={() => resolveDoubt.mutate({ doubtId: currentDoubt._id, replyId: reply._id })}
                              size="sm"
                              variant="outline"
                              className="h-7 text-[7px] font-black uppercase tracking-widest border-brand-500/30 text-brand-700 dark:text-brand-500 hover:bg-brand-500 hover:text-black"
                             >
                               Mark as Solution
                             </Button>
                           )}
                        </div>
                        <p className="text-[10px] font-medium text-muted-foreground leading-relaxed tracking-wide">
                          {reply.content}
                        </p>
                        {reply.attachmentUrl && (
                           <div className="mt-3">
                              <img
                                 src={reply.attachmentUrl}
                                 onClick={() => window.open(reply.attachmentUrl, '_blank')}
                                 className="h-20 w-auto rounded-lg border border-border dark:border-border/50 cursor-pointer hover:opacity-80 transition-opacity"
                              />
                           </div>
                        )}
                        <div className="mt-3">
                           <button
                              onClick={() => upvoteReply.mutate({ doubtId: currentDoubt._id, replyId: reply._id })}
                              className="flex items-center gap-1.5 text-[8px] font-black uppercase text-muted-foreground dark:text-muted-foreground/40 hover:text-brand-500 transition-colors"
                           >
                              <ArrowUpCircle className="h-3 w-3" />
                              {reply.upvotes || 0} Upvotes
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

            {currentDoubt?.status !== 'resolved' ? (
              <footer className="p-4 sm:p-6 bg-background border-t border-border dark:border-border/50 space-y-4">
                {replyFile && (
                   <div className="flex items-center gap-3 p-2 rounded-xl bg-blue-500/5 border border-blue-500/10">
                      <FileIcon className="h-4 w-4 text-blue-700 dark:text-blue-500" />
                      <span className="text-[8px] font-black text-muted-foreground truncate uppercase flex-1">{replyFile.name}</span>
                      <button onClick={() => setReplyFile(null)} className="text-muted-foreground dark:text-white/20 hover:text-red-500">
                         <X className="h-3 w-3" />
                      </button>
                   </div>
                )}
                <form onSubmit={handleReplySubmit} className="relative group">
                  <input
                    type="file"
                    ref={replyFileInputRef}
                    onChange={(e) => setReplyFile(e.target.files?.[0] || null)}
                    className="hidden"
                    accept="image/*,.pdf"
                  />
                  <div className="absolute left-2 top-1/2 -translate-y-1/2 z-10">
                     <Button
                       type="button"
                       onClick={() => replyFileInputRef.current?.click()}
                       variant="ghost"
                       size="icon"
                       className="h-10 w-10 text-muted-foreground dark:text-white/20 hover:text-blue-500"
                     >
                        <Paperclip className="h-4 w-4" />
                     </Button>
                  </div>
                  <Input
                     placeholder="DECODE QUERY & PROVIDE INTELLIGENCE..."
                     className="h-14 bg-muted/50 border-border dark:border-border/50 rounded-2xl pl-12 pr-16 text-[10px] font-black uppercase tracking-widest text-foreground placeholder:text-muted-foreground/20"
                     value={replyContent}
                     onChange={(e) => setReplyContent(e.target.value)}
                  />
                  <Button
                    type="submit"
                    size="icon"
                    className="absolute right-2 top-2 h-10 w-10 bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-xl shadow-blue-600/20"
                    disabled={replyDoubt.isPending || isReplying || !replyContent.trim()}
                  >
                    {replyDoubt.isPending || isReplying ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                  </Button>
                </form>
              </footer>
            ) : (
              <footer className="p-5 sm:p-8 bg-brand-500/5 border-t border-brand-500/10 flex items-center justify-center gap-3 sm:gap-4 animate-in fade-in slide-in-from-bottom-2 duration-500">
                <div className="h-10 w-10 rounded-full bg-brand-500/10 flex items-center justify-center">
                   <ShieldCheck className="h-5 w-5 text-brand-700 dark:text-brand-500" />
                </div>
                <div className="flex flex-col">
                   <span className="text-[10px] font-black uppercase tracking-[0.2em] text-brand-700 dark:text-brand-500">Resolution Lockdown Active</span>
                   <span className="text-[8px] font-bold text-muted-foreground dark:text-muted-foreground/60 uppercase tracking-widest">This architectural query has been successfully synchronized and archived.</span>
                </div>
              </footer>
            )}
          </DialogContent>
        </Dialog>

        {(!doubts || doubts.length === 0) && (
          <div className="py-32 flex flex-col items-center justify-center text-center space-y-6 border-2 border-dashed border-border dark:border-border/50 rounded-[3rem]">
             <div className="h-20 w-20 rounded-[2rem] bg-muted/50 flex items-center justify-center">
                <Activity className="h-10 w-10 text-muted-foreground dark:text-white/10" />
             </div>
             <div className="space-y-2">
                <h3 className="text-2xl font-black uppercase italic tracking-tighter opacity-20">Matrix <span className="text-muted-foreground dark:text-white/5">Synced</span></h3>
                <p className="text-[10px] font-black text-muted-foreground dark:text-muted-foreground/20 uppercase tracking-widest italic">No active query signals detected in your BATCH.</p>
             </div>
          </div>
        )}
      </div>

      {/* Pagination */}
      <MatrixPagination page={currentPage} totalPages={totalPages} total={total} onPageChange={setCurrentPage} label="Doubts" />
    </div>
  );
}
