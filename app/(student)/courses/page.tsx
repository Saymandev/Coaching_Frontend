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

export default function StudyMatrixPage() {
  const { enrollments, isLoading } = useLearnerNexus();

  return (
    <div className="space-y-10 pb-24 animate-in fade-in slide-in-from-bottom-4 duration-1000">
      
      {/* 1. Page Header & Tactical Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
           <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                 <BookOpen className="h-5 w-5 text-emerald-400" />
              </div>
              <h1 className="text-3xl font-black uppercase italic tracking-tighter leading-none">
                Study <span className="text-emerald-500">Matrix</span>
              </h1>
           </div>
           <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/50 ml-12">Enrolled curriculum synchronization</p>
        </div>

        <div className="flex items-center gap-3">
           <div className="relative w-full md:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground/40" />
              <Input 
                placeholder="Search Matrix..." 
                className="pl-10 h-10 bg-white/[0.03] border-white/5 rounded-xl text-[10px] uppercase font-bold tracking-widest focus:bg-white/[0.05]"
              />
           </div>
           <Button variant="outline" className="h-10 rounded-xl border-white/5 bg-white/[0.02] text-[10px] font-black uppercase tracking-widest">
              <Filter className="h-3.5 w-3.5 mr-2" /> Filter
           </Button>
        </div>
      </div>

      {/* 2. Enrolled Courses Grid */}
      <div className="space-y-6">
        <div className="flex items-center gap-2 px-2">
           <span className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground/30">Active Tactical Units</span>
           <div className="h-px flex-1 bg-white/5" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {isLoading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-64 rounded-[2.5rem] bg-white/[0.02] border border-white/5 animate-pulse" />
            ))
          ) : enrollments.length === 0 ? (
            <div className="col-span-full py-20 rounded-[2.5rem] border border-dashed border-white/5 bg-white/[0.01] flex flex-col items-center justify-center gap-4 text-center">
               <div className="h-12 w-12 rounded-2xl bg-white/5 flex items-center justify-center mb-2">
                  <LayoutGrid className="h-6 w-6 text-muted-foreground/20" />
               </div>
               <h3 className="text-sm font-black uppercase tracking-widest text-muted-foreground/40">No units enrolled in the matrix.</h3>
               <p className="text-[10px] text-muted-foreground/20 max-w-xs uppercase font-bold tracking-widest italic">
                  Complete your enrollment protocol to initiate academic synchronization.
               </p>
            </div>
          ) : (
            enrollments.map((enrollment: any, idx: number) => (
              <motion.div
                key={enrollment._id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.1 }}
              >
                <Link 
                  href={`/courses/watch/${(enrollment.batch as any)?.course?._id}`}
                  className="group relative flex flex-col h-72 rounded-[2.5rem] border border-white/5 bg-[#0a0a0a] hover:border-emerald-500/40 transition-all shadow-2xl hover:shadow-emerald-500/5 overflow-hidden"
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
                        <div className="w-full h-full bg-gradient-to-br from-emerald-500/5 to-transparent opacity-50" />
                     )}
                     <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/80 to-transparent" />
                  </div>

                  <div className="flex-1 p-8 space-y-4 relative z-10 flex flex-col justify-end">
                     <div className="flex items-start justify-between">
                        <div className="space-y-1">
                           <h4 className="text-xl font-black tracking-tighter leading-tight uppercase group-hover:text-emerald-400 transition-colors">
                              {(enrollment.batch as any)?.course?.title}
                           </h4>
                           <span className="inline-flex px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-500 text-[8px] font-black uppercase tracking-widest border border-emerald-500/20">
                              {(enrollment.batch as any)?.name}
                           </span>
                        </div>
                        <div className="h-10 w-10 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center group-hover:bg-emerald-500 group-hover:text-black transition-all">
                           <ChevronRight className="h-5 w-5" />
                        </div>
                     </div>

                     <div className="pt-4">
                        <div className="flex items-center justify-between text-[10px] font-black tracking-widest uppercase mb-2">
                           <span className="text-muted-foreground/40 italic">Sync Progress</span>
                           <span className="text-emerald-500">{enrollment.progressPercentage}%</span>
                        </div>
                        <Progress value={enrollment.progressPercentage} className="h-1.5 bg-white/5" />
                     </div>
                  </div>

                  <div className="flex items-center justify-between py-6 px-8 border-t border-white/5 relative z-10">
                     <div className="flex items-center gap-2 opacity-40 group-hover:opacity-100 transition-all">
                        <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                        <span className="text-[9px] font-black uppercase tracking-widest">Protocol Verified</span>
                     </div>
                     <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/30">
                        {enrollment.status === 'ACTIVE' ? 'Operational' : 'Truncated'}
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
