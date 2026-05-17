'use client';

import { useState } from 'react';
import { useExams } from '@/hooks/api/use-exams';
import { useResults } from '@/hooks/api/use-results';
import { ResultTable } from '@/modules/result/components/result-table';
import { Result } from '@/types/result';
import { ResultService } from '@/services/result-service';
import { MathRenderer } from '@/components/ui/math-renderer';
import { 
  Plus, 
  Search, 
  ChevronRight,
  ShieldCheck,
  Award,
  BarChart3,
  Calendar as CalendarIcon,
  Clock,
  User as UserIcon,
  Activity,
  ArrowLeft,
  Loader2,
  BookOpen,
  LayoutGrid,
  FileText,
  Printer,
  UploadCloud,
  CheckCircle2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription 
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useDebounce } from '@/hooks/use-debounce';
import { useCourses } from '@/hooks/api/use-courses';
import { useBatches } from '@/hooks/api/use-batches';
import { useToast } from '@/hooks/use-toast';
import { MatrixFilter, FilterField } from '@/components/shared/matrix-filter';
import { MatrixPagination } from '@/components/shared/matrix-pagination';
import { useRef } from 'react';
import { useReactToPrint } from 'react-to-print';
import { OMRSheetGenerator } from '@/modules/exam/components/omr-sheet-generator';
import { QuestionPaperGenerator } from '@/modules/exam/components/question-paper-generator';
import { BulkUploadModal } from '@/modules/result/components/bulk-upload-modal';
import { OfflineEntryModal } from '@/modules/result/components/offline-entry-modal';

export default function ResultsPage() {
  const [selectedExamId, setSelectedExamId] = useState<string | null>(null);
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [selectedBatchId, setSelectedBatchId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(searchTerm, 500);

  const { toast } = useToast();
  const [isPrintingNoticeBoard, setIsPrintingNoticeBoard] = useState(false);

  const [selectedResult, setSelectedResult] = useState<Result | null>(null);
  const [fullResult, setFullResult] = useState<any>(null);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [editMarks, setEditMarks] = useState<Record<string, { marks: number; feedback: string }>>({});

  const [isOfflineModalOpen, setIsOfflineModalOpen] = useState(false);
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
  const [numberOfSets, setNumberOfSets] = useState(4);
  const printRef = useRef<HTMLDivElement>(null);
  const questionPaperPrintRef = useRef<HTMLDivElement>(null);

  const handlePrintOMR = useReactToPrint({
    contentRef: printRef,
    documentTitle: `OMR_Sheets_Exam_${selectedExamId}`,
  });

  const handlePrintQuestionPaper = useReactToPrint({
    contentRef: questionPaperPrintRef,
    documentTitle: `Question_Papers_Exam_${selectedExamId}`,
  });

  const { courses } = useCourses();
  const { batches } = useBatches();
  const { exams, isLoading: isExamsLoading } = useExams();

  const selectedExam = exams?.find((e: any) => e._id === selectedExamId);

  const handlePrintNoticeBoard = async () => {
    if (!selectedExamId) return;
    setIsPrintingNoticeBoard(true);
    try {
      const allResults = await ResultService.getByExamId(selectedExamId);
      
      if (!allResults || allResults.length === 0) {
        toast({
          title: "No Results Found",
          description: "There are no student results recorded for this exam yet.",
          variant: "destructive"
        });
        return;
      }

      const sortedResults = [...allResults].sort((a: any, b: any) => {
        const scoreA = a.totalMarksObtained ?? 0;
        const scoreB = b.totalMarksObtained ?? 0;
        if (scoreB !== scoreA) {
          return scoreB - scoreA;
        }
        const correctA = a.totalCorrect ?? 0;
        const correctB = b.totalCorrect ?? 0;
        if (correctB !== correctA) {
          return correctB - correctA;
        }
        return (a.student?.omrRoll || '').localeCompare(b.student?.omrRoll || '');
      });

      const printWindow = window.open('', '_blank');
      if (printWindow) {
        const examTitle = selectedExam?.title || "Academic Examination";
        const totalMarks = selectedExam?.totalMarks || 100;
        const examDate = selectedExam?.createdAt ? new Date(selectedExam.createdAt).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        }) : new Date().toLocaleDateString();

        const examBatch = selectedExam?.batch?.name ||
                          ((sortedResults[0]?.student as any)?.batch && typeof (sortedResults[0].student as any).batch === 'object' ? (sortedResults[0].student as any).batch.name : null) ||
                          (sortedResults[0]?.student as any)?.batch ||
                          "General Batch";

        const avgScore = (sortedResults.reduce((acc: number, r: any) => acc + (r.totalMarksObtained ?? 0), 0) / sortedResults.length).toFixed(2);
        const highestScore = sortedResults.length > 0
          ? Math.max(...sortedResults.map((r: any) => r.totalMarksObtained ?? 0))
          : 0;
        const passCount = sortedResults.filter((r: any) => r.isPassed).length;
        const passRate = ((passCount / sortedResults.length) * 100).toFixed(0);

        const rowsHtml = sortedResults.map((res: any, index: number) => {
          const rank = index + 1;
          const name = res.student?.user?.fullName || "N/A";
          const omrRoll = res.student?.omrRoll || "N/A";
          const studentId = res.student?.studentId || "N/A";
          const batchName = selectedExam?.batch?.name || res.student?.batch?.name || "N/A";
          const correct = res.totalCorrect ?? 0;
          const wrong = res.totalWrong ?? 0;
          const penalty = res.totalNegativeMarks ?? 0;
          const score = res.totalMarksObtained ?? 0;
          const status = res.isPassed ? "PASSED" : "FAILED";
          const statusClass = res.isPassed ? "pass" : "fail";

          return `
            <tr>
              <td style="text-align: center; font-weight: 800;">${rank}</td>
              <td style="text-align: center; font-weight: 700; font-family: monospace; letter-spacing: 0.5px;">${omrRoll}</td>
              <td style="text-align: center; font-family: monospace;">${studentId}</td>
              <td style="font-weight: 600; text-transform: uppercase;">${name}</td>
              <td style="text-align: center; font-weight: 500;">${batchName}</td>
              <td style="text-align: center; color: #15803d; font-weight: bold;">${correct}</td>
              <td style="text-align: center; color: #b91c1c;">${wrong}</td>
              <td style="text-align: center; color: #b91c1c;">${penalty > 0 ? `-${penalty}` : '0'}</td>
              <td style="text-align: center; font-weight: 800; font-size: 1.1em; background-color: #f8fafc;">${score}</td>
              <td style="text-align: center;"><span class="badge ${statusClass}">${status}</span></td>
            </tr>
          `;
        }).join('');

        printWindow.document.write(`
          <!DOCTYPE html>
          <html>
            <head>
              <title>Board_Result_${examTitle.replace(/\s+/g, '_')}</title>
              <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&display=swap" rel="stylesheet">
              <style>
                @page {
                  size: A4 portrait;
                  margin: 15mm 15mm 20mm 15mm;
                }
                body {
                  font-family: 'Outfit', sans-serif;
                  color: #0f172a;
                  margin: 0;
                  padding: 0;
                  -webkit-print-color-adjust: exact;
                  print-color-adjust: exact;
                  background-color: #ffffff;
                }
                .container {
                  width: 100%;
                }
                .header-wrapper {
                  border-bottom: 3px double #0284c7;
                  padding-bottom: 15px;
                  margin-bottom: 25px;
                  text-align: center;
                }
                .institution-title {
                  font-size: 26px;
                  font-weight: 900;
                  text-transform: uppercase;
                  letter-spacing: 1.5px;
                  margin: 0 0 5px 0;
                  color: #0369a1;
                }
                .institution-subtitle {
                  font-size: 11px;
                  font-weight: 700;
                  text-transform: uppercase;
                  letter-spacing: 3px;
                  color: #64748b;
                  margin: 0 0 15px 0;
                }
                .board-title {
                  display: inline-block;
                  background-color: #0f172a;
                  color: #ffffff;
                  font-size: 14px;
                  font-weight: 800;
                  text-transform: uppercase;
                  letter-spacing: 2px;
                  padding: 6px 20px;
                  border-radius: 4px;
                  margin-top: 5px;
                }
                .metadata-grid {
                  display: grid;
                  grid-template-columns: 2fr 1fr;
                  gap: 20px;
                  margin-bottom: 25px;
                }
                .meta-box {
                  border: 1px solid #e2e8f0;
                  border-radius: 8px;
                  padding: 15px;
                  background-color: #f8fafc;
                }
                .meta-row {
                  display: flex;
                  justify-content: space-between;
                  margin-bottom: 8px;
                  font-size: 13px;
                }
                .meta-row:last-child {
                  margin-bottom: 0;
                }
                .meta-label {
                  font-weight: 500;
                  color: #475569;
                }
                .meta-val {
                  font-weight: 700;
                  color: #0f172a;
                }
                .exam-title-display {
                  font-size: 18px;
                  font-weight: 800;
                  text-transform: uppercase;
                  color: #0369a1;
                  margin: 0 0 10px 0;
                }
                .stat-grid {
                  display: grid;
                  grid-template-columns: repeat(3, 1fr);
                  gap: 10px;
                }
                .stat-box {
                  border: 1px solid #e2e8f0;
                  border-radius: 8px;
                  padding: 10px;
                  text-align: center;
                  background-color: #f8fafc;
                }
                .stat-label {
                  font-size: 9px;
                  font-weight: 800;
                  text-transform: uppercase;
                  color: #64748b;
                  letter-spacing: 1px;
                  margin-bottom: 4px;
                }
                .stat-val {
                  font-size: 18px;
                  font-weight: 900;
                  color: #0369a1;
                }
                .result-table {
                  width: 100%;
                  border-collapse: collapse;
                  margin-top: 10px;
                  font-size: 12px;
                }
                .result-table th {
                  background-color: #0f172a;
                  color: #ffffff;
                  font-weight: 800;
                  text-transform: uppercase;
                  letter-spacing: 0.5px;
                  padding: 10px 8px;
                  border: 1px solid #0f172a;
                  font-size: 10px;
                }
                .result-table td {
                  padding: 10px 8px;
                  border: 1px solid #e2e8f0;
                }
                .result-table tr:nth-child(even) {
                  background-color: #f8fafc;
                }
                .badge {
                  display: inline-block;
                  font-weight: 800;
                  font-size: 9px;
                  padding: 3px 8px;
                  border-radius: 4px;
                  text-transform: uppercase;
                  letter-spacing: 0.5px;
                }
                .badge.pass {
                  background-color: #dcfce7;
                  color: #166534;
                  border: 1px solid #bbf7d0;
                }
                .badge.fail {
                  background-color: #fee2e2;
                  color: #991b1b;
                  border: 1px solid #fecaca;
                }
                .footer {
                  margin-top: 60px;
                  display: flex;
                  justify-content: space-between;
                  font-size: 12px;
                }
                .signature-box {
                  width: 200px;
                  text-align: center;
                  border-top: 1px solid #0f172a;
                  padding-top: 8px;
                  font-weight: 700;
                  text-transform: uppercase;
                  color: #475569;
                  font-size: 10px;
                  letter-spacing: 1px;
                }
              </style>
            </head>
            <body>
              <div class="container">
                <div class="header-wrapper">
                  <h1 class="institution-title">Zahid Coaching Academy</h1>
                  <p class="institution-subtitle">Pioneering Academic Excellence & Career Building</p>
                  <div class="board-title">OFFICIAL PUBLICATION BOARD</div>
                </div>

                <div class="metadata-grid">
                  <div class="meta-box">
                    <h2 class="exam-title-display">${examTitle}</h2>
                    <div class="meta-row">
                      <span class="meta-label">Curriculum / Class:</span>
                      <span class="meta-val">${selectedExam?.course?.title || "General Curriculum"}</span>
                    </div>
                    <div class="meta-row">
                      <span class="meta-label">Batch:</span>
                      <span class="meta-val">${examBatch}</span>
                    </div>
                    <div class="meta-row">
                      <span class="meta-label">Exam Date:</span>
                      <span class="meta-val">${examDate}</span>
                    </div>
                    <div class="meta-row">
                      <span class="meta-label">Total Marks:</span>
                      <span class="meta-val">${totalMarks} Points</span>
                    </div>
                  </div>
                  
                  <div class="meta-box" style="display: flex; flex-direction: column; justify-content: space-between;">
                    <div class="stat-grid">
                      <div class="stat-box">
                        <div class="stat-label">Highest</div>
                        <div class="stat-val">${highestScore}</div>
                      </div>
                      <div class="stat-box">
                        <div class="stat-label">Average</div>
                        <div class="stat-val" style="font-size: 14px; padding-top: 3px;">${avgScore}</div>
                      </div>
                      <div class="stat-box">
                        <div class="stat-label">Pass %</div>
                        <div class="stat-val">${passRate}%</div>
                      </div>
                    </div>
                    <div class="meta-row" style="margin-top: 15px; border-top: 1px solid #e2e8f0; padding-top: 8px;">
                      <span class="meta-label" style="font-size: 11px; font-weight: bold; text-transform: uppercase;">Total Examinees:</span>
                      <span class="meta-val" style="font-size: 14px;">${sortedResults.length}</span>
                    </div>
                  </div>
                </div>

                <table class="result-table">
                  <thead>
                    <tr>
                      <th style="width: 60px;">Merit</th>
                      <th style="width: 90px;">OMR Roll</th>
                      <th style="width: 100px;">Student ID</th>
                      <th>Student Name</th>
                      <th>Batch</th>
                      <th style="width: 60px;">Right</th>
                      <th style="width: 60px;">Wrong</th>
                      <th style="width: 60px;">Penalty</th>
                      <th style="width: 80px;">Score</th>
                      <th style="width: 100px;">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${rowsHtml}
                  </tbody>
                </table>

                <div class="footer">
                  <div class="signature-box" style="border-top: none;">
                    Date of Publication: ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                  </div>
                  <div class="signature-box">
                    Academic Director
                  </div>
                </div>
              </div>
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
    } catch (err: any) {
      console.error(err);
      toast({
        title: "Print Failed",
        description: err.message || "An error occurred compiling the publication board sheet.",
        variant: "destructive"
      });
    } finally {
      setIsPrintingNoticeBoard(false);
    }
  };
  const { results, pagination, isLoading: isResultsLoading, gradeResult } = useResults({
    page,
    limit: 10,
    examId: selectedExamId || undefined,
    courseId: selectedCourseId || undefined,
    batchId: selectedBatchId || undefined,
    search: debouncedSearch
  });



  const resultFilterFields: FilterField[] = [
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
      options: batches?.filter((b: any) => !selectedCourseId || (b.course?._id || b.course) === selectedCourseId).map((b: any) => ({ label: b.name, value: b._id })) || []
    },
    {
      id: 'examId',
      label: 'Examination',
      type: 'select',
      icon: FileText,
      options: exams?.map((e: any) => ({ label: e.title, value: e._id })) || []
    }
  ];

  const handleFilterChange = (newFilters: Record<string, any>) => {
    if (newFilters.search !== undefined) setSearchTerm(newFilters.search);
    if (newFilters.courseId !== undefined) setSelectedCourseId(newFilters.courseId);
    if (newFilters.batchId !== undefined) setSelectedBatchId(newFilters.batchId);
    if (newFilters.examId !== undefined) setSelectedExamId(newFilters.examId);
    setPage(1);
  };

  const handleViewDetails = async (result: Result) => {
    setSelectedResult(result);
    setIsDetailOpen(true);
    setIsLoadingDetail(true);
    try {
      const full = await ResultService.getById(result._id);
      setFullResult(full);
      const initialMarks: Record<string, { marks: number; feedback: string }> = {};
      (full.answers || []).forEach((ans: any) => {
        initialMarks[ans.questionId] = {
          marks: ans.marksObtained,
          feedback: ans.teacherFeedback || ''
        };
      });
      setEditMarks(initialMarks);
    } catch (e) {
      console.error('Failed to fetch result details:', e);
      // Fallback to list data
      setFullResult(result);
      const initialMarks: Record<string, { marks: number; feedback: string }> = {};
      result.answers.forEach(ans => {
        initialMarks[ans.questionId] = {
          marks: ans.marksObtained,
          feedback: ans.teacherFeedback || ''
        };
      });
      setEditMarks(initialMarks);
    } finally {
      setIsLoadingDetail(false);
    }
  };

  const handleUpdateMark = (questionId: string, marks: number) => {
    setEditMarks(prev => ({
      ...prev,
      [questionId]: { ...prev[questionId], marks }
    }));
  };

  const handleUpdateFeedback = (questionId: string, feedback: string) => {
    setEditMarks(prev => ({
      ...prev,
      [questionId]: { ...prev[questionId], feedback }
    }));
  };

  const handleSubmitAssessment = async () => {
    if (!selectedResult) return;
    const data = {
      answers: Object.entries(editMarks).map(([questionId, { marks, feedback }]) => ({
        questionId,
        marks,
        feedback
      }))
    };
    try {
      await gradeResult.mutateAsync({ id: selectedResult._id, data });
      setIsDetailOpen(false);
    } catch (error) {}
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b border-white/5 pb-8">
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-emerald-500">
             <ShieldCheck className="h-4 w-4" />
             <span className="text-[10px] font-black uppercase tracking-[0.3em]">Institutional Sector: Evaluations</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-black tracking-tighter uppercase italic leading-none">
            Result <br/> <span className="text-emerald-500 not-italic">Matrix</span>
          </h1>
          <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground uppercase tracking-widest bg-white/5 py-1 px-3 rounded-full border border-white/5 w-fit">
            Evaluation Hub <ChevronRight className="h-3 w-3" /> Performance Analytics
          </div>
        </div>
        {selectedExamId && (
          <Button
            onClick={handlePrintNoticeBoard}
            disabled={isPrintingNoticeBoard}
            className="h-12 px-6 rounded-2xl bg-emerald-500 text-black hover:bg-emerald-400 font-black uppercase text-[10px] tracking-widest flex items-center gap-2 shadow-lg shadow-emerald-500/20"
          >
            {isPrintingNoticeBoard ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Printer className="w-4 h-4" />
            )}
            Board Publication Print
          </Button>
        )}
      </div>

      <MatrixFilter 
        fields={resultFilterFields}
        onFilterChange={handleFilterChange}
        initialFilters={{
          search: searchTerm,
          courseId: selectedCourseId,
          batchId: selectedBatchId,
          examId: selectedExamId
        }}
        placeholder="SCAN PERFORMANCE ANALYTICS..."
      />

      {results.length === 0 && !isResultsLoading ? (
        <div className="h-96 flex flex-col items-center justify-center border border-dashed border-white/5 rounded-[3rem] bg-white/[0.01] gap-6 text-center px-8">
           <div className="h-20 w-20 rounded-full bg-emerald-500/5 flex items-center justify-center border border-emerald-500/10">
              <BarChart3 className="h-8 w-8 text-emerald-500/40" />
           </div>
           <div className="space-y-2">
              <h3 className="text-xl font-black uppercase italic tracking-tight">Analytical Idle Mode</h3>
              <p className="max-w-md text-xs font-bold text-muted-foreground/60 leading-relaxed uppercase tracking-widest">
                Configure the matrix filters to synchronize performance telemetry and student score distributions.
              </p>
           </div>
        </div>
      ) : (
        <div className="space-y-8 animate-in slide-in-from-right-8 duration-500">
           <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-8 rounded-[2.5rem] bg-emerald-500 text-black shadow-2xl shadow-emerald-500/20 flex flex-col justify-between h-48 group overflow-hidden relative">
                 <div className="absolute top-0 right-0 p-12 bg-white/10 rounded-full -m-12 group-hover:scale-110 transition-transform" />
                 <span className="text-[10px] font-bold uppercase tracking-[0.3em] opacity-60">Avg Collective Score</span>
                 <div className="flex items-end gap-2">
                    <span className="text-6xl font-black tracking-tighter italic leading-none">
                      {results.length > 0 ? (results.reduce((acc: number, r: any) => acc + r.totalMarksObtained, 0) / results.length).toFixed(1) : '0.0'}
                    </span>
                    <span className="text-xl font-black uppercase opacity-40 mb-1">Pts</span>
                 </div>
              </div>

              <div className="p-8 rounded-[2.5rem] bg-white/[0.03] border border-white/5 flex flex-col justify-between h-48">
                 <span className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground">Highest Peak</span>
                 <div className="flex items-end gap-2">
                    <span className="text-6xl font-black tracking-tighter italic leading-none text-emerald-500">
                      {results.length > 0 ? Math.max(...results.map((r: any) => r.totalMarksObtained)) : '0'}
                    </span>
                    <span className="text-xl font-black uppercase text-muted-foreground/40 mb-1">Pts</span>
                 </div>
              </div>

              <div className="p-8 rounded-[2.5rem] bg-white/[0.03] border border-white/5 flex flex-col justify-between h-48">
                 <span className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground">Qualification Rate</span>
                 <div className="flex items-end gap-2">
                    <span className="text-6xl font-black tracking-tighter italic leading-none text-white">
                      {results.length > 0 ? ((results.filter((r: any) => r.isPassed).length / results.length) * 100).toFixed(0) : '0'}%
                    </span>
                    <span className="text-xs font-black uppercase text-muted-foreground/40 mb-1 ml-2">Success Index</span>
                 </div>
              </div>
           </div>

           <div className="space-y-4">
              <div className="flex items-center justify-between px-4">
                 <h3 className="text-xs font-black uppercase tracking-[0.3em] text-emerald-500">Participation Ledger</h3>
                 <span className="text-[10px] font-bold text-muted-foreground uppercase">{results.length} Identity Signals Detected</span>
              </div>
              <ResultTable 
                results={results} 
                isLoading={isResultsLoading} 
                onViewDetails={handleViewDetails} 
              />
              
              <MatrixPagination 
                page={pagination?.page || 1}
                totalPages={pagination?.totalPages || 1}
                total={pagination?.total || 0}
                onPageChange={setPage}
                label="Results"
              />
           </div>
        </div>
      )}

      <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
        <DialogContent className="max-w-4xl bg-black border-white/10 rounded-[2.5rem] p-8 overflow-hidden h-[85vh] flex flex-col">
          <div className="absolute top-0 right-0 p-24 -m-12 bg-emerald-500/5 rounded-full blur-[100px] pointer-events-none" />
          
          <DialogHeader className="relative z-10 mb-8 pb-8 border-b border-white/5">
            <div className="flex justify-between items-start">
              <div>
                <div className="flex items-center gap-2 text-emerald-500 mb-2">
                  <UserIcon className="h-4 w-4" />
                  <span className="text-[9px] font-black uppercase tracking-[0.4em]">Sector Protocol: Personnel Evaluation</span>
                </div>
                <DialogTitle className="text-4xl font-black uppercase italic tracking-tighter leading-none">
                  {selectedResult?.student?.user?.fullName} <br/> <span className="text-emerald-500 not-italic">Scoreboard</span>
                </DialogTitle>
                <DialogDescription className="text-xs font-bold uppercase tracking-widest text-muted-foreground mt-2">
                  Analyzing performance vectors for {selectedResult?.exam?.title}
                </DialogDescription>
              </div>
              <div className="flex flex-col items-end gap-2 px-6 py-4 rounded-3xl bg-white/5 border border-white/5">
                 <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Aggregate Achievement</span>
                 <span className="text-4xl font-black italic text-emerald-500 leading-none">{selectedResult?.totalMarksObtained} <span className="text-xs opacity-40 uppercase not-italic">Pts</span></span>
              </div>
            </div>
          </DialogHeader>

           <div className="flex-1 overflow-y-auto pr-4 no-scrollbar min-h-0">
             <div className="relative z-10 space-y-6">
              {isLoadingDetail ? (
                <div className="flex flex-col items-center justify-center py-20 gap-4">
                  <Loader2 className="h-8 w-8 animate-spin text-emerald-500" />
                  <span className="text-xs font-black uppercase tracking-widest text-muted-foreground">Loading Question Data...</span>
                </div>
              ) : (fullResult || selectedResult)?.answers.map((answer: any, index: number) => {
                // Find the matching question from the exam's embedded questions
                const examQuestions = (fullResult || selectedResult)?.exam?.questions || [];
                const question = examQuestions.find((q: any) => q._id?.toString() === answer.questionId?.toString() || q._id === answer.questionId);
                return (
                <div key={index} className="p-6 rounded-3xl bg-white/[0.02] border border-white/5 space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-black uppercase tracking-widest text-emerald-500">Vector {(index+1).toString().padStart(2, '0')}</span>
                    <Badge className={answer.isCorrect ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/10" : "bg-red-500/10 text-red-500 border-red-500/10"}>
                       {answer.isCorrect ? 'VALID SIGNAL' : 'SIGNAL ERROR'}
                    </Badge>
                  </div>
                  <div className="space-y-4">
                    <div className="text-sm font-bold text-white/80 leading-relaxed">
                        <MathRenderer content={question?.questionText || `Question #${index + 1}`} />
                    </div>
                    {question?.questionImageUrl && (
                        <div className="mt-2 rounded-xl overflow-hidden border border-white/10 max-w-[200px] bg-black/50 p-2">
                           <img src={question.questionImageUrl} alt="Question" className="w-full h-auto object-contain" />
                        </div>
                    )}
                    {question?.options && question.options.length > 0 && (
                      <div className="grid grid-cols-2 gap-2">
                        {question.options.map((opt: string, oi: number) => {
                          const optionLetter = String.fromCharCode(65 + oi);
                          const isStudentChoice = answer.studentAnswer === opt || answer.studentAnswer === optionLetter;
                          const isCorrectOption = question.correctAnswer === optionLetter;
                          const isCorrectAndChosen = isStudentChoice && isCorrectOption;
                          const isWrongChoice = isStudentChoice && !isCorrectOption;
                          return (
                            <div key={oi} className={`p-3 rounded-xl border text-xs font-bold flex items-center gap-2 ${
                              isCorrectAndChosen ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400 ring-2 ring-emerald-500/40' :
                              isWrongChoice ? 'border-red-500/30 bg-red-500/5 text-red-400' : 
                              isCorrectOption ? 'border-emerald-500/30 bg-emerald-500/5 text-emerald-400' : 
                              'border-white/5 bg-black text-white/60'
                            }`}>
                              <span className={`h-5 w-5 rounded-full flex items-center justify-center text-[9px] font-black ${
                                isCorrectAndChosen ? 'bg-emerald-500 text-black' :
                                isWrongChoice ? 'bg-red-500/20 text-red-500' :
                                isCorrectOption ? 'bg-emerald-500/20 text-emerald-500' : 
                                'bg-white/5 text-white/30'
                              }`}>{optionLetter}</span>
                              <MathRenderer content={opt} />
                              {isCorrectAndChosen && <CheckCircle2 className="h-4 w-4 ml-auto text-emerald-500" />}
                              {isCorrectOption && !isStudentChoice && <CheckCircle2 className="h-3 w-3 ml-auto text-emerald-500/50" />}
                              {isWrongChoice && <span className="ml-auto text-[9px] text-red-400 font-black">✗</span>}
                            </div>
                          );
                        })}
                      </div>
                    )}
                    <div className="grid grid-cols-2 gap-4">
                       <div className="p-4 rounded-2xl bg-black border border-white/5">
                          <span className="text-[9px] font-black uppercase text-muted-foreground block mb-2">Personnel Response</span>
                          <span className="text-xs font-bold text-white line-clamp-4">{answer.studentAnswer || <span className="text-muted-foreground italic">No response</span>}</span>
                       </div>
                       <div className="p-4 rounded-2xl bg-black border border-white/5">
                          <span className="text-[9px] font-black uppercase text-muted-foreground block mb-2">Assigned Marks ({question?.marks || 0} max)</span>
                          <Input 
                            type="number"
                            value={editMarks[answer.questionId]?.marks || 0}
                            onChange={(e) => handleUpdateMark(answer.questionId, parseFloat(e.target.value))}
                            className="bg-emerald-500/5 border-emerald-500/20 text-emerald-500 font-black h-10 rounded-xl"
                          />
                       </div>
                    </div>
                    <div className="p-4 rounded-2xl bg-white/[0.01] border border-white/5">
                        <span className="text-[9px] font-black uppercase text-muted-foreground block mb-2">Evaluator Feedback</span>
                        <Textarea 
                          placeholder="Initialize feedback vector..."
                          value={editMarks[answer.questionId]?.feedback || ''}
                          onChange={(e) => handleUpdateFeedback(answer.questionId, e.target.value)}
                          className="bg-transparent border-white/10 text-xs font-medium italic min-h-[80px]"
                        />
                    </div>
                  </div>
                </div>
              );
              })}
             </div>
          </div>

          <div className="mt-6 pt-6 flex justify-end gap-4 relative z-10 border-t border-white/5">
             <Button 
               variant="ghost"
               onClick={() => setIsDetailOpen(false)}
               className="h-12 px-10 rounded-2xl text-[10px] font-black uppercase tracking-[0.3em] hover:bg-white/5 text-white/40"
             >
                Cancel Evaluation
             </Button>
             <Button 
               onClick={handleSubmitAssessment}
               disabled={gradeResult.isPending}
               className="h-12 px-10 rounded-2xl bg-emerald-500 text-black text-[10px] font-black uppercase tracking-[0.3em] hover:bg-emerald-400 transition-all shadow-xl"
             >
                {gradeResult.isPending ? (
                  <div className="flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Synchronizing...
                  </div>
                ) : "Update Assessment"}
             </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
