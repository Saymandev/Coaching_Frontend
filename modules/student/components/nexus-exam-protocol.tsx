'use client';

import { Terminal, ShieldAlert, Binary, ArrowRight, Timer, FileCheck } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface ActiveExam {
  _id: string;
  title: string;
  durationMinutes: number;
}

interface NexusExamProtocolProps {
  activeExams: ActiveExam[];
  results: any[];
  onLaunch: (examId: string) => void;
}

export function NexusExamProtocol({ activeExams, results, onLaunch }: NexusExamProtocolProps) {
  return (
    <div className="rounded-2xl sm:rounded-[2rem] md:rounded-[2.5rem] border border-border dark:border-border/50 bg-card p-5 sm:p-6 md:p-8 space-y-5 sm:space-y-6 md:space-y-8 shadow-2xl relative overflow-hidden group">
       <div className="absolute top-0 right-0 w-24 sm:w-32 h-24 sm:h-32 bg-red-500/5 blur-[60px] rounded-full -translate-y-1/2 translate-x-1/2" />

       <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 sm:gap-4">
             <div className="p-2 sm:p-3 rounded-xl sm:rounded-2xl bg-red-500/10 border border-red-500/20 group-hover:animate-pulse">
                <Terminal className="h-4 w-4 sm:h-5 md:h-6 sm:w-5 md:w-6 text-red-400" />
             </div>
             <div>
                <h3 className="text-base sm:text-lg md:text-xl font-black uppercase italic tracking-tighter">Active <span className="text-red-400">Exams</span></h3>
                <p className="text-[8px] max-sm:text-xs sm:text-[9px] md:text-[10px] font-bold uppercase tracking-[0.15em] sm:tracking-[0.2em] text-muted-foreground dark:text-muted-foreground/40 max-sm:text-muted-foreground">Take Your Exam</p>
             </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg sm:rounded-xl bg-red-500/5 border border-red-500/10 flex-shrink-0">
             <div className="h-1 w-1 sm:h-1.5 sm:w-1.5 rounded-full bg-red-500 animate-ping" />
             <span className="text-[7px] max-sm:text-xs sm:text-[8px] font-black uppercase tracking-widest text-red-500">Live</span>
          </div>
       </div>

       <div className="space-y-3 sm:space-y-4">
          {activeExams.length === 0 ? (
             <div className="p-8 sm:p-12 rounded-2xl sm:rounded-[2rem] border border-border dark:border-border/50 bg-muted/30 flex flex-col items-center justify-center gap-2 sm:gap-3 text-center">
                <Binary className="h-6 w-6 sm:h-8 sm:w-8 text-muted-foreground dark:text-muted-foreground/10" />
                <p className="text-[8px] max-sm:text-xs sm:text-[9px] font-black uppercase tracking-widest text-muted-foreground dark:text-muted-foreground/20 max-sm:text-muted-foreground">No active exams found.</p>
             </div>
          ) : (
             activeExams.map((exam) => {
               const result = results?.find(r => (r.exam?._id || r.exam) === (exam._id || (exam as any).id));
               const isGraded = result?.isGraded;

               return (
                 <div key={exam._id || (exam as any).id} className={cn(
                   "p-4 sm:p-5 rounded-2xl sm:rounded-[1.8rem] bg-muted/50 border transition-all space-y-3 sm:space-y-4 group/item relative overflow-hidden",
                   result ? "border-border dark:border-border/50 hover:border-brand-500/30" : "border-red-500/30 hover:border-red-500/60 shadow-[0_0_15px_rgba(239,68,68,0.1)] "
                 )}>
                    {!result && (
                       <div className="absolute top-0 right-0 w-12 sm:w-16 h-12 sm:h-16 bg-red-500/10 blur-xl rounded-full pointer-events-none" />
                    )}
                    <div className="flex items-start justify-between gap-2">
                       <div className="space-y-1 min-w-0 flex-1">
                          <h4 className={cn(
                            "text-xs sm:text-sm font-black uppercase tracking-tight line-clamp-2",
                            result && "text-muted-foreground dark:text-muted-foreground/50"
                          )}>
                            {exam.title}
                          </h4>
                          <div className="flex items-center flex-wrap gap-x-3 sm:gap-x-4 gap-y-1">
                             <div className="flex items-center gap-1 sm:gap-1.5">
                                <Timer className="h-2.5 w-2.5 sm:h-3 sm:w-3 text-muted-foreground dark:text-muted-foreground/40 max-sm:text-muted-foreground" />
                                <span className="text-[8px] max-sm:text-xs sm:text-[9px] font-black uppercase tracking-widest text-muted-foreground dark:text-muted-foreground/50">{exam.durationMinutes}m Duration</span>
                             </div>
                             {result && (
                               <div className="flex items-center gap-1 sm:gap-1.5">
                                 <FileCheck className="h-2.5 w-2.5 sm:h-3 sm:w-3 text-brand-700 dark:text-brand-500/60" />
                                 <span className="text-[8px] max-sm:text-xs sm:text-[9px] font-black uppercase tracking-widest text-brand-700 dark:text-brand-500/60 italic">Evaluated</span>
                               </div>
                             )}
                          </div>
                       </div>
                    </div>

                    {result ? (
                      <div className="flex flex-col gap-2 sm:gap-3">
                         <div className="flex items-baseline justify-between p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-muted/30 border border-border dark:border-border/50">
                            <span className="text-[8px] max-sm:text-xs sm:text-[9px] font-black uppercase tracking-widest text-muted-foreground dark:text-muted-foreground/30 max-sm:text-muted-foreground">Score</span>
                            <div className="flex items-baseline gap-1">
                               <span className="text-xl sm:text-2xl font-black italic text-brand-700 dark:text-brand-500">{result.totalMarksObtained}</span>
                               <span className="text-[8px] max-sm:text-xs sm:text-[9px] font-black uppercase text-brand-700 dark:text-brand-500/30">Pts</span>
                            </div>
                         </div>
                         {!isGraded && (
                           <div className="px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg sm:rounded-xl bg-orange-500/5 border border-orange-500/10 text-center">
                              <span className="text-[7px] max-sm:text-xs sm:text-[8px] font-black uppercase tracking-widest text-orange-500/60 italic">Processing Result...</span>
                           </div>
                         )}
                      </div>
                    ) : (
                      <Button
                        onClick={() => onLaunch(exam._id || (exam as any).id)}
                        className="w-full h-12 sm:h-12 rounded-lg sm:rounded-xl bg-red-600 hover:bg-red-500 text-white shadow-lg shadow-red-600/10 group/btn"
                      >
                         <div className="flex items-center justify-center gap-2 sm:gap-3">
                            <span className="text-[8px] max-sm:text-xs sm:text-[9px] font-black uppercase tracking-[0.3em] sm:tracking-[0.4em]">Start Exam</span>
                            <ArrowRight className="h-3 w-3 sm:h-3.5 sm:w-3.5 group-hover/btn:translate-x-1 transition-transform" />
                         </div>
                      </Button>
                    )}
                 </div>
               );
             })
          )}
       </div>

       <div className="flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2 sm:py-3 rounded-xl sm:rounded-2xl bg-muted/50 border border-border dark:border-border/50">
          <FileCheck className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-brand-700 dark:text-brand-500/60 flex-shrink-0" />
          <span className="text-[8px] max-sm:text-xs sm:text-[9px] font-bold uppercase tracking-[0.15em] sm:tracking-[0.2em] text-muted-foreground dark:text-muted-foreground/50 italic">Results are up to date</span>
       </div>
    </div>
  );
}
