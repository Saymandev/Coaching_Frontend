'use client';

import { useAssignments } from '@/hooks/api/use-assignments';
import { Assignment } from '@/types/assignment';
import {
  ClipboardList,
  Calendar,
  CheckCircle2,
  Clock,
  ChevronRight,
  Zap,
  Activity,
  ShieldCheck,
  ExternalLink,
  Award,
  FileText,
  MessageSquare
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';
import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Loader2 } from 'lucide-react';

export default function AssignmentsPage() {
  const { assignments, isLoading, submitAssignment } = useAssignments();
  const [detailAssignment, setDetailAssignment] = useState<Assignment | null>(null);
  const [submitTarget, setSubmitTarget] = useState<Assignment | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionUrl, setSubmissionUrl] = useState('');
  const [studentComment, setStudentComment] = useState('');

  const handleOpenDetails = (assignment: Assignment) => {
    setDetailAssignment(assignment);
  };

  const handleOpenSubmission = (assignment: Assignment) => {
    setDetailAssignment(null);
    setSubmitTarget(assignment);
    setSubmissionUrl('');
    setStudentComment('');
  };

  const handleSubmit = async () => {
    if (!submitTarget || !submissionUrl) return;

    setIsSubmitting(true);
    try {
      await submitAssignment.mutateAsync({
        assignment: submitTarget._id,
        submissionUrl,
        studentComment,
      });
      setSubmitTarget(null);
    } catch (error) {
      // Error handled by mutation
    } finally {
      setIsSubmitting(false);
    }
  };

  const isOverdue = (dueDate: string) => new Date(dueDate) < new Date();

  if (isLoading) {
    return (
      <div className="space-y-6 sm:space-y-8 p-1 sm:p-4">
        <div className="h-20 w-1/3 bg-muted/50 rounded-2xl animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
           {[1,2,3].map(i => <Skeleton key={i} className="h-64 rounded-3xl bg-muted/50" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-700">
      <header className="flex flex-col gap-2">
         <div className="flex min-w-0 items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center">
               <ClipboardList className="h-5 w-5 text-brand-700 dark:text-brand-500" />
            </div>
            <h1 className="min-w-0 text-2xl sm:text-3xl font-black uppercase italic tracking-tighter">Academic <span className="text-brand-700 dark:text-brand-500 text-3xl sm:text-4xl">Artifacts</span></h1>
         </div>
         <p className="ml-13 truncate text-[8px] sm:text-[10px] font-bold text-muted-foreground uppercase tracking-[0.12em] sm:tracking-[0.25em] opacity-60">Evaluation & Assessment Matrix</p>
      </header>

      <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
        {assignments?.map((assignment: Assignment) => (
          <div
            key={assignment._id}
            className="group relative cursor-pointer overflow-hidden rounded-[1.75rem] border border-border dark:border-border/50 bg-background/20 p-5 backdrop-blur-3xl transition-all hover:border-brand-500/30 sm:rounded-[2.5rem] sm:p-8"
            onClick={() => handleOpenDetails(assignment)}
          >
            {/* Visual HUD Decoration */}
            <div className="absolute top-0 right-0 p-6 opacity-[0.03]">
               <Activity className="h-24 w-24 text-brand-700 dark:text-brand-500" />
            </div>

            {/* Overdue indicator */}
            {!assignment.submission && isOverdue(assignment.dueDate) && (
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-red-500 via-red-400 to-transparent rounded-t-[2.5rem]" />
            )}

            <div className="relative z-10 flex flex-col h-full">
               <div className="flex items-center justify-between gap-2 mb-5 sm:mb-6">
                  <Badge className="max-w-[55%] truncate bg-muted/50 border-border text-[8px] sm:text-[9px] font-black uppercase tracking-widest px-2 sm:px-3 py-1 rounded-lg">
                    {assignment.batch?.name || 'Global Batch'}
                  </Badge>
                  <div className="flex items-center gap-2">
                     <Clock className={cn(
                       "h-3 w-3",
                       !assignment.submission && isOverdue(assignment.dueDate) ? "text-red-700 dark:text-red-400" : "text-muted-foreground"
                     )} />
                     <span className={cn(
                       "text-[8px] sm:text-[10px] font-bold uppercase italic tracking-widest",
                       !assignment.submission && isOverdue(assignment.dueDate) ? "text-red-700 dark:text-red-400" : "text-muted-foreground"
                     )}>
                        {new Date(assignment.dueDate).toLocaleDateString()}
                     </span>
                  </div>
               </div>

               <h3 className="line-clamp-2 text-lg sm:text-xl font-black uppercase italic tracking-tighter mb-3 sm:mb-4 group-hover:text-brand-400 transition-colors">
                  {assignment.title}
               </h3>

               <p className="text-[9px] sm:text-[10px] font-bold text-muted-foreground leading-relaxed uppercase tracking-[0.08em] sm:tracking-widest opacity-40 line-clamp-2 mb-6 sm:mb-8 italic">
                  {assignment.description}
               </p>

                <div className="mt-auto space-y-4 sm:space-y-6">
                  <div className="space-y-2">
                     <div className="flex justify-between text-[9px] font-black uppercase tracking-widest">
                        <span>{assignment.submission?.status === 'graded' ? 'Evaluation Verified' : 'Evaluation Integrity'}</span>
                        <span className="text-brand-700 dark:text-brand-500">
                           {assignment.submission?.status === 'graded'
                              ? `${assignment.submission.marksObtained} / ${assignment.maxMarks} XP Earned`
                              : `${assignment.maxMarks} XP Potential`}
                        </span>
                     </div>
                     <Progress
                        value={assignment.submission?.status === 'graded'
                           ? (assignment.submission.marksObtained / assignment.maxMarks) * 100
                           : (assignment.submission ? 100 : 0)}
                        className="h-1 bg-muted/50"
                     />
                  </div>

                  <div className="flex items-center justify-between gap-2 sm:gap-4">
                     <div className="flex items-center gap-2">
                        {assignment.submission ? (
                           <>
                              <ShieldCheck className={cn(
                                 "h-4 w-4",
                                 assignment.submission.status === 'graded' ? "text-brand-700 dark:text-brand-500" : "text-amber-700 dark:text-amber-500"
                              )} />
                              <span className={cn(
                                 "text-[8px] sm:text-[10px] font-black uppercase tracking-widest",
                                 assignment.submission.status === 'graded' ? "text-brand-700 dark:text-brand-500" : "text-amber-700 dark:text-amber-500"
                              )}>
                                 {assignment.submission.status}
                              </span>
                           </>
                        ) : (
                           <>
                              <CheckCircle2 className="h-4 w-4 text-brand-700 dark:text-brand-500" />
                              <span className="text-[8px] sm:text-[10px] font-black uppercase tracking-widest text-brand-700 dark:text-brand-500">Active Duty</span>
                           </>
                        )}
                     </div>
                     <div className="flex shrink-0 items-center gap-1 text-[8px] sm:text-[9px] font-black text-muted-foreground dark:text-muted-foreground/40 uppercase tracking-widest group-hover:text-brand-500 transition-colors">
                       <span className="hidden sm:inline">View Details</span><ChevronRight className="h-3 w-3" />
                     </div>
                  </div>
                </div>
            </div>
          </div>
        ))}

        {/* Empty State */}
        {(!assignments || assignments.length === 0) && (
          <div className="col-span-full py-16 sm:py-32 flex flex-col items-center justify-center text-center space-y-6 border-2 border-dashed border-border dark:border-border/50 rounded-[2rem] sm:rounded-[3rem] px-5">
             <div className="h-20 w-20 rounded-[2rem] bg-muted/50 flex items-center justify-center">
                <Zap className="h-10 w-10 text-muted-foreground dark:text-white/10" />
             </div>
             <div className="space-y-2">
                <h3 className="text-2xl font-black uppercase italic tracking-tighter opacity-20">Matrix <span className="text-muted-foreground dark:text-white/5">Clear</span></h3>
                <p className="text-[10px] font-black text-muted-foreground dark:text-muted-foreground/20 uppercase tracking-widest italic">No pending evaluations detected in the local neural hub.</p>
             </div>
          </div>
        )}
      </div>

      {/* ═══════════════════════════════════════════════════════════════ */}
      {/* Assignment Details Modal */}
      {/* ═══════════════════════════════════════════════════════════════ */}
      <Dialog open={!!detailAssignment} onOpenChange={(open) => !open && setDetailAssignment(null)}>
        <DialogContent className="bg-card border-border text-foreground rounded-[1.5rem] sm:rounded-[2rem] max-w-lg p-0 overflow-hidden">
          {detailAssignment && (
            <>
              {/* Header Band */}
              <div className="relative px-5 sm:px-8 pt-7 sm:pt-8 pb-5 sm:pb-6 border-b border-border dark:border-border/50">
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-brand-500 via-brand-400 to-transparent" />
                <DialogHeader className="space-y-3">
                  <div className="flex items-center gap-2 text-brand-700 dark:text-brand-500">
                    <FileText className="h-4 w-4" />
                    <span className="text-[9px] font-black uppercase tracking-[0.3em]">Assignment Dossier</span>
                  </div>
                  <DialogTitle className="text-2xl font-black uppercase italic tracking-tighter leading-tight">
                    {detailAssignment.title}
                  </DialogTitle>
                  <DialogDescription className="sr-only">Assignment details and submission options</DialogDescription>
                </DialogHeader>
              </div>

              {/* Body */}
              <div className="px-5 sm:px-8 py-5 sm:py-6 space-y-6 max-h-[60vh] overflow-y-auto">
                {/* Meta Grid */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-muted/40 dark:bg-white/[0.03] border border-border dark:border-border/50 rounded-2xl p-4 space-y-1">
                    <span className="text-[8px] font-black uppercase tracking-[0.3em] text-muted-foreground dark:text-muted-foreground/50">Due Date</span>
                    <p className={cn(
                      "text-sm font-black uppercase tracking-tight flex items-center gap-2",
                      !detailAssignment.submission && isOverdue(detailAssignment.dueDate) ? "text-red-700 dark:text-red-400" : "text-foreground"
                    )}>
                      <Calendar className="h-3.5 w-3.5" />
                      {new Date(detailAssignment.dueDate).toLocaleDateString('en-US', {
                        weekday: 'short', month: 'short', day: 'numeric', year: 'numeric'
                      })}
                    </p>
                    {!detailAssignment.submission && isOverdue(detailAssignment.dueDate) && (
                      <span className="text-[8px] font-black uppercase tracking-widest text-red-700 dark:text-red-400/70">Deadline Passed</span>
                    )}
                  </div>
                  <div className="bg-muted/40 dark:bg-white/[0.03] border border-border dark:border-border/50 rounded-2xl p-4 space-y-1">
                    <span className="text-[8px] font-black uppercase tracking-[0.3em] text-muted-foreground dark:text-muted-foreground/50">Max Marks</span>
                    <p className="text-sm font-black text-brand-700 dark:text-brand-500 flex items-center gap-2">
                      <Award className="h-3.5 w-3.5" />
                      {detailAssignment.maxMarks} XP
                    </p>
                  </div>
                  <div className="bg-muted/40 dark:bg-white/[0.03] border border-border dark:border-border/50 rounded-2xl p-4 space-y-1">
                    <span className="text-[8px] font-black uppercase tracking-[0.3em] text-muted-foreground dark:text-muted-foreground/50">Batch</span>
                    <p className="text-sm font-black uppercase tracking-tight">
                      {detailAssignment.batch?.name || 'Global'}
                    </p>
                  </div>
                  <div className="bg-muted/40 dark:bg-white/[0.03] border border-border dark:border-border/50 rounded-2xl p-4 space-y-1">
                    <span className="text-[8px] font-black uppercase tracking-[0.3em] text-muted-foreground dark:text-muted-foreground/50">Curriculum</span>
                    <p className="text-sm font-black uppercase tracking-tight truncate">
                      {(detailAssignment.course as any)?.title || 'N/A'}
                    </p>
                  </div>
                </div>

                {/* Description */}
                <div className="space-y-2">
                  <span className="text-[9px] font-black uppercase tracking-[0.3em] text-brand-700 dark:text-brand-500">Mission Brief</span>
                  <div className="bg-muted/50 border border-border dark:border-border/50 rounded-2xl p-5">
                    <p className="text-xs text-muted-foreground leading-relaxed whitespace-pre-wrap">
                      {detailAssignment.description || 'No additional instructions provided.'}
                    </p>
                  </div>
                </div>

                {/* Submission Status */}
                {detailAssignment.submission && (
                  <div className="space-y-3">
                    <span className="text-[9px] font-black uppercase tracking-[0.3em] text-brand-700 dark:text-brand-500">Submission Intel</span>
                    <div className={cn(
                      "border rounded-2xl p-5 space-y-4",
                      detailAssignment.submission.status === 'graded'
                        ? "bg-brand-500/[0.03] border-brand-500/20"
                        : "bg-amber-500/[0.03] border-amber-500/20"
                    )}>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <ShieldCheck className={cn(
                            "h-4 w-4",
                            detailAssignment.submission.status === 'graded' ? "text-brand-700 dark:text-brand-500" : "text-amber-700 dark:text-amber-500"
                          )} />
                          <span className={cn(
                            "text-[10px] font-black uppercase tracking-widest",
                            detailAssignment.submission.status === 'graded' ? "text-brand-700 dark:text-brand-500" : "text-amber-700 dark:text-amber-500"
                          )}>
                            {detailAssignment.submission.status}
                          </span>
                        </div>
                        {detailAssignment.submission.submittedAt && (
                          <span className="text-[9px] text-muted-foreground font-bold uppercase tracking-widest">
                            {new Date(detailAssignment.submission.submittedAt).toLocaleDateString()}
                          </span>
                        )}
                      </div>

                      {detailAssignment.submission.status === 'graded' && (
                        <>
                          <div className="space-y-2">
                            <div className="flex justify-between text-[9px] font-black uppercase tracking-widest">
                              <span>Score</span>
                              <span className="text-brand-700 dark:text-brand-500">
                                {detailAssignment.submission.marksObtained} / {detailAssignment.maxMarks} XP
                              </span>
                            </div>
                            <Progress
                              value={(detailAssignment.submission.marksObtained / detailAssignment.maxMarks) * 100}
                              className="h-1.5 bg-muted/50"
                            />
                          </div>

                          {detailAssignment.submission.teacherFeedback && (
                            <div className="space-y-2 pt-2 border-t border-border dark:border-border/50">
                              <div className="flex items-center gap-2 text-[9px] font-black uppercase tracking-widest text-muted-foreground dark:text-muted-foreground/60">
                                <MessageSquare className="h-3 w-3" />
                                Instructor Feedback
                              </div>
                              <p className="text-xs text-muted-foreground leading-relaxed italic">
                                "{detailAssignment.submission.teacherFeedback}"
                              </p>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Footer Action */}
              <div className="px-5 sm:px-8 py-5 sm:py-6 border-t border-border dark:border-border/50">
                {!detailAssignment.submission ? (
                  <Button
                    onClick={() => handleOpenSubmission(detailAssignment)}
                    className="w-full h-12 rounded-xl bg-brand-500 hover:bg-brand-400 text-black font-black uppercase tracking-[0.2em] text-[10px] shadow-xl shadow-brand-500/10 gap-2"
                  >
                    <Zap className="h-4 w-4" /> Initialize Submission
                  </Button>
                ) : detailAssignment.submission.status !== 'graded' ? (
                  <div className="text-center">
                    <p className="text-[10px] font-black uppercase tracking-widest text-amber-700 dark:text-amber-500/60">
                      Artifact deployed — Awaiting evaluation
                    </p>
                  </div>
                ) : (
                  <div className="text-center">
                    <p className="text-[10px] font-black uppercase tracking-widest text-brand-700 dark:text-brand-500/60">
                      Evaluation complete — Mission archived
                    </p>
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* ═══════════════════════════════════════════════════════════════ */}
      {/* Submission Modal */}
      {/* ═══════════════════════════════════════════════════════════════ */}
      <Dialog open={!!submitTarget} onOpenChange={(open) => !open && setSubmitTarget(null)}>
        <DialogContent className="bg-card border-border text-foreground rounded-[2rem] max-w-md">
          <DialogHeader className="space-y-3">
             <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-brand-500/10 border border-brand-500/20">
                   <Zap className="h-5 w-5 text-brand-700 dark:text-brand-500" />
                </div>
                <DialogTitle className="text-xl font-black uppercase italic tracking-tighter">Submit <span className="text-brand-700 dark:text-brand-500">Artifact</span></DialogTitle>
             </div>
             <DialogDescription className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest leading-relaxed">
               Deploy your academic findings for institutional verification and evaluation.
             </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
             <div className="space-y-2">
                <Label className="text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground dark:text-muted-foreground/60 ml-1">Artifact Link (GitHub / Drive / URL)</Label>
                <Input
                   value={submissionUrl}
                   onChange={(e) => setSubmissionUrl(e.target.value)}
                   placeholder="https://..."
                   className="bg-muted/50 border-border rounded-xl text-[10px] h-11 focus:border-brand-500/50 transition-all font-mono"
                />
             </div>
             <div className="space-y-2">
                <Label className="text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground dark:text-muted-foreground/60 ml-1">Tactical Notes (Optional)</Label>
                <Textarea
                   value={studentComment}
                   onChange={(e) => setStudentComment(e.target.value)}
                   placeholder="Add context to your deployment..."
                   className="bg-muted/50 border-border rounded-xl text-[10px] min-h-[100px] focus:border-brand-500/50 transition-all "
                />
             </div>
          </div>

          <DialogFooter>
             <Button
                onClick={handleSubmit}
                disabled={!submissionUrl || isSubmitting}
                className="w-full h-12 rounded-xl bg-brand-500 hover:bg-brand-400 text-black font-black uppercase tracking-[0.2em] text-[10px] shadow-xl shadow-brand-500/10"
             >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Synchronizing...
                  </>
                ) : (
                  'Deploy Artifact'
                )}
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

