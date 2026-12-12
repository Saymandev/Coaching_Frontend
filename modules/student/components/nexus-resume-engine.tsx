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
      <div className="h-64 w-full bg-muted/50 border border-border dark:border-border/50 rounded-[3rem] animate-pulse" />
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
        className="p-12 rounded-[3rem] border border-dashed border-border bg-muted/30 flex flex-col items-center justify-center gap-6 text-center group"
      >
         <div className="relative">
            <div className="absolute inset-0 bg-brand-500/10 blur-3xl rounded-full" />
            <Layers className="h-14 w-14 text-muted-foreground dark:text-muted-foreground group-hover:text-brand-500/40 transition-all duration-500" />
         </div>
         <div className="space-y-2">
            <h3 className="text-sm font-semibold normal-case tracking-[0.3em] text-muted-foreground dark:text-muted-foreground italic">No active courses</h3>
            <p className="text-xs font-bold text-muted-foreground dark:text-muted-foreground normal-case tracking-[0.2em] max-w-xs mx-auto leading-relaxed">
               You haven't started any courses yet. Browse our courses to get started.
            </p>
         </div>
         <Link href="/courses">
            <Button variant="outline" className="h-11 px-8 rounded-xl border-border dark:border-border/50 bg-muted/50 hover:bg-brand-500 hover:text-black hover:border-none transition-all text-xs font-semibold normal-case tracking-widest gap-2">
               Browse Courses <BookOpen className="h-3.5 w-3.5" />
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
       className="relative group overflow-hidden rounded-[3rem] border border-border dark:border-border/50 bg-card p-6 md:p-8 lg:p-12 shadow-2xl shadow-brand-500/5 transition-all hover:border-brand-500/20"
     >
       <div className="absolute top-0 right-0 p-8 md:p-12 -m-4 bg-brand-500/5 blur-[100px] rounded-full opacity-50 group-hover:scale-150 transition-transform duration-700" />

       <div className="flex flex-col lg:flex-row items-center gap-6 md:gap-12 relative z-10">
         <div className="relative flex-shrink-0">
            <div className="absolute inset-0 bg-brand-500/20 blur-2xl rounded-full animate-pulse" />
            <div className="relative h-16 w-16 md:h-24 md:w-24 rounded-2xl md:rounded-[1.8rem] bg-brand-500/10 border border-brand-500/20 flex items-center justify-center group-hover:border-brand-500/40 transition-all">
               <Play className="h-6 w-6 md:h-10 md:w-10 text-brand-700 dark:text-brand-500 fill-brand-500 shadow-[0_0_20px_rgba(16,185,129,0.3)]" />
            </div>
         </div>

        <div className="flex-1 space-y-6 text-center lg:text-left">
            <div>
               <h3 className="text-xl md:text-3xl font-semibold normal-case not-italic tracking-tighter leading-tight">
                 Resume <span className="text-brand-700 dark:text-brand-500">Learning</span>
               </h3>
               <p className="text-xs md:text-xs font-semibold normal-case tracking-[0.4em] text-muted-foreground dark:text-muted-foreground mt-1">Continue from where you left off</p>
            </div>

           <div className="space-y-3">
              <div className="flex items-center justify-center lg:justify-start gap-3">
                 <span className="text-base font-semibold tracking-tight text-foreground/90 uppercase">{course?.title}</span>
                 <span className="h-1 w-1 rounded-full bg-accent" />
                 <span className="text-xs font-semibold normal-case tracking-widest text-brand-700 dark:text-brand-400">{lastActive.batch?.name || 'N/A'}</span>
              </div>
              <div className="flex items-center gap-6">
                 <div className="flex-1">
                    <Progress value={progress} className="h-1.5 bg-muted/50" />
                 </div>
                 <span className="text-xs font-semibold tracking-[0.2em] text-muted-foreground dark:text-muted-foreground whitespace-nowrap">{progress}% COMPLETE</span>
              </div>
           </div>
        </div>

         <Link href={`/courses/${course?._id}`} className="w-full lg:w-auto">
           <Button className="w-full lg:w-auto h-16 md:h-20 px-8 md:px-10 rounded-2xl md:rounded-[1.8rem] bg-foreground text-background hover:bg-brand-500 hover:text-white transition-all group/btn shadow-[0_15px_30px_rgba(255,255,255,0.05)] border-none">
             <span className="text-xs md:text-xs font-semibold normal-case tracking-[0.3em] mr-2">Continue learning</span>
             <ArrowRight className="h-4 w-4 md:h-5 md:w-5 group-hover/btn:translate-x-1 transition-transform" />
           </Button>
         </Link>
      </div>
    </motion.div>
  );
}
