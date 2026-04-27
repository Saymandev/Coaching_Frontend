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
  ShieldCheck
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
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionUrl, setSubmissionUrl] = useState('');
  const [studentComment, setStudentComment] = useState('');

  const handleOpenSubmission = (assignment: Assignment) => {
    setSelectedAssignment(assignment);
    setSubmissionUrl('');
    setStudentComment('');
  };

  const handleSubmit = async () => {
    if (!selectedAssignment || !submissionUrl) return;

    setIsSubmitting(true);
    try {
      await submitAssignment.mutateAsync({
        assignment: selectedAssignment._id,
        submissionUrl,
        studentComment,
      });
      setSelectedAssignment(null);
    } catch (error) {
      // Error handled by mutation
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-8 p-4">
        <div className="h-20 w-1/3 bg-white/5 rounded-2xl animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
           {[1,2,3].map(i => <Skeleton key={i} className="h-64 rounded-3xl bg-white/5" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <header className="flex flex-col gap-2">
         <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
               <ClipboardList className="h-5 w-5 text-emerald-500" />
            </div>
            <h1 className="text-3xl font-black uppercase italic tracking-tighter">Academic <span className="text-emerald-500 text-4xl">Artifacts</span></h1>
         </div>
         <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.25em] ml-13 opacity-60">Evaluation & Assessment Matrix</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {assignments?.map((assignment: Assignment) => (
          <div 
            key={assignment._id}
            className="group relative bg-black/20 backdrop-blur-3xl border border-white/5 rounded-[2.5rem] p-8 hover:border-emerald-500/30 transition-all cursor-pointer overflow-hidden"
          >
            {/* Visual HUD Decoration */}
            <div className="absolute top-0 right-0 p-6 opacity-[0.03]">
               <Activity className="h-24 w-24 text-emerald-500" />
            </div>

            <div className="relative z-10 flex flex-col h-full">
               <div className="flex items-center justify-between mb-6">
                  <Badge className="bg-white/5 border-white/10 text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-lg">
                    {assignment.batch?.name || 'Global Batch'}
                  </Badge>
                  <div className="flex items-center gap-2">
                     <Clock className="h-3 w-3 text-muted-foreground" />
                     <span className="text-[10px] font-bold text-muted-foreground uppercase italic tracking-widest">
                        {new Date(assignment.dueDate).toLocaleDateString()}
                     </span>
                  </div>
               </div>

               <h3 className="text-xl font-black uppercase italic tracking-tighter mb-4 group-hover:text-emerald-400 transition-colors">
                  {assignment.title}
               </h3>
               
               <p className="text-[10px] font-bold text-muted-foreground leading-relaxed uppercase tracking-widest opacity-40 line-clamp-2 mb-8 italic">
                  {assignment.description}
               </p>

                <div className="mt-auto space-y-6">
                  <div className="space-y-2">
                     <div className="flex justify-between text-[9px] font-black uppercase tracking-widest">
                        <span>{assignment.submission?.status === 'graded' ? 'Evaluation Verified' : 'Evaluation Integrity'}</span>
                        <span className="text-emerald-500">
                           {assignment.submission?.status === 'graded' 
                              ? `${assignment.submission.marksObtained} / ${assignment.maxMarks} XP Earned` 
                              : `${assignment.maxMarks} XP Potential`}
                        </span>
                     </div>
                     <Progress 
                        value={assignment.submission?.status === 'graded' 
                           ? (assignment.submission.marksObtained / assignment.maxMarks) * 100 
                           : (assignment.submission ? 100 : 0)} 
                        className="h-1 bg-white/5" 
                     />
                  </div>

                  <div className="flex items-center justify-between gap-4">
                     <div className="flex items-center gap-2">
                        {assignment.submission ? (
                           <>
                              <ShieldCheck className={cn(
                                 "h-4 w-4",
                                 assignment.submission.status === 'graded' ? "text-emerald-500" : "text-amber-500"
                              )} />
                              <span className={cn(
                                 "text-[10px] font-black uppercase tracking-widest",
                                 assignment.submission.status === 'graded' ? "text-emerald-500" : "text-amber-500"
                              )}>
                                 {assignment.submission.status}
                              </span>
                           </>
                        ) : (
                           <>
                              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                              <span className="text-[10px] font-black uppercase tracking-widest text-emerald-500">Active Duty</span>
                           </>
                        )}
                     </div>
                     <Button 
                        variant="ghost" 
                        onClick={() => !assignment.submission && handleOpenSubmission(assignment)}
                        className={cn(
                           "h-10 px-4 rounded-xl transition-all border border-white/5 text-[9px] font-black uppercase tracking-widest",
                           assignment.submission 
                              ? "bg-white/5 text-white/40 cursor-default" 
                              : "bg-white/5 hover:bg-emerald-500 hover:text-black"
                        )}
                     >
                        {assignment.submission?.status === 'graded' 
                           ? 'Tactical Archived' 
                           : assignment.submission 
                              ? 'Artifact Deployed' 
                              : 'Initialize Submission'} 
                        {!assignment.submission && <ChevronRight className="ml-2 h-3 w-3" />}
                     </Button>
                  </div>
                </div>
            </div>
          </div>
        ))}

        {/* Empty State / Add Placeholder */}
        {(!assignments || assignments.length === 0) && (
          <div className="col-span-full py-32 flex flex-col items-center justify-center text-center space-y-6 border-2 border-dashed border-white/5 rounded-[3rem]">
             <div className="h-20 w-20 rounded-[2rem] bg-white/5 flex items-center justify-center">
                <Zap className="h-10 w-10 text-white/10" />
             </div>
             <div className="space-y-2">
                <h3 className="text-2xl font-black uppercase italic tracking-tighter opacity-20">Matrix <span className="text-white/5">Clear</span></h3>
                <p className="text-[10px] font-black text-muted-foreground/20 uppercase tracking-widest italic">No pending evaluations detected in the local neural hub.</p>
             </div>
          </div>
        )}
      </div>

      {/* Submission Modal */}
      <Dialog open={!!selectedAssignment} onOpenChange={(open) => !open && setSelectedAssignment(null)}>
        <DialogContent className="bg-[#0a0a0a] border-white/10 text-white rounded-[2rem] max-w-md">
          <DialogHeader className="space-y-3">
             <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                   <Zap className="h-5 w-5 text-emerald-500" />
                </div>
                <DialogTitle className="text-xl font-black uppercase italic tracking-tighter">Submit <span className="text-emerald-500">Artifact</span></DialogTitle>
             </div>
             <DialogDescription className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest leading-relaxed">
               Deploy your academic findings for institutional verification and evaluation.
             </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
             <div className="space-y-2">
                <Label className="text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground/60 ml-1">Artifact Link (GitHub / Drive / URL)</Label>
                <Input 
                   value={submissionUrl}
                   onChange={(e) => setSubmissionUrl(e.target.value)}
                   placeholder="https://..." 
                   className="bg-white/5 border-white/10 rounded-xl text-[10px] h-11 focus:border-emerald-500/50 transition-all font-mono"
                />
             </div>
             <div className="space-y-2">
                <Label className="text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground/60 ml-1">Tactical Notes (Optional)</Label>
                <Textarea 
                   value={studentComment}
                   onChange={(e) => setStudentComment(e.target.value)}
                   placeholder="Add context to your deployment..." 
                   className="bg-white/5 border-white/10 rounded-xl text-[10px] min-h-[100px] focus:border-emerald-500/50 transition-all "
                />
             </div>
          </div>

          <DialogFooter>
             <Button 
                onClick={handleSubmit}
                disabled={!submissionUrl || isSubmitting}
                className="w-full h-12 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-black uppercase tracking-[0.2em] text-[10px] shadow-xl shadow-emerald-500/10"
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
