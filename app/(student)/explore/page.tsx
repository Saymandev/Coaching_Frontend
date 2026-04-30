'use client';

import { useBatches } from '@/hooks/api/use-batches';
import { useLearnerNexus } from '@/hooks/api/use-learner-nexus';
import { 
  Rocket, 
  LayoutGrid, 
  ShieldCheck,
  ChevronRight,
  BookOpen,
  Search,
  Filter,
  Zap,
  CheckCircle2,
  Lock,
  ArrowUpRight
} from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { PurchaseRequestModal } from '@/modules/student/components/purchase-request-modal';

export default function ExplorationNexusPage() {
  const { batches, isLoading: isBatchesLoading } = useBatches();
  const { enrollments, isLoading: isEnrollmentsLoading } = useLearnerNexus();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBatch, setSelectedBatch] = useState<any>(null);
  const [isPurchaseModalOpen, setIsPurchaseModalOpen] = useState(false);

  const isLoading = isBatchesLoading || isEnrollmentsLoading;

  // Filter out batches that are already active/enrolled or filter logic
  const enrollmentBatchIds = enrollments.map((e: any) => e.batch?._id || e.batch);
  
  const filteredBatches = batches?.filter((batch: any) => {
    const matchesSearch = batch.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          batch.course?.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  const handleEnrollClick = (batch: any) => {
    setSelectedBatch(batch);
    setIsPurchaseModalOpen(true);
  };

  return (
    <div className="space-y-10 pb-24 animate-in fade-in slide-in-from-bottom-4 duration-1000">
      
      {/* 1. Page Header & Strategic Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
           <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                 <Rocket className="h-5 w-5 text-emerald-400" />
              </div>
              <h1 className="text-3xl font-black uppercase italic tracking-tighter leading-none">
                Tactical <span className="text-emerald-500">Discovery</span>
              </h1>
           </div>
           <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/50 ml-12">New curriculum acquisition terminal</p>
        </div>

        <div className="flex items-center gap-3">
           <div className="relative w-full md:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground/40" />
              <Input 
                placeholder="Search Matrix..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 h-10 bg-white/[0.03] border-white/5 rounded-xl text-[10px] uppercase font-bold tracking-widest focus:bg-white/[0.05]"
              />
           </div>
           <Button variant="outline" className="h-10 rounded-xl border-white/5 bg-white/[0.02] text-[10px] font-black uppercase tracking-widest">
              <Filter className="h-3.5 w-3.5 mr-2" /> Filter
           </Button>
        </div>
      </div>

      {/* 2. Available Units Grid */}
      <div className="space-y-6">
        <div className="flex items-center gap-2 px-2">
           <span className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground/30">Available Intelligence Units</span>
           <div className="h-px flex-1 bg-white/5" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
           {isLoading ? (
             Array.from({ length: 6 }).map((_, i) => (
               <div key={i} className="h-80 rounded-[2.5rem] bg-white/[0.02] border border-white/5 animate-pulse" />
             ))
           ) : filteredBatches?.length === 0 ? (
             <div className="col-span-full py-20 rounded-[2.5rem] border border-dashed border-white/5 bg-white/[0.01] flex flex-col items-center justify-center gap-4 text-center">
                <div className="h-12 w-12 rounded-2xl bg-white/5 flex items-center justify-center mb-2">
                   <LayoutGrid className="h-6 w-6 text-muted-foreground/20" />
                </div>
                <h3 className="text-sm font-black uppercase tracking-widest text-muted-foreground/40">No matching units found.</h3>
             </div>
           ) : (
             filteredBatches.map((batch: any, idx: number) => {
               const isEnrolled = enrollmentBatchIds.includes(batch._id);
               
               return (
                 <motion.div
                   key={batch._id}
                   initial={{ opacity: 0, y: 20 }}
                   animate={{ opacity: 1, y: 0 }}
                   transition={{ delay: idx * 0.05 }}
                   className="group relative flex flex-col h-80 rounded-[2.5rem] border border-white/5 bg-[#0a0a0a] p-8 hover:border-emerald-500/40 transition-all shadow-2xl hover:shadow-emerald-500/5 overflow-hidden"
                 >
                    {/* Background Decorative Element */}
                    <div className="absolute -top-10 -right-10 p-12 opacity-0 group-hover:opacity-5 transition-all scale-150 transform rotate-12 blur-sm">
                       <Zap className="h-48 w-48 text-emerald-500" />
                    </div>

                    <div className="flex-1 space-y-4 relative z-10">
                       <div className="flex items-start justify-between">
                          <div className="space-y-1">
                             <div className="flex items-center gap-2">
                                <Badge className="bg-emerald-500/10 text-emerald-500 text-[8px] border-emerald-500/20 font-black tracking-widest">
                                   {batch.course?.category || 'TACTICAL'}
                                </Badge>
                                {isEnrolled && (
                                   <Badge variant="outline" className="bg-blue-500/10 text-blue-400 text-[8px] border-blue-500/20 font-black tracking-widest">
                                      ENROLLED
                                   </Badge>
                                )}
                             </div>
                             <h4 className="text-xl font-black tracking-tighter leading-tight uppercase group-hover:text-emerald-400 transition-colors pt-1">
                                {batch.course?.title}
                             </h4>
                             <span className="text-[10px] font-bold text-muted-foreground/40 uppercase tracking-widest">
                                {batch.name}
                             </span>
                          </div>
                       </div>

                       <p className="text-[11px] text-muted-foreground/60 leading-relaxed font-medium line-clamp-2">
                          {batch.course?.description || 'Curriculum framework for advanced technical mastery.'}
                       </p>

                       <div className="flex items-center gap-6 pt-4">
                          <div className="flex flex-col">
                             <span className="text-[8px] font-black uppercase tracking-widest text-muted-foreground/30">Valuation</span>
                             <span className="text-lg font-black italic tracking-tighter text-white">৳{batch.course?.price?.toLocaleString() || '0'}</span>
                          </div>
                          <div className="flex flex-col">
                             <span className="text-[8px] font-black uppercase tracking-widest text-muted-foreground/30">Duration</span>
                             <span className="text-[11px] font-bold text-white uppercase italic">
                               {batch.course?.duration || `${batch.course?.lessonCount || 0} Lessons`}
                             </span>
                          </div>
                       </div>
                    </div>

                    <div className="pt-6 relative z-10 mt-auto">
                       {isEnrolled ? (
                          <Button 
                            disabled 
                            className="w-full h-12 rounded-2xl bg-white/5 border border-white/5 text-muted-foreground/40 text-[10px] font-black uppercase tracking-widest"
                          >
                             <CheckCircle2 className="h-3.5 w-3.5 mr-2" /> Participation Active
                          </Button>
                       ) : (
                          <Button 
                            onClick={() => handleEnrollClick(batch)}
                            className="w-full h-12 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-black text-[10px] font-black uppercase tracking-widest group/btn"
                          >
                             Initiate Enrollment <ArrowUpRight className="h-3.5 w-3.5 ml-2 group-hover/btn:translate-x-1 group-hover/btn:-translate-y-1 transition-transform" />
                          </Button>
                       )}
                    </div>
                 </motion.div>
               );
             })
           )}
        </div>
      </div>

      <PurchaseRequestModal 
        open={isPurchaseModalOpen}
        onOpenChange={setIsPurchaseModalOpen}
        batch={selectedBatch}
      />
    </div>
  );
}
