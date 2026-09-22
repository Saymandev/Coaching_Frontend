'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { 
  GraduationCap, 
  Plus, 
  ChevronRight, 
  ArrowLeft,
  Trophy,
  Zap,
  Target,
  FileText
} from 'lucide-react';
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ExamService } from '@/services/exam-service';
import { BatchService } from '@/services/batch-service';
import { ExamTable } from '@/modules/exam/components/exam-table';
import { ExamForm } from '@/modules/exam/components/exam-form';
import { Exam } from '@/types/exam';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export default function BatchExamsPage() {
  const params = useParams();
  const batchId = params.id as string;
  const router = useRouter();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [editingExam, setEditingExam] = useState<Exam | undefined>(undefined);

  // Fetch batch details
  const { data: batch, isLoading: isBatchLoading } = useQuery({
    queryKey: ['batch', batchId],
    queryFn: () => BatchService.getById(batchId),
    enabled: !!batchId
  });

  // Fetch exams for this batch
  const { data: examsResult, isLoading: isExamsLoading } = useQuery({
    queryKey: ['batch-exams', batchId, page],
    queryFn: () => ExamService.getAll({ batch: batchId, page, limit: 12 }),
    enabled: !!batchId
  });

  const exams = examsResult?.data || [];
  const pagination = examsResult ? {
    total: examsResult.total,
    page: examsResult.page,
    limit: examsResult.limit,
    totalPages: examsResult.totalPages
  } : null;

  const createMutation = useMutation({
    mutationFn: (data: any) => ExamService.create({ ...data, batch: batchId, course: batch?.course?._id }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['batch-exams', batchId] });
      setIsFormOpen(false);
      toast({ title: "Examination Deployed", description: "The assessment node has been successfully synchronized." });
    }
  });

  const updateMutation = useMutation({
    mutationFn: (data: any) => ExamService.update(editingExam!._id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['batch-exams', batchId] });
      setIsFormOpen(false);
      setEditingExam(undefined);
      toast({ title: "Assessment Calibrated", description: "Exam parameters have been successfully updated." });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => ExamService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['batch-exams', batchId] });
      toast({ title: "Node Decommissioned", description: "Assessment has been purged from the active matrix." });
    }
  });

  const [isFetchingExamId, setIsFetchingExamId] = useState<string | null>(null);

  const handleEdit = async (exam: Exam) => {
    try {
      setIsFetchingExamId(exam._id);
      const fullExam = await ExamService.getById(exam._id);
      setEditingExam(fullExam);
      setIsFormOpen(true);
    } catch (e) {
      console.error('Failed to fetch full exam details', e);
      setEditingExam(exam);
      setIsFormOpen(true);
    } finally {
      setIsFetchingExamId(null);
    }
  };

  const handleDelete = (id: string) => {
    if (confirm("Confirm assessment decommission? This action is irreversible.")) {
      deleteMutation.mutate(id);
    }
  };

  const isLoading = isBatchLoading || isExamsLoading;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Navigation HUD */}
      <div className="flex items-center justify-between">
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={() => router.back()}
          className="hover:bg-muted/50 text-muted-foreground hover:text-foreground transition-all gap-2 -ml-2"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Intelligence Matrix
        </Button>
        <Badge className="bg-amber-500/10 text-amber-500 border-amber-500/20 font-black text-[8px] tracking-[0.2em] px-4 py-1 rounded-full uppercase italic">
           High Stakes Protocol: Verified Mentors Only
        </Badge>
      </div>

      {/* Header HUD */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-amber-500">
             <GraduationCap className="h-4 w-4" />
             <span className="text-[10px] font-black uppercase tracking-[0.3em]">Institutional Evaluation BATCH</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-black tracking-tighter uppercase italic leading-none">
            {batch?.name}  <span className="text-amber-500 not-italic text-2xl md:text-4xl">Assessment Hub</span>
          </h1>
          <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground uppercase tracking-widest bg-muted/50 py-1 px-3 rounded-full border border-border/50 w-fit">
            Academic Threshold <ChevronRight className="h-3 w-3" /> Examination Matrix
          </div>
        </div>

        <Button 
          onClick={() => {
            setEditingExam(undefined);
            setIsFormOpen(true);
          }}
          className="h-14 px-8 rounded-2xl bg-amber-500 hover:bg-amber-600 text-black text-[10px] font-black uppercase tracking-[0.3em] transition-all gap-3 shadow-xl shadow-amber-500/20"
        >
           Forge New Assessment <Plus className="h-4 w-4" />
        </Button>
      </div>

      {/* Analytics Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         <Card className="bg-card border-border/50 rounded-[2rem] p-8 space-y-4 group hover:border-amber-500/30 transition-all duration-500">
            <div className="flex items-center justify-between">
               <div className="h-12 w-12 rounded-2xl bg-amber-500/10 flex items-center justify-center border border-amber-500/20">
                  <FileText className="h-6 w-6 text-amber-500" />
               </div>
            </div>
            <div className="space-y-1">
               <span className="text-[8px] font-black text-muted-foreground uppercase tracking-widest">Active Thresholds</span>
               <h3 className="text-3xl font-black italic tracking-tighter">{exams.length} Assessments</h3>
            </div>
         </Card>

         <Card className="bg-card border-border/50 rounded-[2rem] p-8 space-y-4 group hover:border-brand-500/30 transition-all duration-500">
            <div className="flex items-center justify-between">
               <div className="h-12 w-12 rounded-2xl bg-brand-500/10 flex items-center justify-center border border-brand-500/20">
                  <Trophy className="h-6 w-6 text-brand-500" />
               </div>
            </div>
            <div className="space-y-1">
               <span className="text-[8px] font-black text-muted-foreground uppercase tracking-widest">Global Participation</span>
               <h3 className="text-3xl font-black italic tracking-tighter">Verified</h3>
            </div>
         </Card>

         <Card className="bg-card border-border/50 rounded-[2rem] p-8 space-y-4 group hover:border-blue-500/30 transition-all duration-500">
            <div className="flex items-center justify-between">
               <div className="h-12 w-12 rounded-2xl bg-blue-500/10 flex items-center justify-center border border-blue-500/20">
                  <Zap className="h-6 w-6 text-blue-500" />
               </div>
            </div>
            <div className="space-y-1">
               <span className="text-[8px] font-black text-muted-foreground uppercase tracking-widest">Sync Status</span>
               <h3 className="text-3xl font-black italic tracking-tighter">High Sync</h3>
            </div>
         </Card>
      </div>

      {/* Main Terminal Grid */}
      <div className="animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-300">
        <div className="bg-background/40 backdrop-blur-xl border border-border/50 rounded-[2rem] overflow-hidden shadow-2xl relative z-10">
          <ExamTable 
            exams={exams || []}
            isLoading={isLoading}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onViewResults={(examId) => router.push(`/teacher/batches/${batchId}/exams/${examId}/results`)}
            isDeletingId={deleteMutation.isPending ? 'pending' : undefined}
            isFetchingExamId={isFetchingExamId}
          />
        </div>

        {/* Tactical Pagination HUD */}
        {pagination && pagination.totalPages > 1 && (
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 pt-10 border-t border-border/50">
            <div className="flex items-center gap-4 text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground/30 bg-muted/50 px-6 py-3 rounded-full border border-border/50">
              Evaluation BATCH <span className="text-amber-500">{pagination.page}</span> / {pagination.totalPages} 
              <span className="mx-3 opacity-20">|</span> 
              Total Arrays: <span className="text-amber-500">{pagination.total}</span>
            </div>
            
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                onClick={() => {
                  setPage(p => Math.max(1, p - 1));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                disabled={pagination.page === 1}
                className="h-14 px-8 rounded-2xl bg-muted/50 border border-border hover:bg-amber-500/10 hover:text-amber-500 disabled:opacity-20 text-[10px] font-black uppercase tracking-widest transition-all"
              >
                Previous BATCH
              </Button>
              
              <div className="flex items-center gap-2">
                {[...Array(pagination.totalPages)].map((_, i) => {
                  const p = i + 1;
                  if (p === 1 || p === pagination.totalPages || (p >= pagination.page - 1 && p <= pagination.page + 1)) {
                    return (
                      <Button
                        key={p}
                        variant="ghost"
                        onClick={() => {
                          setPage(p);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className={cn(
                          "h-14 w-14 rounded-2xl text-[10px] font-black transition-all",
                          pagination.page === p 
                            ? "bg-amber-500 text-black shadow-2xl shadow-amber-500/20" 
                            : "hover:bg-muted/50 text-muted-foreground"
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
                onClick={() => {
                  setPage(p => Math.min(pagination.totalPages, p + 1));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                disabled={pagination.page === pagination.totalPages}
                className="h-14 px-8 rounded-2xl bg-muted/50 border border-border hover:bg-amber-500/10 hover:text-amber-500 disabled:opacity-20 text-[10px] font-black uppercase tracking-widest transition-all"
              >
                Next BATCH
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Modal is mounted conditionally to ensure form state is fully wiped when closed */}
      {isFormOpen && (
        <ExamForm 
          open={isFormOpen}
          onOpenChange={(open) => {
            setIsFormOpen(open);
            if (!open) setEditingExam(undefined);
          }}
          onSubmit={(data) => editingExam ? updateMutation.mutate(data) : createMutation.mutate(data)}
          initialData={editingExam}
          isLoading={createMutation.isPending || updateMutation.isPending}
        />
      )}
    </div>
  );
}
