'use client';

import { useState } from 'react';
import { Doubt, DoubtReply } from '@/types/doubt';
import { useSession } from '@/hooks/api/use-session';
import { cn } from '@/lib/utils';
import {
  Send,
  CheckCircle2,
  Award,
  User,
  Calendar,
  ShieldCheck,
  Zap,
  HelpCircle,
  MessageSquare,
  Lock,
  Paperclip,
  ImageIcon,
  FileIcon,
  ArrowUpCircle,
  X,
  Loader2
} from 'lucide-react';
import { UploadService } from '@/services/upload-service';
import { useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';

interface DoubtDetailProps {
  doubt: Doubt;
  onReply: (content: string, attachmentUrl?: string) => void;
  onResolve: (replyId: string) => void;
  onUpvoteReply: (replyId: string) => void;
  onClose: () => void;
  isReplying?: boolean;
}

export const DoubtDetail = ({ doubt, onReply, onResolve, onUpvoteReply, onClose, isReplying }: DoubtDetailProps) => {
  const { user: currentUser } = useSession();
  const [replyText, setReplyText] = useState('');
  const [attachedFile, setAttachedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleReplySubmit = async () => {
    if (!replyText.trim()) return;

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

    onReply(replyText, attachmentUrl);
    setReplyText('');
    setAttachedFile(null);
  };

  return (
    <div className="flex-1 flex flex-col bg-background/20 backdrop-blur-3xl rounded-[2.5rem] border border-border dark:border-border/50 overflow-hidden animate-in slide-in-from-right-8 duration-500">
      {/* Detail Header HUD */}
      <div className="p-4 border-b border-border dark:border-border/50 bg-muted/30">
         <div className="flex justify-between items-start gap-4">
            <div className="space-y-4">
              <div className="flex items-center gap-3 text-brand-700 dark:text-brand-500">
                <HelpCircle className="h-4 w-4" />
                <span className="text-[10px] font-black uppercase tracking-[0.4em]">BATCH Protocol: Query Analysis</span>
              </div>
              <h2 className="text-3xl font-black uppercase italic tracking-tighter leading-tight">
                {doubt.title}
              </h2>
              <div className="flex items-center gap-6">
                 <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground dark:text-muted-foreground/50">
                    <User className="h-3.5 w-3.5 text-brand-700 dark:text-brand-500" />
                    {doubt.student?.fullName || (doubt.student as any)?.user?.fullName || 'STUDENT'}
                 </div>
                 <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground dark:text-muted-foreground/50">
                    <Calendar className="h-3.5 w-3.5" />
                    {new Date(doubt.createdAt).toLocaleDateString()}
                 </div>
              </div>
            </div>

            <div className="flex flex-col items-end gap-3">
               <div className="bg-brand-500 text-black p-4 rounded-3xl flex flex-col items-center gap-1 shadow-2xl shadow-brand-500/20">
                  <span className="text-[9px] font-bold uppercase tracking-widest opacity-60">Resolution Reward</span>
                  <div className="flex items-baseline gap-1">
                     <span className="text-3xl font-black italic">{doubt.bountyXP}</span>
                     <span className="text-[10px] font-black uppercase">XP</span>
                  </div>
               </div>

               {currentUser?.role !== 'student' && doubt.status === 'PENDING' && (
                 <Button
                    variant="outline"
                    size="sm"
                    onClick={onClose}
                    className="h-9 px-4 rounded-xl border-border hover:bg-red-500/10 hover:text-red-500 hover:border-red-500/20 text-[9px] font-black uppercase tracking-widest transition-all gap-2"
                 >
                    <Lock className="h-3 w-3" /> Terminate Stream
                 </Button>
               )}

               {doubt.status === 'CLOSED' && (
                 <div className="px-4 py-2 rounded-xl bg-muted/50 border border-border text-[9px] font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                    <Lock className="h-3 w-3" /> Stream Terminated
                 </div>
               )}
            </div>
         </div>

         <div className="mt-4 p-5 rounded-2xl bg-muted/50 border border-border relative group">
            <p className="text-sm font-bold text-foreground/80 leading-relaxed uppercase tracking-widest whitespace-pre-wrap">
              {doubt.description}
            </p>
            {doubt.attachmentUrl && (
              <div className="mt-4">
                 <img
                    src={doubt.attachmentUrl}
                    onClick={() => window.open(doubt.attachmentUrl, '_blank')}
                    className="h-32 w-auto rounded-xl border border-border cursor-pointer hover:scale-105 transition-transform"
                 />
              </div>
            )}
            <div className="absolute -top-3 -left-3 h-10 w-10 bg-brand-500/10 border border-brand-500/20 rounded-2xl flex items-center justify-center">
               <Zap className="h-5 w-5 text-brand-700 dark:text-brand-500" />
            </div>
         </div>
      </div>

      {/* Thread Matrix */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar">
         <div className="flex items-center gap-3 mb-2">
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-brand-700 dark:text-brand-500">Response Spectrum</span>
            <div className="h-px flex-1 bg-muted/50" />
            <span className="text-[9px] font-bold text-muted-foreground uppercase">{doubt.replies?.length || 0} Signals Detected</span>
         </div>

         {doubt.replies?.length === 0 ? (
           <div className="flex flex-col items-center justify-center p-12 gap-4 text-center">
              <MessageSquare className="h-10 w-10 text-muted-foreground dark:text-muted-foreground/20" />
              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground dark:text-muted-foreground/40">Awaiting Educational Intervention...</p>
           </div>
         ) : (
           doubt.replies.map((reply) => (
             <div key={reply._id} className={cn(
               "relative p-6 rounded-3xl border transition-all",
               reply.isSolution
                 ? "bg-brand-500 border-brand-500 shadow-xl shadow-brand-500/20"
                 : "bg-muted/50 border-border dark:border-border/50"
             )}>
                <div className="flex justify-between items-start mb-4">
                   <div className="flex items-center gap-3">
                      <div className={cn(
                        "h-8 w-8 rounded-xl flex items-center justify-center",
                        reply.isSolution ? "bg-background/20" : "bg-muted/50"
                      )}>
                         <User className={cn("h-4 w-4", reply.isSolution ? "text-black" : "text-brand-700 dark:text-brand-500")} />
                      </div>
                      <div className="flex flex-col">
                        <span className={cn("text-[10px] font-black uppercase tracking-widest", reply.isSolution ? "text-black" : "text-foreground")}>
                          {reply.user?.fullName}
                        </span>
                        <span className={cn("text-[8px] font-bold uppercase", reply.isSolution ? "text-black/40" : "text-muted-foreground")}>
                          {reply.user?.role}
                        </span>
                      </div>
                   </div>

                   {!reply.isSolution && currentUser?.role !== 'student' && (
                     <Button
                       variant="ghost"
                       size="sm"
                       onClick={() => onResolve(reply._id)}
                       className="h-8 rounded-lg hover:bg-brand-500 hover:text-black gap-2 text-[9px] font-black uppercase tracking-widest"
                     >
                       <CheckCircle2 className="h-3.5 w-3.5" /> Mark Solution
                     </Button>
                   )}

                   {reply.isSolution && (
                      <div className="flex items-center gap-2 bg-background/20 px-3 py-1 rounded-full">
                         <ShieldCheck className="h-3 w-3 text-black" />
                         <span className="text-[8px] font-black uppercase tracking-widest text-black">Official Resolution</span>
                      </div>
                   )}
                </div>

                <p className={cn(
                  "text-xs font-bold leading-relaxed tracking-wider",
                  reply.isSolution ? "text-black" : "text-foreground/80"
                )}>
                  {reply.content}
                </p>

                {reply.attachmentUrl && (
                   <div className="mt-3">
                      <img
                         src={reply.attachmentUrl}
                         onClick={() => window.open(reply.attachmentUrl, '_blank')}
                         className={cn(
                           "h-20 w-auto rounded-lg border cursor-pointer hover:opacity-80 transition-opacity",
                           reply.isSolution ? "border-black/20" : "border-border dark:border-border/50"
                         )}
                      />
                   </div>
                )}

                <div className="mt-3">
                   <button
                      onClick={() => onUpvoteReply(reply._id)}
                      className={cn(
                        "flex items-center gap-1.5 text-[8px] font-black uppercase transition-colors",
                        reply.isSolution ? "text-black/40 hover:text-black" : "text-muted-foreground dark:text-muted-foreground/40 hover:text-brand-500"
                      )}
                   >
                      <ArrowUpCircle className="h-3 w-3" />
                      {reply.upvotes || 0} Upvotes
                   </button>
                </div>
             </div>
           ))
         )}
      </div>

      {/* Resolution Input / Lockdown Interface */}
      <div className="p-4 border-t border-border dark:border-border/50 bg-muted/30">
         {doubt.status === 'RESOLVED' ? (
            <div className="flex flex-col items-center justify-center p-6 bg-brand-500/5 border border-brand-500/10 rounded-2xl gap-3 animate-in fade-in zoom-in duration-500">
               <div className="h-10 w-10 rounded-full bg-brand-500/10 flex items-center justify-center">
                  <Lock className="h-5 w-5 text-brand-700 dark:text-brand-500" />
               </div>
               <div className="text-center">
                  <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-brand-700 dark:text-brand-500 mb-1">Resolution Cycle Complete</h4>
                  <p className="text-[9px] font-bold text-muted-foreground dark:text-white/30 uppercase tracking-widest italic">Further communication is restricted to preserve solution integrity.</p>
               </div>
            </div>
         ) : (
            <div className="space-y-4">
               {attachedFile && (
                  <div className="flex items-center gap-3 p-2 rounded-xl bg-brand-500/5 border border-brand-500/10">
                     <FileIcon className="h-4 w-4 text-brand-700 dark:text-brand-500" />
                     <span className="text-[8px] font-black text-muted-foreground truncate uppercase flex-1">{attachedFile.name}</span>
                     <button onClick={() => setAttachedFile(null)} className="text-muted-foreground dark:text-white/20 hover:text-red-500">
                        <X className="h-3 w-3" />
                     </button>
                  </div>
               )}
               <div className="relative group">
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={(e) => setAttachedFile(e.target.files?.[0] || null)}
                    className="hidden"
                    accept="image/*,.pdf"
                  />
                  <div className="absolute left-2 top-1/2 -translate-y-1/2 z-10">
                     <Button
                       type="button"
                       onClick={() => fileInputRef.current?.click()}
                       variant="ghost"
                       size="icon"
                       className="h-10 w-10 text-muted-foreground dark:text-white/10 hover:text-brand-500"
                     >
                        <Paperclip className="h-4 w-4" />
                     </Button>
                  </div>
                  <Textarea
                    placeholder="TYPE YOUR ANSWER HERE..."
                    className="w-full bg-background/40 border border-border focus:border-brand-500/50 rounded-xl min-h-[80px] py-4 pl-12 pr-4 text-xs font-bold placeholder:text-muted-foreground/20 resize-none transition-all no-scrollbar"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                  />
                  <Button
                    onClick={handleReplySubmit}
                    disabled={isReplying || isUploading || !replyText.trim()}
                    className="absolute bottom-2.5 right-2.5 h-9 px-5 rounded-lg bg-brand-500 hover:bg-brand-600 text-black text-[9px] font-black uppercase tracking-[0.2em] shadow-xl shadow-brand-500/20 gap-3"
                  >
                   {isReplying || isUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                   Deploy Response
                 </Button>
               </div>
            </div>
         )}
      </div>
    </div>
  );
};
