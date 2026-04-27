'use client';

import { useState } from 'react';
import { useAssignmentSubmissions } from '@/hooks/api/use-assignment-submissions';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { 
  ClipboardList, 
  ExternalLink, 
  CheckCircle2, 
  Clock, 
  AlertCircle,
  GraduationCap,
  Save,
  Loader2
} from "lucide-react";

interface SubmissionsManagerProps {
  assignment: any;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SubmissionsManager({
  assignment,
  open,
  onOpenChange
}: SubmissionsManagerProps) {
  const { submissions, isLoading, gradeSubmission } = useAssignmentSubmissions(assignment?._id);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [marks, setMarks] = useState<number>(0);
  const [feedback, setFeedback] = useState('');

  const handleGrade = (submission: any) => {
    gradeSubmission.mutate({
      submissionId: submission._id,
      data: {
        marksObtained: Number(marks),
        teacherFeedback: feedback
      }
    }, {
      onSuccess: () => setEditingId(null)
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl bg-[#050505] border-white/5 p-0 overflow-hidden rounded-[2.5rem]">
        <div className="h-[700px] flex flex-col">
          {/* Header Section */}
          <div className="p-8 border-b border-white/5 bg-white/[0.02]">
            <DialogHeader className="space-y-4">
              <Badge variant="outline" className="border-emerald-500/20 text-emerald-500 bg-emerald-500/5 px-3 py-1 uppercase text-[8px] font-black tracking-widest w-fit">Evaluation Terminal</Badge>
              <DialogTitle className="text-3xl font-black uppercase italic tracking-tighter text-white">
                {assignment?.title}
              </DialogTitle>
              <DialogDescription className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                Mission Ledger: {submissions.length} Artifacts Deployed
              </DialogDescription>
            </DialogHeader>
          </div>

          {/* Submissions List */}
          <div className="flex-1 overflow-y-auto p-8 space-y-6 custom-scrollbar-emerald">
            {isLoading ? (
              <div className="h-full flex items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-emerald-500" />
              </div>
            ) : (
              submissions.map((sub: any) => (
                <div key={sub._id} className="p-6 rounded-[2rem] bg-white/[0.03] border border-white/10 hover:border-emerald-500/30 transition-all space-y-4 group">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500 font-black text-xs uppercase border border-emerald-500/20 shadow-[0_0_15px_-3px_rgba(16,185,129,0.3)]">
                        {sub.student?.user?.fullName?.[0] || 'S'}
                      </div>
                      <div>
                        <p className="text-sm font-black uppercase tracking-wider text-white/90">{sub.student?.user?.fullName}</p>
                        <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">{sub.student?.user?.email}</p>
                      </div>
                    </div>
                    <Badge className={cn(
                        "text-[8px] font-black uppercase tracking-widest px-2 py-0.5",
                        sub.status === 'GRADED' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 
                        sub.status === 'LATE' ? 'bg-red-500/10 text-red-400 border-red-500/20' : 
                        'bg-amber-500/10 text-amber-500 border-amber-500/20'
                    )}>
                        {sub.status}
                    </Badge>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center gap-3 p-3 rounded-xl bg-black/40 border border-white/5">
                        <ExternalLink className="h-3 w-3 text-emerald-500" />
                        <a href={sub.submissionUrl} target="_blank" rel="noopener noreferrer" className="text-[10px] font-bold text-emerald-400 hover:underline break-all uppercase tracking-widest truncate">
                            Open Student Artifact
                        </a>
                    </div>
                    {sub.studentComment && (
                        <p className="text-[10px] text-muted-foreground/70 italic px-1">"{sub.studentComment}"</p>
                    )}
                  </div>

                  {editingId === sub._id ? (
                    <div className="pt-4 border-t border-white/5 space-y-4 animate-in slide-in-from-top-2 duration-300">
                        <div className="flex items-center gap-4">
                            <div className="w-24 space-y-1">
                                <label className="text-[8px] font-black uppercase text-emerald-500/80 ml-1">Marks</label>
                                <Input 
                                    type="number"
                                    value={marks}
                                    onChange={(e) => setMarks(Number(e.target.value))}
                                    className="h-10 bg-white/5 border-white/10 text-xs font-black"
                                />
                            </div>
                            <div className="flex-1 space-y-1">
                                <label className="text-[8px] font-black uppercase text-white/40 ml-1">Feedback</label>
                                <Input 
                                    value={feedback}
                                    onChange={(e) => setFeedback(e.target.value)}
                                    placeholder="Enter tactical feedback..."
                                    className="h-10 bg-white/5 border-white/10 text-xs font-bold"
                                />
                            </div>
                        </div>
                        <div className="flex gap-2">
                             <Button 
                                onClick={() => handleGrade(sub)} 
                                disabled={gradeSubmission.isPending}
                                className="flex-1 h-10 bg-emerald-500 hover:bg-emerald-600 text-black font-black uppercase text-[9px] tracking-[0.2em]"
                             >
                                {gradeSubmission.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Save className="h-3 w-3 mr-2" /> Synchronize Grade</>}
                             </Button>
                             <Button 
                                variant="outline" 
                                onClick={() => setEditingId(null)}
                                className="h-10 border-white/10 bg-white/5 hover:bg-white/10 text-[9px] font-black uppercase tracking-[0.2em]"
                             >
                                Cancel
                             </Button>
                        </div>
                    </div>
                  ) : (
                    <div className="pt-4 border-t border-white/5 flex justify-between items-center">
                        <div className="flex gap-4">
                            <div className="text-center">
                                <p className="text-[8px] font-black text-white/30 uppercase tracking-widest">Achieved</p>
                                <p className="text-xs font-black text-emerald-500">{sub.marksObtained || 0}XP</p>
                            </div>
                            <div className="border-r border-white/5 mx-2" />
                            <div className="text-center">
                                <p className="text-[8px] font-black text-white/30 uppercase tracking-widest">Hash ID</p>
                                <p className="text-[10px] font-mono text-white/40">{sub.verificationHash || 'PENDING'}</p>
                            </div>
                        </div>
                        <Button 
                            onClick={() => {
                                setEditingId(sub._id);
                                setMarks(sub.marksObtained || 0);
                                setFeedback(sub.teacherFeedback || '');
                            }}
                            className="h-8 px-4 rounded-full bg-white/5 hover:bg-emerald-500 hover:text-black text-[8px] font-black uppercase tracking-[0.2em] transition-all"
                        >
                            <GraduationCap className="h-3 w-3 mr-2" /> Evaluate
                        </Button>
                    </div>
                  )}
                </div>
              ))
            )}

            {!isLoading && submissions.length === 0 && (
              <div className="h-64 flex flex-col items-center justify-center text-center space-y-4">
                 <ClipboardList className="h-12 w-12 text-white/5" />
                 <p className="text-xs font-black uppercase tracking-[0.3em] text-white/20">No artifacts deployed for this cohort.</p>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function cn(...classes: any[]) {
    return classes.filter(Boolean).join(' ');
}
