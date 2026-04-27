'use client';

import { useState } from 'react';
import { useExams } from '@/hooks/api/use-exams';
import { ExamTable } from '@/modules/exam/components/exam-table';
import { ExamForm } from '@/modules/exam/components/exam-form';
import { Exam, ExamFormData } from '@/types/exam';
import { 
  Plus, 
  Search, 
  Filter, 
  ChevronRight,
  ShieldCheck,
  FileQuestion,
  Activity
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { useDebounce } from '@/hooks/use-debounce';

export default function ExamsPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedExam, setSelectedExam] = useState<Exam | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(searchTerm, 500);

  const { 
    exams, 
    pagination,
    isLoading, 
    createExam, 
    updateExam, 
    deleteExam 
  } = useExams({ 
    page, 
    limit: 10,
    search: debouncedSearch 
  });

  const handleEdit = (exam: Exam) => {
    setSelectedExam(exam);
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('INITIATE ASSESSMENT EXPUNGEMENT? DATA CORRELATION WILL BE LOST.')) {
      deleteExam.mutate(id);
    }
  };

  const handleFormSubmit = (data: ExamFormData) => {
    if (selectedExam) {
      updateExam.mutate(
        { id: selectedExam._id, data },
        { onSuccess: () => setIsModalOpen(false) }
      );
    } else {
      createExam.mutate(data, {
        onSuccess: () => setIsModalOpen(false),
      });
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Sector Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b border-white/5 pb-8">
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-emerald-500">
             <ShieldCheck className="h-4 w-4" />
             <span className="text-[10px] font-black uppercase tracking-[0.3em]">Institutional Sector: Evaluations</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-black tracking-tighter uppercase italic leading-none">
            Assessment <br/> <span className="text-emerald-500 not-italic">Terminal</span>
          </h1>
          <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground uppercase tracking-widest bg-white/5 py-1 px-3 rounded-full border border-white/5 w-fit">
            Evaluation Hub <ChevronRight className="h-3 w-3" /> Examination Index
          </div>
        </div>
        
        <Button 
          onClick={() => {
            setSelectedExam(null);
            setIsModalOpen(true);
          }}
          className="h-16 px-10 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-black text-[11px] font-black uppercase tracking-[0.2em] shadow-2xl shadow-emerald-500/20 gap-4"
        >
          <Plus className="h-5 w-5" /> Synthesize Exam
        </Button>
      </div>

      {/* Control Strip */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1 group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-emerald-500 transition-colors" />
          <input 
            placeholder="FILTER BY ASSESSMENT TITLE OR CURRICULUM..."
            className="w-full bg-white/5 border border-white/10 focus:border-emerald-500/40 rounded-2xl h-14 pl-12 pr-6 outline-none transition-all text-[10px] font-black tracking-widest placeholder:text-muted-foreground/30"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-2xl px-4 h-14">
           <Activity className="h-4 w-4 text-emerald-500" />
           <span className="text-[10px] font-black uppercase tracking-widest">{pagination?.total || 0} ACTIVE ARRAYS</span>
        </div>
      </div>

      {/* Main Table HUD */}
      <ExamTable 
        exams={exams} 
        isLoading={isLoading} 
        onEdit={handleEdit} 
        onDelete={handleDelete}
        isDeletingId={deleteExam.isPending ? 'pending' : undefined} 
      />

      {/* Tactical Pagination HUD */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 pt-10 border-t border-white/5">
          <div className="flex items-center gap-4 text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground/30 bg-white/5 px-6 py-3 rounded-full border border-white/5">
            Evaluation Sector <span className="text-emerald-500">{pagination.page}</span> / {pagination.totalPages} 
            <span className="mx-3 opacity-20">|</span> 
            Total Arrays: <span className="text-emerald-500">{pagination.total}</span>
          </div>
          
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={pagination.page === 1}
              className="h-14 px-8 rounded-2xl bg-white/5 border border-white/10 hover:bg-emerald-500/10 hover:text-emerald-500 disabled:opacity-20 text-[10px] font-black uppercase tracking-widest transition-all"
            >
              Previous Sector
            </Button>
            
            <div className="flex items-center gap-2">
              {[...Array(pagination.totalPages)].map((_, i) => {
                const p = i + 1;
                if (p === 1 || p === pagination.totalPages || (p >= pagination.page - 1 && p <= pagination.page + 1)) {
                  return (
                    <Button
                      key={p}
                      variant="ghost"
                      onClick={() => setPage(p)}
                      className={cn(
                        "h-14 w-14 rounded-2xl text-[10px] font-black transition-all",
                        pagination.page === p 
                          ? "bg-emerald-500 text-black shadow-2xl shadow-emerald-500/20" 
                          : "hover:bg-white/5 text-muted-foreground"
                      )}
                    >
                      {p}
                    </Button>
                  );
                }
                if (p === 2 || p === pagination.totalPages - 1) {
                  return <span key={p} className="text-muted-foreground/20">...</span>;
                }
                return null;
              })}
            </div>

            <Button
              variant="ghost"
              onClick={() => setPage(p => Math.min(pagination.totalPages, p + 1))}
              disabled={pagination.page === pagination.totalPages}
              className="h-14 px-8 rounded-2xl bg-white/5 border border-white/10 hover:bg-emerald-500/10 hover:text-emerald-500 disabled:opacity-20 text-[10px] font-black uppercase tracking-widest transition-all"
            >
              Next Sector
            </Button>
          </div>
        </div>
      )}

      {/* Assessment Configuration Modal */}
      <ExamForm 
        open={isModalOpen} 
        onOpenChange={setIsModalOpen} 
        onSubmit={handleFormSubmit}
        initialData={selectedExam}
        isLoading={createExam.isPending || updateExam.isPending}
      />
    </div>
  );
}
