'use client';

import { Play, Clock, ArrowRight, BookOpen, Layers } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { motion } from 'framer-motion';
import Link from 'next/link';

interface NexusResumeEngineProps {
  enrollments: any[];
  isLoading: boolean;
}

export function NexusResumeEngine({ enrollments, isLoading }: NexusResumeEngineProps) {
  if (isLoading) {
    return (
      <div className="h-64 w-full bg-white/[0.02] border border-white/5 rounded-[3rem] animate-pulse" />
    );
  }

  // Find the most recently active enrollment
  const lastActive = enrollments && Array.isArray(enrollments) 
    ? [...enrollments].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())[0]
    : null;

  if (!lastActive) {
    return (
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-12 rounded-[3rem] border border-dashed border-white/10 bg-white/[0.01] flex flex-col items-center justify-center gap-6 text-center group"
      >
         <div className="relative">
            <div className="absolute inset-0 bg-emerald-500/10 blur-3xl rounded-full" />
            <Layers className="h-14 w-14 text-muted-foreground/20 group-hover:text-emerald-500/40 transition-all duration-500" />
         </div>
         <div className="space-y-2">
            <h3 className="text-sm font-black uppercase tracking-[0.3em] text-muted-foreground/40 italic">No Active Mission Detected</h3>
            <p className="text-[10px] font-bold text-muted-foreground/20 uppercase tracking-[0.2em] max-w-xs mx-auto leading-relaxed">
               Your cognitive matrix is ready for synchronization. Access the study matrix to initiate your first operational session.
            </p>
         </div>
         <Link href="/courses">
            <Button variant="outline" className="h-11 px-8 rounded-xl border-white/5 bg-white/5 hover:bg-emerald-500 hover:text-black hover:border-none transition-all text-[10px] font-black uppercase tracking-widest gap-2">
               Access Study Matrix <BookOpen className="h-3.5 w-3.5" />
            </Button>
         </Link>
      </motion.div>
    );
  }

  const course = lastActive.course || lastActive.batch?.course;
  const progress = Math.round(lastActive.progress || 0);

  return (
     <motion.div 
       initial={{ opacity: 0, y: 20 }}
       animate={{ opacity: 1, y: 0 }}
       className="relative group overflow-hidden rounded-[3rem] border border-white/5 bg-[#0a0a0a] p-6 md:p-8 lg:p-12 shadow-2xl shadow-emerald-500/5 transition-all hover:border-emerald-500/20"
     >
       <div className="absolute top-0 right-0 p-8 md:p-12 -m-4 bg-emerald-500/5 blur-[100px] rounded-full opacity-50 group-hover:scale-150 transition-transform duration-700" />

       <div className="flex flex-col lg:flex-row items-center gap-6 md:gap-12 relative z-10">
         <div className="relative flex-shrink-0">
            <div className="absolute inset-0 bg-emerald-500/20 blur-2xl rounded-full animate-pulse" />
            <div className="relative h-16 w-16 md:h-24 md:w-24 rounded-2xl md:rounded-[1.8rem] bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center group-hover:border-emerald-500/40 transition-all">
               <Play className="h-6 w-6 md:h-10 md:w-10 text-emerald-500 fill-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.3)]" />
            </div>
         </div>

        <div className="flex-1 space-y-6 text-center lg:text-left">
            <div>
               <h3 className="text-xl md:text-3xl font-black uppercase italic tracking-tighter leading-tight">
                 Resume <span className="text-emerald-500">Operation</span>
               </h3>
               <p className="text-[8px] md:text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground/30 mt-1">Ready to re-establish curriculum link</p>
            </div>

           <div className="space-y-3">
              <div className="flex items-center justify-center lg:justify-start gap-3">
                 <span className="text-base font-black tracking-tight text-white/90 uppercase">{course?.title}</span>
                 <span className="h-1 w-1 rounded-full bg-white/20" />
                 <span className="text-[10px] font-black uppercase tracking-widest text-emerald-500/60">{lastActive.batch?.name || 'N/A'}</span>
              </div>
              <div className="flex items-center gap-6">
                 <div className="flex-1">
                    <Progress value={progress} className="h-1.5 bg-white/5" />
                 </div>
                 <span className="text-[10px] font-black tracking-[0.2em] text-muted-foreground/40 whitespace-nowrap">{progress}% COMPLETE</span>
              </div>
           </div>
        </div>

         <Link href={`/courses/${course?._id}`} className="w-full lg:w-auto">
           <Button className="w-full lg:w-auto h-16 md:h-20 px-8 md:px-10 rounded-2xl md:rounded-[1.8rem] bg-white text-black hover:bg-emerald-500 hover:text-white transition-all group/btn shadow-[0_15px_30px_rgba(255,255,255,0.05)] border-none">
             <span className="text-[9px] md:text-[11px] font-black uppercase tracking-[0.3em] mr-2">Jump In</span>
             <ArrowRight className="h-4 w-4 md:h-5 md:w-5 group-hover/btn:translate-x-1 transition-transform" />
           </Button>
         </Link>
      </div>
    </motion.div>
  );
}
