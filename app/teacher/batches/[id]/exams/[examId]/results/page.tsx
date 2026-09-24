'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { 
  GraduationCap, 
  ArrowLeft,
  ChevronRight, 
  Award,
  Users,
  Search,
  Filter,
  BarChart3,
  CheckCircle2,
  Clock,
  Zap,
  Activity,
  Printer,
  UploadCloud
} from 'lucide-react';
import { useRef } from 'react';
import { useReactToPrint } from 'react-to-print';
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ExamService } from '@/services/exam-service';
import { ResultService } from '@/services/result-service';
import { ResultTable } from '@/modules/result/components/result-table';
import { Result } from '@/types/result';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { OfflineEntryModal } from '@/modules/result/components/offline-entry-modal';
import { OMRSheetGenerator } from '@/modules/exam/components/omr-sheet-generator';
import { QuestionPaperGenerator } from '@/modules/exam/components/question-paper-generator';
import { BulkUploadModal } from '@/modules/result/components/bulk-upload-modal';

export default function ExamResultsPage() {
  const params = useParams();
  const batchId = params.id as string;
  const examId = params.examId as string;
  const router = useRouter();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [isOfflineModalOpen, setIsOfflineModalOpen] = useState(false);
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
  const [numberOfSets, setNumberOfSets] = useState(4);
  const printRef = useRef<HTMLDivElement>(null);
  const questionPaperPrintRef = useRef<HTMLDivElement>(null);

  const handlePrintOMR = useReactToPrint({
    contentRef: printRef,
    documentTitle: `OMR_Sheets_Exam_${examId}`,
  });

  const handlePrintQuestionPaper = useReactToPrint({
    contentRef: questionPaperPrintRef,
    documentTitle: `Question_Papers_Exam_${examId}`,
  });

  // Fetch exam details for header
  const { data: exam, isLoading: isExamLoading } = useQuery({
    queryKey: ['exam', examId],
    queryFn: () => ExamService.getById(examId),
    enabled: !!examId
  });

  // Fetch results for this exam
  const { data: results = [], isLoading: isResultsLoading, refetch } = useQuery({
    queryKey: ['exam-results', examId],
    queryFn: () => ResultService.getByExamId(examId),
    enabled: !!examId
  });

  const isLoading = isExamLoading || isResultsLoading;

  // Analytics derived from results
  const totalSubmissions = results.length;
  const passedSubmissions = results.filter(r => r.isPassed).length;
  const averageScore = totalSubmissions > 0 
    ? Math.round(results.reduce((acc, r) => acc + r.totalMarksObtained, 0) / totalSubmissions) 
    : 0;

  const filteredResults = results.filter(r => 
    r.student?.user?.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.student?.user?.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const queryClient = useQueryClient();
  const publishMutation = useMutation({
    mutationFn: (customText?: string) => ResultService.publishResultsAndSendSms(examId, undefined, customText),
    onSuccess: (data) => {
      toast({
        title: 'SMS Broadcast Complete',
        description: data.message || 'Results published and SMS sent successfully.',
      });
      queryClient.invalidateQueries({ queryKey: ['exam', examId] });
    },
    onError: (error: any) => {
      toast({
        variant: 'destructive',
        title: 'Broadcast Failed',
        description: error.response?.data?.message || 'Failed to send SMS notifications.',
      });
    }
  });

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
          <ArrowLeft className="h-4 w-4" /> Back to Assessment Hub
        </Button>
        <Badge className="bg-brand-500/10 text-brand-500 border-brand-500/20 font-black text-[8px] tracking-[0.2em] px-4 py-1 rounded-full uppercase italic">
           Performance Analytics Mode
        </Badge>
      </div>

      {/* Header HUD */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-brand-500">
             <BarChart3 className="h-4 w-4" />
             <span className="text-[10px] font-black uppercase tracking-[0.3em]">Institutional Analytics: Exam Performance</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-black tracking-tighter uppercase italic leading-none">
             {isExamLoading ? <Skeleton className="h-16 w-64 bg-muted/50" /> : exam?.title}  
             <span className="text-brand-500 not-italic text-2xl md:text-4xl uppercase">Submission Ledger</span>
          </h1>
          <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground uppercase tracking-widest bg-muted/50 py-1 px-3 rounded-full border border-border/50 w-fit">
            Academic LIST <ChevronRight className="h-3 w-3" /> Result Synchronization
          </div>
        </div>

        <div className="flex items-center gap-3">
           <Card className="bg-card border-border/50 px-6 py-4 rounded-2xl flex flex-col items-center">
              <span className="text-[8px] font-black text-muted-foreground uppercase tracking-widest">Avg. Performance</span>
              <span className="text-2xl font-black italic text-brand-500">{averageScore} XP</span>
           </Card>
           <Card className="bg-card border-border/50 px-6 py-4 rounded-2xl flex flex-col items-center">
              <span className="text-[8px] font-black text-muted-foreground uppercase tracking-widest">Pass Rate</span>
              <span className="text-2xl font-black italic text-blue-500">
                {totalSubmissions > 0 ? Math.round((passedSubmissions / totalSubmissions) * 100) : 0}%
              </span>
           </Card>
           

        </div>
      </div>

      {/* Tactical Filters */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
         <div className="relative group w-full md:w-[400px]">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-brand-500 transition-colors" />
            <input 
              placeholder="SEARCH STUDENT BY NAME OR IDENTITY..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-muted/50 border border-border focus:border-brand-500/40 rounded-2xl h-14 pl-12 pr-6 outline-none transition-all text-[9px] font-black tracking-widest placeholder:text-muted-foreground/30 uppercase"
            />
         </div>
         <div className="flex items-center gap-2">
            <Button variant="outline" className="h-14 rounded-2xl border-border bg-muted/50 text-[9px] font-black uppercase tracking-widest gap-3 px-6">
               <Filter className="h-4 w-4" /> Filter Protocols
            </Button>
            
            {(!exam?.batch || (exam.batch as any).isStudentSmsEnabled !== false || (exam.batch as any).isGuardianSmsEnabled !== false) && (
              <Button 
                onClick={() => {
                  if (window.confirm('Are you sure you want to broadcast SMS to all students in this exam? This will send their scores and ranks.')) {
                    const text = window.prompt('Optional: Enter any additional text to append to the SMS (leave blank for none):', '');
                    if (text !== null) {
                      publishMutation.mutate(text);
                    }
                  }
                }}
                disabled={publishMutation.isPending || results.length === 0}
                className="h-14 rounded-2xl bg-brand-500 hover:bg-brand-600 text-black text-[9px] font-black uppercase tracking-widest gap-3 px-6"
              >
                 <Activity className="h-4 w-4" /> {publishMutation.isPending ? 'Broadcasting...' : 'Publish & Send SMS'}
              </Button>
            )}
         </div>
      </div>

      {/* Results Matrix */}
      <div className="animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-300">
        <ResultTable 
          results={filteredResults}
          isLoading={isLoading}
          onViewDetails={(result) => {
             // Future: Open detail view or manual grading modal
             toast({ title: "Insight Module", description: "Loading detailed performance telemetry for this candidate." });
          }}
        />
      </div>

      {/* Empty State */}
      {!isLoading && filteredResults.length === 0 && (
         <div className="py-20 text-center border border-dashed border-border rounded-[3rem]">
            <Zap className="h-10 w-10 text-muted-foreground/20 mx-auto mb-4" />
            <p className="text-xs font-black uppercase tracking-widest text-muted-foreground/40">No submission artifacts detected in this assessment node</p>
         </div>
      )}

    </div>
  );
}
