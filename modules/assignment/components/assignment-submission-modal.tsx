'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  ClipboardList,
  Send,
  Loader2,
  Globe,
  AlertCircle
} from "lucide-react";

interface AssignmentSubmissionModalProps {
  assignment: any;
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: any) => void;
  isSubmitting: boolean;
}

export function AssignmentSubmissionModal({
  assignment,
  isOpen,
  onClose,
  onSubmit,
  isSubmitting
}: AssignmentSubmissionModalProps) {
  const [submissionUrl, setSubmissionUrl] = useState('');
  const [comment, setComment] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!submissionUrl.trim()) return;

    onSubmit({
      assignment: assignment._id,
      submissionUrl,
      studentComment: comment
    });
  };

  if (!assignment) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl bg-background border-border dark:border-border/50 p-0 overflow-hidden rounded-[2.5rem]">
        <DialogHeader className="sr-only">
          <DialogTitle>{assignment.title}</DialogTitle>
          <DialogDescription>Submit your tactical artifacts for {assignment.title}</DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-1 md:grid-cols-5 md:h-[600px]">
          {/* Left Side: Mission Briefing */}
          <div className="col-span-2 bg-muted/50 border-r border-border dark:border-border/50 p-8 flex flex-col gap-6">
            <div className="space-y-4">
              <Badge variant="outline" className="border-brand-500/20 text-brand-700 dark:text-brand-500 bg-brand-500/5 px-3 py-1 uppercase text-[8px] font-black tracking-widest leading-none">Mission Parameters</Badge>
              <h2 className="text-2xl font-black uppercase italic tracking-tighter text-foreground leading-tight">{assignment.title}</h2>
              <div className="h-1 w-12 bg-brand-500 rounded-full" />
            </div>

            <div className="flex-1 space-y-6 overflow-y-auto pr-4 custom-scrollbar-emerald">
              <div className="space-y-2">
                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground dark:text-muted-foreground/50">Tactical Description</p>
                <p className="text-xs text-muted-foreground leading-relaxed leading-snug">{assignment.description || "Deploy the specific artifacts as requested in the protocol briefing."}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-muted/40 dark:bg-white/[0.03] border border-border dark:border-border/50">
                  <p className="text-[8px] font-black uppercase tracking-widest text-muted-foreground dark:text-white/30 mb-1">Max Marks</p>
                  <p className="text-xl font-black text-brand-700 dark:text-brand-500 italic">{assignment.maxMarks || 100}XP</p>
                </div>
                <div className="p-4 rounded-2xl bg-muted/40 dark:bg-white/[0.03] border border-border dark:border-border/50">
                  <p className="text-[8px] font-black uppercase tracking-widest text-muted-foreground dark:text-white/30 mb-1">Deadline</p>
                  <p className="text-[10px] font-black text-muted-foreground dark:text-white/70 uppercase">{new Date(assignment.dueDate).toLocaleDateString()}</p>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/10 flex gap-3">
              <AlertCircle className="h-4 w-4 text-amber-700 dark:text-amber-500 shrink-0 mt-0.5" />
              <p className="text-[9px] font-bold text-amber-700 dark:text-amber-500/80 uppercase leading-snug tracking-wider italic">Warning: Ensure all artifacts are publically accessible via the provided uplink.</p>
            </div>
          </div>

          {/* Right Side: Uplink Interface */}
          <div className="col-span-3 p-10 flex flex-col justify-center gap-8 relative overflow-hidden">
            {/* Background Glow */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-brand-500/5 rounded-full blur-[100px]" />

            <form onSubmit={handleSubmit} className="space-y-8 relative z-10">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-brand-700 dark:text-brand-500/80 ml-1">Artifact Uplink URL</label>
                <div className="relative group">
                  <Globe className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground dark:text-white/20 group-focus-within:text-brand-500 transition-colors" />
                  <Input
                    required
                    placeholder="ENTER GITHUB, DRIVE, OR DEPLOYMENT LINK..."
                    value={submissionUrl}
                    onChange={(e) => setSubmissionUrl(e.target.value)}
                    className="h-14 pl-12 bg-muted/40 dark:bg-white/[0.03] border-border rounded-xl text-xs font-bold focus:border-brand-500/40 transition-all placeholder:text-muted-foreground dark:placeholder:text-white/10"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground dark:text-muted-foreground/50 ml-1">Additional Commentary</label>
                <Textarea
                  placeholder="PROVIDE NOTES ON ARCHITECTURAL DECISIONS..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className="min-h-[120px] bg-muted/40 dark:bg-white/[0.03] border-border rounded-xl text-xs font-bold p-6 focus:border-brand-500/40 transition-all placeholder:text-muted-foreground dark:placeholder:text-white/10 resize-none"
                />
              </div>

              <Button
                type="submit"
                disabled={isSubmitting || !submissionUrl.trim()}
                className="w-full h-14 bg-brand-500 hover:bg-brand-600 text-black font-black uppercase tracking-[0.3em] rounded-xl text-[11px] shadow-[0_0_30px_-5px_rgba(16,185,129,0.3)] group"
              >
                {isSubmitting ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <span className="flex items-center gap-3">
                    Execute Artifact Uplink <Send className="h-4 w-4 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                  </span>
                )}
              </Button>

              <p className="text-[8px] text-center font-bold text-muted-foreground dark:text-white/10 uppercase tracking-[0.5em]">System Status: Ready for Uplink</p>
            </form>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
