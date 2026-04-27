'use client';

import { useState } from 'react';
import { useExams } from '@/hooks/api/use-exams';
import { useResults } from '@/hooks/api/use-results';
import { ResultTable } from '@/modules/result/components/result-table';
import { Exam } from '@/types/exam';
import { Result } from '@/types/result';
import { 
  Plus, 
  Search, 
  ChevronRight,
  ShieldCheck,
  Award,
  BarChart3,
  Calendar,
  Clock,
  User,
  Activity,
  ArrowLeft,
  Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription 
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

export default function ResultsPage() {
  const [selectedExamId, setSelectedExamId] = useState<string | null>(null);
  const [selectedResult, setSelectedResult] = useState<Result | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [editMarks, setEditMarks] = useState<Record<string, { marks: number; feedback: string }>>({});

  const { exams, isLoading: isExamsLoading } = useExams();
  const { results, isLoading: isResultsLoading, gradeResult } = useResults(selectedExamId || undefined);

  const handleViewDetails = (result: Result) => {
    setSelectedResult(result);
    // Initialize editing state from current answer data
    const initialMarks: Record<string, { marks: number; feedback: string }> = {};
    result.answers.forEach(ans => {
      initialMarks[ans.questionId] = {
        marks: ans.marksObtained,
        feedback: ans.teacherFeedback || ''
      };
    });
    setEditMarks(initialMarks);
    setIsDetailOpen(true);
  };

  const handleUpdateMark = (questionId: string, marks: number) => {
    setEditMarks(prev => ({
      ...prev,
      [questionId]: { ...prev[questionId], marks }
    }));
  };

  const handleUpdateFeedback = (questionId: string, feedback: string) => {
    setEditMarks(prev => ({
      ...prev,
      [questionId]: { ...prev[questionId], feedback }
    }));
  };

  const handleSubmitAssessment = async () => {
    if (!selectedResult) return;
    
    const data = {
      answers: Object.entries(editMarks).map(([questionId, { marks, feedback }]) => ({
        questionId,
        marks,
        feedback
      }))
    };

    try {
      await gradeResult.mutateAsync({ id: selectedResult._id, data });
      setIsDetailOpen(false);
    } catch (error) {
      // Toast handled by hook
    }
  };

  const selectedExam = exams.find(e => e._id === selectedExamId);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Sector Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b border-white/5 pb-8">
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-emerald-500">
             <ShieldCheck className="h-4 w-4" />
             <span className="text-[10px] font-black uppercase tracking-[0.3em]">Institutional Sector: Evaluations</span>
          </div>
          <h1 className="text-44xl md:text-6xl font-black tracking-tighter uppercase italic leading-none">
            Result <br/> <span className="text-emerald-500 not-italic">Matrix</span>
          </h1>
          <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground uppercase tracking-widest bg-white/5 py-1 px-3 rounded-full border border-white/5 w-fit">
            Evaluation Hub <ChevronRight className="h-3 w-3" /> Performance Analytics
          </div>
        </div>

        <div className="flex flex-col gap-2 min-w-[300px]">
           <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 ml-1">Target Assessment Layer</span>
           <Select onValueChange={setSelectedExamId} value={selectedExamId || ''}>
              <SelectTrigger className="h-14 rounded-2xl bg-white/5 border-white/10 focus:border-emerald-500/40 px-6">
                 <SelectValue placeholder={isExamsLoading ? "Scanning Roster..." : "Select Examination..."} />
              </SelectTrigger>
              <SelectContent className="bg-black border-white/10 max-h-80">
                 {exams.map((exam: any) => (
                   <SelectItem key={exam._id} value={exam._id} className="h-12 text-xs font-bold uppercase tracking-widest">
                      {exam.title}
                   </SelectItem>
                 ))}
              </SelectContent>
           </Select>
        </div>
      </div>

      {!selectedExamId ? (
        <div className="h-96 flex flex-col items-center justify-center border border-dashed border-white/5 rounded-[3rem] bg-white/[0.01] gap-6 text-center px-8">
           <div className="h-20 w-20 rounded-full bg-emerald-500/5 flex items-center justify-center border border-emerald-500/10">
              <BarChart3 className="h-8 w-8 text-emerald-500/40" />
           </div>
           <div className="space-y-2">
              <h3 className="text-xl font-black uppercase italic tracking-tight">Analytical Idle Mode</h3>
              <p className="max-w-md text-xs font-bold text-muted-foreground/60 leading-relaxed uppercase tracking-widest">
                Select a target examination from the sector controller to initialize performance telemetry and student score distributions.
              </p>
           </div>
        </div>
      ) : (
        <div className="space-y-8 animate-in slide-in-from-right-8 duration-500">
           {/* Analytical HUD Overview */}
           <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-8 rounded-[2.5rem] bg-emerald-500 text-black shadow-2xl shadow-emerald-500/20 flex flex-col justify-between h-48 group overflow-hidden relative">
                 <div className="absolute top-0 right-0 p-12 bg-white/10 rounded-full -m-12 group-hover:scale-110 transition-transform" />
                 <span className="text-[10px] font-bold uppercase tracking-[0.3em] opacity-60">Avg Collective Score</span>
                 <div className="flex items-end gap-2">
                    <span className="text-6xl font-black tracking-tighter italic leading-none">
                      {results.length > 0 ? (results.reduce((acc, r) => acc + r.totalMarksObtained, 0) / results.length).toFixed(1) : '0.0'}
                    </span>
                    <span className="text-xl font-black uppercase opacity-40 mb-1">Pts</span>
                 </div>
              </div>

              <div className="p-8 rounded-[2.5rem] bg-white/[0.03] border border-white/5 flex flex-col justify-between h-48">
                 <span className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground">Highest Peak</span>
                 <div className="flex items-end gap-2">
                    <span className="text-6xl font-black tracking-tighter italic leading-none text-emerald-500">
                      {results.length > 0 ? Math.max(...results.map(r => r.totalMarksObtained)) : '0'}
                    </span>
                    <span className="text-xl font-black uppercase text-muted-foreground/40 mb-1">Pts</span>
                 </div>
              </div>

              <div className="p-8 rounded-[2.5rem] bg-white/[0.03] border border-white/5 flex flex-col justify-between h-48">
                 <span className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground">Qualification Rate</span>
                 <div className="flex items-end gap-2">
                    <span className="text-6xl font-black tracking-tighter italic leading-none text-white">
                      {results.length > 0 ? ((results.filter(r => r.isPassed).length / results.length) * 100).toFixed(0) : '0'}%
                    </span>
                    <span className="text-xs font-black uppercase text-muted-foreground/40 mb-1 ml-2">Success Index</span>
                 </div>
              </div>
           </div>

           {/* Main Ledger */}
           <div className="space-y-4">
              <div className="flex items-center justify-between px-4">
                 <h3 className="text-xs font-black uppercase tracking-[0.3em] text-emerald-500">Participation Ledger</h3>
                 <span className="text-[10px] font-bold text-muted-foreground uppercase">{results.length} Identity Signals Detected</span>
              </div>
              <ResultTable 
                results={results} 
                isLoading={isResultsLoading} 
                onViewDetails={handleViewDetails} 
              />
           </div>
        </div>
      )}

      {/* Result Depth Modal */}
      <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
        <DialogContent className="max-w-4xl bg-black border-white/10 rounded-[2.5rem] p-8 overflow-hidden h-[85vh] flex flex-col">
          <div className="absolute top-0 right-0 p-24 -m-12 bg-emerald-500/5 rounded-full blur-[100px] pointer-events-none" />
          
          <DialogHeader className="relative z-10 mb-8 pb-8 border-b border-white/5">
            <div className="flex justify-between items-start">
              <div>
                <div className="flex items-center gap-2 text-emerald-500 mb-2">
                  <User className="h-4 w-4" />
                  <span className="text-[9px] font-black uppercase tracking-[0.4em]">Sector Protocol: Personnel Evaluation</span>
                </div>
                <DialogTitle className="text-4xl font-black uppercase italic tracking-tighter leading-none">
                  {selectedResult?.student?.user?.fullName} <br/> <span className="text-emerald-500 not-italic">Scoreboard</span>
                </DialogTitle>
                <DialogDescription className="text-xs font-bold uppercase tracking-widest text-muted-foreground mt-2">
                  Analyzing performance vectors for {selectedResult?.exam?.title}
                </DialogDescription>
              </div>
              <div className="flex flex-col items-end gap-2 px-6 py-4 rounded-3xl bg-white/5 border border-white/5">
                 <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Aggregate Achievement</span>
                 <span className="text-4xl font-black italic text-emerald-500 leading-none">{selectedResult?.totalMarksObtained} <span className="text-xs opacity-40 uppercase not-italic">Pts</span></span>
              </div>
            </div>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto pr-4 no-scrollbar min-h-0">
             <div className="relative z-10 space-y-6">
              {selectedResult?.answers.map((answer, index) => (
                <div key={index} className="p-6 rounded-3xl bg-white/[0.02] border border-white/5 space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-black uppercase tracking-widest text-emerald-500">Vector {(index+1).toString().padStart(2, '0')}</span>
                    <Badge className={answer.isCorrect ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/10" : "bg-red-500/10 text-red-500 border-red-500/10"}>
                       {answer.isCorrect ? 'VALID SIGNAL' : 'SIGNAL ERROR'}
                    </Badge>
                  </div>
                  <div className="space-y-4">
                    <div className="text-sm font-bold text-white/80 leading-relaxed italic">
                        Question Ref: {answer.questionId}
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                       <div className="p-4 rounded-2xl bg-black border border-white/5">
                          <span className="text-[9px] font-black uppercase text-muted-foreground block mb-2">Personnel Response</span>
                          <span className="text-xs font-bold text-white line-clamp-4">{answer.studentAnswer}</span>
                       </div>
                       <div className="p-4 rounded-2xl bg-black border border-white/5">
                          <span className="text-[9px] font-black uppercase text-muted-foreground block mb-2">Assigned Marks</span>
                          <Input 
                            type="number"
                            value={editMarks[answer.questionId]?.marks || 0}
                            onChange={(e) => handleUpdateMark(answer.questionId, parseFloat(e.target.value))}
                            className="bg-emerald-500/5 border-emerald-500/20 text-emerald-500 font-black h-10 rounded-xl"
                          />
                       </div>
                    </div>
                    <div className="p-4 rounded-2xl bg-white/[0.01] border border-white/5">
                        <span className="text-[9px] font-black uppercase text-muted-foreground block mb-2">Evaluator Feedback</span>
                        <Textarea 
                          placeholder="Initialize feedback vector..."
                          value={editMarks[answer.questionId]?.feedback || ''}
                          onChange={(e) => handleUpdateFeedback(answer.questionId, e.target.value)}
                          className="bg-transparent border-white/10 text-xs font-medium italic min-h-[80px]"
                        />
                    </div>
                  </div>
                </div>
              ))}
             </div>
          </div>

          <div className="mt-6 pt-6 flex justify-end gap-4 relative z-10 border-t border-white/5">
             <Button 
               variant="ghost"
               onClick={() => setIsDetailOpen(false)}
               className="h-12 px-10 rounded-2xl text-[10px] font-black uppercase tracking-[0.3em] hover:bg-white/5 text-white/40"
             >
                Cancel Evaluation
             </Button>
             <Button 
               onClick={handleSubmitAssessment}
               disabled={gradeResult.isPending}
               className="h-12 px-10 rounded-2xl bg-emerald-500 text-black text-[10px] font-black uppercase tracking-[0.3em] hover:bg-emerald-400 transition-all shadow-xl"
             >
                {gradeResult.isPending ? (
                  <div className="flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Synchronizing...
                  </div>
                ) : "Update Assessment"}
             </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// No dummy User icon needed anymore
