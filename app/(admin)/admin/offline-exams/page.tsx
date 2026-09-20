'use client';

import { useState, useRef } from 'react';
import { useExams } from '@/hooks/api/use-exams';
import { Exam } from '@/types/exam';
import { 
  ShieldCheck,
  ChevronRight,
  Printer,
  UploadCloud,
  FileText,
  Clock,
  Calendar,
  Layout,
  Activity,
  CheckCircle2,
  BookOpen,
  LayoutGrid,
  Zap,
  AlertTriangle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useDebounce } from '@/hooks/use-debounce';
import { useCourses } from '@/hooks/api/use-courses';
import { useBatches } from '@/hooks/api/use-batches';
import { MatrixFilter, FilterField } from '@/components/shared/matrix-filter';
import { MatrixPagination } from '@/components/shared/matrix-pagination';
import { useReactToPrint } from 'react-to-print';
import { OMRSheetGenerator } from '@/modules/exam/components/omr-sheet-generator';
import { QuestionPaperGenerator } from '@/modules/exam/components/question-paper-generator';
import { ExamService } from '@/services/exam-service';
import { BulkUploadModal } from '@/modules/result/components/bulk-upload-modal';
import { OfflineEntryModal } from '@/modules/result/components/offline-entry-modal';
import { OmrScanModal } from '@/modules/exam/components/omr-scan-modal';
import { BulkOmrScanner } from '@/modules/exam/components/bulk-omr-scanner';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator
} from '@/components/ui/dropdown-menu';

export default function OfflineExamsPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [courseId, setCourseId] = useState<string>('all');
  const [batchId, setBatchId] = useState<string>('all');
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(searchTerm, 500);

  const { courses } = useCourses();
  const { batches } = useBatches();

  const { exams, pagination, isLoading } = useExams({ 
    page, 
    limit: 10,
    search: debouncedSearch,
    course: courseId === 'all' ? undefined : courseId,
    batch: batchId === 'all' ? undefined : batchId
  });

  // Modal States
  const [selectedExam, setSelectedExam] = useState<Exam | null>(null);
  const [isOfflineModalOpen, setIsOfflineModalOpen] = useState(false);
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
  const [isOmrScanModalOpen, setIsOmrScanModalOpen] = useState(false);
  const [isBulkScanModalOpen, setIsBulkScanModalOpen] = useState(false);
  
  // Print Refs
  const [numberOfSets, setNumberOfSets] = useState(4);
  const printRef = useRef<HTMLDivElement>(null);
  const questionPaperPrintRef = useRef<HTMLDivElement>(null);

  const handlePrintQuestionPaper = useReactToPrint({
    contentRef: questionPaperPrintRef,
    documentTitle: `Question_Papers_Exam_${selectedExam?._id}`,
    pageStyle: `@page { size: A4 portrait; margin: 0; } body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }`,
  });

  const triggerPrintOMR = async (exam: Exam) => {
    try {
      const fullExam = await ExamService.getById(exam._id);
      setSelectedExam(fullExam);
      setTimeout(() => {
        if (printRef.current) {
          const printWindow = window.open('', '_blank');
          if (printWindow) {
            printWindow.document.write(`
              <!DOCTYPE html>
              <html>
                <head>
                  <title>OMR_Sheets_Exam_${fullExam._id}</title>
                  <link href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@300;400;500;600;700&family=Noto+Sans+Bengali:wght@100..900&display=swap" rel="stylesheet">
                  <style>
                    @page { size: 297mm 210mm landscape; margin: 0; }
                    body { margin: 0; padding: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; background: white; }
                  </style>
                </head>
                <body>
                  ${printRef.current.outerHTML}
                </body>
              </html>
            `);
            printWindow.document.close();
            printWindow.focus();
            setTimeout(() => {
              printWindow.print();
              printWindow.close();
            }, 500);
          }
        }
      }, 100);
    } catch (e) {
      console.error(e);
    }
  };

  const triggerPrintQuestionPaper = async (exam: Exam) => {
    try {
      const fullExam = await ExamService.getById(exam._id);
      setSelectedExam(fullExam);
      setTimeout(() => {
        if (questionPaperPrintRef.current) handlePrintQuestionPaper();
      }, 100);
    } catch (e) {
      console.error(e);
    }
  };

  const openSingleEntry = async (exam: Exam) => {
    try {
      const fullExam = await ExamService.getById(exam._id);
      setSelectedExam(fullExam);
      setIsOfflineModalOpen(true);
    } catch (e) {
      console.error(e);
    }
  };

  const openBulkUpload = async (exam: Exam) => {
    try {
      const fullExam = await ExamService.getById(exam._id);
      setSelectedExam(fullExam);
      setIsBulkModalOpen(true);
    } catch (e) {
      console.error(e);
    }
  };

  const openOmrScan = async (exam: Exam) => {
    try {
      const fullExam = await ExamService.getById(exam._id);
      setSelectedExam(fullExam);
      setIsOmrScanModalOpen(true);
    } catch (e) {
      console.error(e);
    }
  };

  const openBulkScan = async (exam: Exam) => {
    try {
      const fullExam = await ExamService.getById(exam._id);
      setSelectedExam(fullExam);
      setIsBulkScanModalOpen(true);
    } catch (e) {
      console.error(e);
    }
  };

  const examFilterFields: FilterField[] = [
    {
      id: 'courseId',
      label: 'Curriculum',
      type: 'select',
      icon: BookOpen,
      options: courses?.map((c: any) => ({ label: c.title, value: c._id })) || []
    },
    {
      id: 'batchId',
      label: 'Batch',
      type: 'select',
      icon: LayoutGrid,
      options: batches?.filter((b: any) => courseId === 'all' || (b.course?._id || b.course) === courseId).map((b: any) => ({ label: b.name, value: b._id })) || []
    }
  ];

  const handleFilterChange = (newFilters: Record<string, any>) => {
    if (newFilters.search !== undefined) setSearchTerm(newFilters.search);
    if (newFilters.courseId !== undefined) setCourseId(newFilters.courseId);
    if (newFilters.batchId !== undefined) setBatchId(newFilters.batchId);
    setPage(1);
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b border-border/50 pb-8">
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-brand-500">
             <ShieldCheck className="h-4 w-4" />
             <span className="text-[10px] font-black uppercase tracking-[0.3em]">Exams</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-black tracking-tighter uppercase italic leading-none">
            Offline <span className="text-brand-500 not-italic">Exams</span>
          </h1>
          <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground uppercase tracking-widest bg-muted/50 py-1 px-3 rounded-full border border-border/50 w-fit">
            Exams <ChevronRight className="h-3 w-3" /> Offline Exams
          </div>
        </div>
        
        <div className="flex flex-col items-center justify-center bg-muted/50 h-16 px-6 rounded-2xl border border-border">
           <span className="text-[8px] font-black uppercase text-muted-foreground tracking-widest mb-1">Set Count (For Print)</span>
           <input 
             type="number" 
             min={1} 
             max={8} 
             value={numberOfSets}
             onChange={(e) => setNumberOfSets(Number(e.target.value))}
             className="w-16 h-8 bg-background text-foreground text-center text-sm font-black rounded-xl border border-border outline-none focus:border-brand-500/50"
           />
        </div>
      </div>

      <MatrixFilter 
        fields={examFilterFields}
        onFilterChange={handleFilterChange}
        initialFilters={{
          search: searchTerm,
          courseId,
          batchId
        }}
        placeholder="SEARCH EXAMS..."
      />

      <div className="rounded-[2rem] border border-border/50 bg-background/40 backdrop-blur-xl overflow-hidden">
        {isLoading ? (
          <div className="w-full h-96 flex flex-col items-center justify-center gap-4 border border-border/50 rounded-[2rem] bg-muted/50">
            <Activity className="h-8 w-8 text-brand-500 animate-spin" />
            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground">Loading Exams...</span>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="border-border/50 hover:bg-transparent px-6">
                <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground pl-8 h-16">Exam Name</TableHead>
                <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground h-16 text-center">Course / Batch</TableHead>
                <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground pr-8 h-16 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {exams.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={3} className="h-64 text-center border-border/50">
                    <div className="flex flex-col items-center justify-center gap-2 opacity-20">
                      <Layout className="h-12 w-12" />
                      <span className="text-xs font-black uppercase tracking-widest">No Exams Found</span>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                exams.map((exam: any) => (
                  <TableRow key={exam._id} className="border-border/50 hover:bg-muted/50 transition-colors h-24 group">
                    <TableCell className="pl-8">
                      <div className="flex flex-col">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-black uppercase italic tracking-tighter group-hover:text-brand-500 transition-colors">{exam.title}</span>
                          {exam.status === 'completed' && (
                            <span className="text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full bg-red-500/10 text-red-500 border border-red-500/20 flex items-center gap-1">
                              <AlertTriangle className="h-2.5 w-2.5" /> Expired
                            </span>
                          )}
                          {exam.status === 'draft' && (
                            <span className="text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-500 border border-amber-500/20">
                              Draft
                            </span>
                          )}
                          {exam.status === 'ongoing' && (
                            <span className="text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full bg-brand-500/10 text-brand-500 border border-brand-500/20">
                              Live
                            </span>
                          )}
                        </div>
                        <span className="text-[9px] font-bold text-muted-foreground/60 uppercase tracking-widest flex items-center gap-2 mt-1">
                          <Clock className="h-3 w-3" /> {exam.durationMinutes} Minutes Duration
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="inline-flex flex-col gap-1">
                        <span className="text-[10px] font-black uppercase tracking-widest text-foreground/80">{exam.course?.title}</span>
                        <div className="flex flex-wrap justify-center gap-1">
                          {exam.batches && exam.batches.length > 0
                            ? exam.batches.map((b: any) => (
                                <span key={b._id || b} className="text-[9px] font-bold uppercase text-brand-500/60 bg-brand-500/5 px-2 py-0.5 rounded-full border border-brand-500/10">
                                  {b.name || 'Batch'}
                                </span>
                              ))
                            : exam.batch?.name && (
                                <span className="text-[9px] font-bold uppercase text-brand-500/60 bg-brand-500/5 px-2 py-0.5 rounded-full border border-brand-500/10">
                                  {exam.batch.name}
                                </span>
                              )
                          }
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-right pr-8">
                      <div className="flex justify-end gap-2">
                        {/* Print Actions */}
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="outline" className="h-10 rounded-xl bg-muted/50 border-border hover:bg-muted hover:border-brand-500/30 font-black uppercase text-[9px] tracking-widest">
                              <Printer className="w-3 h-3 mr-2 text-brand-500" />
                              Print Options
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-56 bg-background border-border rounded-2xl p-2 shadow-2xl">
                            <DropdownMenuLabel className="text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground">Print Options</DropdownMenuLabel>
                            <DropdownMenuSeparator className="bg-muted/50" />
                            <DropdownMenuItem onClick={() => triggerPrintQuestionPaper(exam)} className="text-xs font-bold uppercase cursor-pointer rounded-xl py-3 focus:bg-brand-500/10 focus:text-brand-500">
                              <FileText className="mr-2 h-4 w-4" />
                              Question Paper ({numberOfSets} Sets)
                            </DropdownMenuItem>
                            {(!exam.questions || exam.questions.length === 0 || exam.questions.some((q: any) => q.type === 'mcq')) && (
                              <DropdownMenuItem onClick={() => triggerPrintOMR(exam)} className="text-xs font-bold uppercase cursor-pointer rounded-xl py-3 mt-1 focus:bg-brand-500/10 focus:text-brand-500">
                                <Printer className="mr-2 h-4 w-4" />
                                OMR Sheets
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>

                        {/* Upload Actions */}
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="outline" className="h-10 rounded-xl bg-muted/50 border-border hover:bg-muted hover:border-brand-500/30 font-black uppercase text-[9px] tracking-widest">
                              <UploadCloud className="w-3 h-3 mr-2 text-brand-500" />
                              Enter Results
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-56 bg-background border-border rounded-2xl p-2 shadow-2xl">
                            <DropdownMenuLabel className="text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground">Entry Mode</DropdownMenuLabel>
                            <DropdownMenuSeparator className="bg-muted/50" />
                            <DropdownMenuItem onClick={() => openSingleEntry(exam)} className="text-xs font-bold uppercase cursor-pointer rounded-xl py-3 focus:bg-brand-500/10 focus:text-brand-500">
                              <CheckCircle2 className="mr-2 h-4 w-4" />
                              Manual Single Entry
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => openBulkUpload(exam)} className="text-xs font-bold uppercase cursor-pointer rounded-xl py-3 mt-1 focus:bg-brand-500/10 focus:text-brand-500">
                              <UploadCloud className="mr-2 h-4 w-4" />
                              Bulk CSV Upload
                            </DropdownMenuItem>
                            {(!exam.questions || exam.questions.length === 0 || exam.questions.some((q: any) => q.type === 'mcq')) && (
                              <>
                                <DropdownMenuItem onClick={() => openOmrScan(exam)} className="text-xs font-bold uppercase cursor-pointer rounded-xl py-3 mt-1 focus:bg-brand-500/10 focus:text-brand-500">
                                  <Activity className="mr-2 h-4 w-4" />
                                  Auto-Scan OMR (Single)
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => openBulkScan(exam)} className="text-xs font-bold uppercase cursor-pointer rounded-xl py-3 mt-1 focus:bg-amber-500/10 focus:text-amber-500">
                                  <Zap className="mr-2 h-4 w-4" />
                                  Bulk Scan (Canon ADF)
                                </DropdownMenuItem>
                              </>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        )}
      </div>

      <MatrixPagination 
        page={pagination?.page || 1}
        totalPages={pagination?.totalPages || 1}
        total={pagination?.total || 0}
        onPageChange={setPage}
        label="Exams"
      />

      {/* Hidden print components rendered only when an exam is selected */}
      {selectedExam && (
        <div className="absolute opacity-0 pointer-events-none -z-50 h-[1px] w-[1px] overflow-hidden">
          <OMRSheetGenerator 
            ref={printRef}
            exam={selectedExam}
            courseTitle={selectedExam.course?.title || "Course"}
            batchName={selectedExam.batch?.name || "Batch"}
            numberOfSets={numberOfSets}
          />
          <QuestionPaperGenerator 
            ref={questionPaperPrintRef}
            exam={selectedExam}
            courseTitle={selectedExam.course?.title || "Course"}
            batchName={selectedExam.batch?.name || "Batch"}
            numberOfSets={numberOfSets}
          />
        </div>
      )}

      {selectedExam && (
        <>
          <OfflineEntryModal 
            open={isOfflineModalOpen}
            onOpenChange={setIsOfflineModalOpen}
            examId={selectedExam._id}
            totalMarks={selectedExam.totalMarks}
            existingResults={[]} // Simplified for offline mass entry page
            batchId={typeof selectedExam.batch === 'string' ? selectedExam.batch : selectedExam.batch?._id || ''}
            examTitle={selectedExam.title || 'Exam'}
          />
          <BulkUploadModal 
            open={isBulkModalOpen}
            onOpenChange={setIsBulkModalOpen}
            examId={selectedExam._id}
            isMCQ={!selectedExam.questions || selectedExam.questions.length === 0 || selectedExam.questions.some((q: any) => q.type === 'mcq')}
            onSuccess={() => {
               // Usually would trigger a toast or navigate to results page
               window.location.reload();
            }}
          />
          <OmrScanModal 
            open={isOmrScanModalOpen}
            onOpenChange={setIsOmrScanModalOpen}
            examId={selectedExam._id}
            examTitle={selectedExam.title || 'Exam'}
          />
          <BulkOmrScanner 
            open={isBulkScanModalOpen}
            onOpenChange={setIsBulkScanModalOpen}
            examId={selectedExam._id}
            examTitle={selectedExam.title || 'Exam'}
          />
        </>
      )}
    </div>
  );
}
