'use client';

import { useLearnerNexus } from '@/hooks/api/use-learner-nexus';
import {
  Rocket,
  LayoutGrid,
  ShieldCheck,
  ChevronRight,
  BookOpen,
  Search,
  Filter
} from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useState } from 'react';

export default function StudyMatrixPage() {
  const { enrollments, isLoading, isEnrollmentsError, retryEnrollments } = useLearnerNexus();
  const [search, setSearch] = useState('');
  const [activeOnly, setActiveOnly] = useState(false);
  const filteredEnrollments = enrollments.filter((enrollment: any) => {
    const course = enrollment.batch?.course;
    return course?._id && (!activeOnly || ['ACTIVE', 'PAID_IN_FULL'].includes(enrollment.status)) &&
      `${course.title || ''} ${enrollment.batch?.name || ''}`.toLowerCase().includes(search.trim().toLowerCase());
  });

  return (
    <div className="space-y-6 sm:space-y-10 pb-24 animate-in fade-in slide-in-from-bottom-4 duration-1000">

      {/* 1. Page Header & Tactical Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-6">
        <div className="min-w-0 space-y-1">
           <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-brand-500/10 border border-brand-500/20">
                 <BookOpen className="h-5 w-5 text-brand-700 dark:text-brand-400" />
              </div>
              <h1 className="min-w-0 text-3xl font-black uppercase italic tracking-tighter leading-none">
                Study <span className="text-brand-700 dark:text-brand-500">Matrix</span>
              </h1>
           </div>
           <p className="ml-12 truncate text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.12em] sm:tracking-[0.2em] text-muted-foreground dark:text-muted-foreground/50">Enrolled curriculum synchronization</p>
        </div>

        <div className="flex w-full items-center gap-2 sm:gap-3 md:w-auto">
           <div className="relative min-w-0 flex-1 md:w-64 md:flex-none">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground dark:text-muted-foreground/40" />
              <Input
                placeholder="Search courses or batches..."
                aria-label="Search courses or batches"
                value={search}
                onChange={event => setSearch(event.target.value)}
                className="pl-10 h-10 bg-muted/40 dark:bg-white/[0.03] border-border dark:border-border/50 rounded-xl text-[10px] uppercase font-bold tracking-widest focus:bg-muted"
              />
           </div>
           <Button variant="outline" aria-label="Show active courses only" aria-pressed={activeOnly} onClick={() => setActiveOnly(value => !value)} className="h-10 shrink-0 rounded-xl border-border dark:border-border/50 bg-muted/50 px-3 sm:px-4 text-[10px] font-black uppercase tracking-widest">
              <Filter className="h-3.5 w-3.5 sm:mr-2" /> <span className="hidden sm:inline">Filter</span>
           </Button>
        </div>
      </div>

      {/* 2. Enrolled Courses Grid */}
      <div className="space-y-6">
        <div className="flex items-center gap-2 px-2">
           <span className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground dark:text-muted-foreground/30">Active Tactical Units</span>
           <div className="h-px flex-1 bg-muted/50" />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {isLoading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-64 rounded-[2.5rem] bg-muted/50 border border-border dark:border-border/50 animate-pulse" />
            ))
          ) : isEnrollmentsError ? (
            <div role="alert" className="col-span-full rounded-2xl border border-border bg-card p-6 space-y-3">
              <p>Could not load your courses.</p>
              <Button variant="outline" onClick={() => retryEnrollments()}>Try again</Button>
            </div>
          ) : filteredEnrollments.length === 0 ? (
            <div className="col-span-full py-20 rounded-[2.5rem] border border-dashed border-border dark:border-border/50 bg-muted/30 flex flex-col items-center justify-center gap-4 text-center">
               <div className="h-12 w-12 rounded-2xl bg-muted/50 flex items-center justify-center mb-2">
                  <LayoutGrid className="h-6 w-6 text-muted-foreground dark:text-muted-foreground/20" />
               </div>
               <h3 className="text-sm font-semibold text-foreground">{enrollments.length ? 'No courses match your filters.' : 'You have not enrolled in any courses yet.'}</h3>
               <p className="text-[10px] text-muted-foreground dark:text-muted-foreground/20 max-w-xs uppercase font-bold tracking-widest italic">
                  Enroll in a course to start learning.
               </p>
            </div>
          ) : (
            filteredEnrollments.map((enrollment: any, idx: number) => (
              <motion.div
                key={enrollment._id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.1 }}
              >
                <Link
                  href={`/courses/watch/${(enrollment.batch as any)?.course?._id}`}
                  className="group relative flex h-64 flex-col overflow-hidden rounded-[1.75rem] border border-border dark:border-border/50 bg-card shadow-2xl transition-all hover:border-brand-500/40 hover:shadow-brand-500/5 sm:h-72 sm:rounded-[2.5rem]"
                >
                  {/* Visual Identity Layer */}
                  <div className="absolute inset-0 z-0">
                     {(enrollment.batch as any)?.course?.thumbnail ? (
                        <img
                          src={(enrollment.batch as any)?.course?.thumbnail}
                          alt="Course Identity"
                          className="w-full h-full object-cover opacity-20 group-hover:opacity-40 transition-opacity duration-700 group-hover:scale-110"
                        />
                     ) : (
                        <div className="w-full h-full bg-gradient-to-br from-brand-500/5 to-transparent opacity-50" />
                     )}
                     <div className="absolute inset-0 bg-gradient-to-t from-card via-card/80 to-transparent" />
                  </div>

                  <div className="relative z-10 flex flex-1 flex-col justify-end space-y-4 p-5 sm:p-8">
                     <div className="flex items-start justify-between">
                        <div className="space-y-1">
                           <h4 className="line-clamp-2 text-lg sm:text-xl font-black tracking-tighter leading-tight uppercase group-hover:text-brand-400 transition-colors">
                              {(enrollment.batch as any)?.course?.title}
                           </h4>
                           <span className="inline-flex px-2 py-0.5 rounded-md bg-brand-500/10 text-brand-700 dark:text-brand-500 text-[8px] font-black uppercase tracking-widest border border-brand-500/20">
                              {(enrollment.batch as any)?.name}
                           </span>
                        </div>
                        <div className="h-10 w-10 rounded-2xl bg-muted/50 border border-border flex items-center justify-center group-hover:bg-brand-500 group-hover:text-black transition-all">
                           <ChevronRight className="h-5 w-5" />
                        </div>
                     </div>

                     <div className="pt-4">
                        <div className="flex items-center justify-between text-[10px] font-black tracking-widest uppercase mb-2">
                           <span className="text-muted-foreground">Course progress</span>
                           <span className="text-brand-700 dark:text-brand-500">{enrollment.progressPercentage}%</span>
                        </div>
                        <Progress value={enrollment.progressPercentage} className="h-1.5 bg-muted/50" />
                     </div>
                  </div>

                  <div className="relative z-10 flex items-center justify-between gap-2 border-t border-border dark:border-border/50 px-5 py-4 sm:px-8 sm:py-6">
                     <div className="flex items-center gap-2 opacity-40 group-hover:opacity-100 transition-all">
                        <ShieldCheck className="h-3.5 w-3.5 text-brand-700 dark:text-brand-400" />
                        <span className="text-[8px] sm:text-[9px] font-black uppercase tracking-widest">Protocol Verified</span>
                     </div>
                     <span className="shrink-0 text-[8px] sm:text-[9px] font-black uppercase tracking-widest text-muted-foreground dark:text-muted-foreground/30">
                        {['ACTIVE', 'PAID_IN_FULL'].includes(enrollment.status) ? 'Active' : 'Inactive'}
                     </span>
                  </div>
                </Link>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
