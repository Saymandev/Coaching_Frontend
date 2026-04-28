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
    <div className="rounded-[2.5rem] border border-white/5 bg-[#0a0a0a] p-8 space-y-8 shadow-2xl relative overflow-hidden group">
       <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/5 blur-[60px] rounded-full -translate-y-1/2 translate-x-1/2" />
       
       <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
             <div className="p-3 rounded-2xl bg-red-500/10 border border-red-500/20 group-hover:animate-pulse">
                <Terminal className="h-6 w-6 text-red-400" />
             </div>
             <div>
                <h3 className="text-xl font-black uppercase italic tracking-tighter">Exam <span className="text-red-400">Protocol</span></h3>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/40">Evaluation Interface</p>
             </div>
          </div>

          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-red-500/5 border border-red-500/10">
             <div className="h-1.5 w-1.5 rounded-full bg-red-500 animate-ping" />
             <span className="text-[8px] font-black uppercase tracking-widest text-red-500">Live Grid</span>
          </div>
       </div>

       <div className="space-y-4">
          {activeExams.length === 0 ? (
             <div className="p-12 rounded-[2rem] border border-white/5 bg-white/[0.01] flex flex-col items-center justify-center gap-3 text-center">
                <Binary className="h-8 w-8 text-muted-foreground/10" />
                <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/20">No active evaluation nodes detected.</p>
             </div>
          ) : (
             activeExams.map((exam) => {
               const result = results?.find(r => (r.exam?._id || r.exam) === exam._id);
               const isGraded = result?.isGraded;

               return (
                 <div key={exam._id} className={cn(
                   "p-5 rounded-[1.8rem] bg-white/[0.02] border transition-all space-y-4 group/item relative overflow-hidden",
                   result ? "border-white/5 hover:border-emerald-500/30" : "border-red-500/30 hover:border-red-500/60 shadow-[0_0_15px_rgba(239,68,68,0.1)] animate-pulse hover:animate-none"
                 )}>
                    {!result && (
                       <div className="absolute top-0 right-0 w-16 h-16 bg-red-500/10 blur-xl rounded-full pointer-events-none" />
                    )}
                    <div className="flex items-start justify-between">
                       <div className="space-y-1">
                          <h4 className={cn(
                            "text-sm font-black uppercase tracking-tight line-clamp-1",
                            result && "text-white/40"
                          )}>
                            {exam.title}
                          </h4>
                          <div className="flex items-center gap-4">
                             <div className="flex items-center gap-1.5">
                                <Timer className="h-3 w-3 text-muted-foreground/40" />
                                <span className="text-[9px] font-black uppercase tracking-widest text-white/50">{exam.durationMinutes}m Duration</span>
                             </div>
                             {result && (
                               <div className="flex items-center gap-1.5">
                                 <FileCheck className="h-3 w-3 text-emerald-500/60" />
                                 <span className="text-[9px] font-black uppercase tracking-widest text-emerald-500/60 italic font-black">Performance Evaluated</span>
                               </div>
                             )}
                          </div>
                       </div>
                    </div>

                    {result ? (
                      <div className="flex flex-col gap-3">
                         <div className="flex items-baseline justify-between p-4 rounded-2xl bg-white/[0.01] border border-white/5">
                            <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/30">Achieved Matrix</span>
                            <div className="flex items-baseline gap-1">
                               <span className="text-2xl font-black italic text-emerald-500">{result.totalMarksObtained}</span>
                               <span className="text-[9px] font-black uppercase text-emerald-500/30">Pts</span>
                            </div>
                         </div>
                         {!isGraded && (
                           <div className="px-4 py-2 rounded-xl bg-orange-500/5 border border-orange-500/10 text-center">
                              <span className="text-[8px] font-black uppercase tracking-widest text-orange-500/60 italic">Processing Verification...</span>
                           </div>
                         )}
                      </div>
                    ) : (
                      <Button 
                        onClick={() => onLaunch(exam._id)}
                        className="w-full h-12 rounded-xl bg-red-600 hover:bg-red-500 text-white shadow-lg shadow-red-600/10 group/btn"
                      >
                         <div className="flex items-center justify-center gap-3">
                            <span className="text-[9px] font-black uppercase tracking-[0.4em]">Initialize Attempt</span>
                            <ArrowRight className="h-3.5 w-3.5 group-hover/btn:translate-x-1 transition-transform" />
                         </div>
                      </Button>
                    )}
                 </div>
               );
             })
          )}
       </div>

       <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-white/[0.02] border border-white/5">
          <FileCheck className="h-4 w-4 text-emerald-500/60" />
          <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-muted-foreground/50 italic">Last Scan: Result Matrix Synchronized</span>
       </div>
    </div>
  );
}
