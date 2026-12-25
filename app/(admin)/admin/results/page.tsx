'use client';

import { useState } from 'react';
import { useExams } from '@/hooks/api/use-exams';
import { useResults, useCombinedResults } from '@/hooks/api/use-results';
import { WrittenMarks, useWrittenSheet } from '@/modules/result/components/written-marks';
import { ResultTable } from '@/modules/result/components/result-table';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Result } from '@/types/result';
import { ResultService } from '@/services/result-service';
import { ExamService } from '@/services/exam-service';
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
  CheckCircle2,
  Trash2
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
import { Checkbox } from '@/components/ui/checkbox';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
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
  const [selectedExamIds, setSelectedExamIds] = useState<string[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [selectedBatchIds, setSelectedBatchIds] = useState<string[]>([]);
  const [resultSource, setResultSource] = useState<'all' | 'online' | 'omr'>('all');
  
  const selectedExamId = selectedExamIds.length === 1 ? selectedExamIds[0] : null;
  const selectedBatchId = selectedBatchIds.length === 1 ? selectedBatchIds[0] : null;
  const isCombinedMode = selectedExamIds.length > 1 || selectedBatchIds.length > 1;
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(searchTerm, 500);

  const { toast } = useToast();
  const [isPrintingNoticeBoard, setIsPrintingNoticeBoard] = useState(false);
  const [isPrintConfigOpen, setIsPrintConfigOpen] = useState(false);
  const [printCols, setPrintCols] = useState({ sl: true, roll: true, name: true, right: true, wrong: true, skip: true, penalty: true, written: true, grace: true, total: true, score: true, merit: true });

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

  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const handlePrintOMR = useReactToPrint({
    contentRef: printRef,
    documentTitle: `OMR_Sheets_Exam_${selectedExamId}`,
  });

  const handlePrintQuestionPaper = useReactToPrint({
    contentRef: questionPaperPrintRef,
    documentTitle: `Question_Papers_Exam_${selectedExamId}`,
  });

  const [batchSearchTerm, setBatchSearchTerm] = useState('');
  const [examSearchTerm, setExamSearchTerm] = useState('');
  const debouncedBatchSearch = useDebounce(batchSearchTerm, 500);
  const debouncedExamSearch = useDebounce(examSearchTerm, 500);

  const { courses } = useCourses({ limit: 1000 });
  const { batches } = useBatches({ limit: 1000, search: debouncedBatchSearch });
  const { exams, isLoading: isExamsLoading } = useExams({ 
    limit: 1000,
    course: selectedCourseId || undefined,
    search: debouncedExamSearch
  });

  const selectedExam = exams?.find((e: any) => e._id === selectedExamId);

  const queryClient = useQueryClient();
  const publishMutation = useMutation({
    mutationFn: (customText?: string) => isCombinedMode 
      ? ResultService.publishCombinedResultsAndSendSms(selectedExamIds, selectedBatchIds.length > 0 ? selectedBatchIds : undefined, customText)
      : ResultService.publishResultsAndSendSms(selectedExamId as string, selectedBatchId || undefined, customText),
    onSuccess: (data) => {
      toast({
        title: data.success === false ? 'SMS broadcast partially queued' : 'SMS broadcast summary',
        description: typeof data.restrictedCount === 'number'
          ? `${data.sentCount ?? 0} SMS queued · ${data.restrictedStudentCount ?? 0} restricted students / ${data.restrictedCount} contacts skipped · ${data.failedCount ?? 0} failed. Delivery tracked separately.`
          : data.message || 'Result SMS queued for delivery.',
      });
      void queryClient.invalidateQueries({ queryKey: ['results', 'written'] });
      void queryClient.invalidateQueries({ queryKey: ['academic-leaderboard'] });
      void queryClient.invalidateQueries({ queryKey: ['admin-academic-leaderboard'] });
      void queryClient.invalidateQueries({ queryKey: ['exams'] });
      if (isCombinedMode) selectedExamIds.forEach(id => void queryClient.invalidateQueries({ queryKey: ['exam', id] }));
      if (selectedExamId && !isCombinedMode) {
        queryClient.invalidateQueries({ queryKey: ['exam', selectedExamId] });
      }
    },
    onError: (error: any) => {
      toast({
        variant: 'destructive',
        title: 'Broadcast Failed',
        description: error.response?.data?.message || 'Failed to send SMS notifications.',
      });
    }
  });

  const handlePrintNoticeBoard = async () => {
    if (selectedExamIds.length === 0) return;
    setIsPrintingNoticeBoard(true);
    try {
      let allResults: any[] = [];
      let globalResults = [];
      let fullExam = null;

      if (isCombinedMode) {
        const combined = await ResultService.getCombinedResults(selectedExamIds, selectedBatchIds);
        allResults = combined;
        // The selected batch list scopes the printout, but Global Rank must
        // always be calculated from every participant in the combined exams.
        globalResults = selectedBatchIds.length > 0
          ? await ResultService.getCombinedResults(selectedExamIds)
          : combined;
      } else {
        allResults = await ResultService.getResultsForExport({
          examId: selectedExamId,
          batchId: selectedBatchId || undefined,
          courseId: selectedCourseId || undefined,
        });
        // Fetch the complete exam result set separately when printing a batch.
        // This makes the Global Rank match the value sent in SMS.
        if (selectedBatchId) {
          globalResults = await ResultService.getResultsForExport({
            examId: selectedExamId,
          });
        } else {
          globalResults = allResults;
        }
        fullExam = await ExamService.getById(selectedExamId as string);
        if (globalResults.some((r: any) => r.writtenMaxMarks && !r.isGraded)) {
          throw new Error('Complete all written marks before printing.');
        }
      }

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
        return (a.student?.omrRoll || '').localeCompare(b.student?.omrRoll || '');
      });

      const buildDenseRankByResultId = (source: any[]) => {
        const ranks = new Map<string, number>();
        const sorted = [...source].sort((a: any, b: any) =>
          (b.totalMarksObtained ?? 0) - (a.totalMarksObtained ?? 0),
        );
        let rank = 0;
        let previousScore: number | undefined;
        sorted.forEach((result: any) => {
          const score = result.totalMarksObtained ?? 0;
          if (previousScore === undefined || score < previousScore) rank += 1;
          ranks.set(String(result._id), rank);
          previousScore = score;
        });
        return ranks;
      };

      const globalRankByResultId = buildDenseRankByResultId(globalResults);
      // A Batch Rank is meaningful only when exactly one batch is selected.
      const showBatchRank = selectedBatchIds.length === 1;

      const printWindow = window.open('', '_blank');
      if (printWindow) {
        let examTitle = "Academic Examination";
        let examBatch = "General Batch";
        
        if (isCombinedMode) {
           const selectedExams = exams?.filter((e: any) => selectedExamIds.includes(e._id)) || [];
           examTitle = selectedExams.map((e: any) => e.title).join(' + ');
           
           if (selectedBatchIds.length > 0) {
             const selectedBatches = batches?.filter((b: any) => selectedBatchIds.includes(b._id)) || [];
             examBatch = selectedBatches.map((b: any) => b.name).join(', ');
           } else {
             // Fallback to exam batches
             const bNames = Array.from(new Set(selectedExams.map((e: any) => (e.batch as any)?.name).filter(Boolean)));
             if (bNames.length > 0) examBatch = bNames.join(', ');
           }
        } else {
           examTitle = selectedExam?.title || "Academic Examination";
           let filteredBatchName = null;
           if (selectedBatchId && batches) {
             const b = batches.find((b: any) => b._id === selectedBatchId);
             if (b) filteredBatchName = b.name;
           }

           examBatch = filteredBatchName as string;
           if (!examBatch) {
             if (selectedExam?.batches && Array.isArray(selectedExam.batches) && selectedExam.batches.length > 0) {
               examBatch = selectedExam.batches.map((b: any) => b.name || b).join(', ');
             } else if (selectedExam?.batch) {
               examBatch = typeof selectedExam.batch === 'string'
                 ? selectedExam.batch
                 : selectedExam.batch.name;
             } else {
               examBatch = "General Batch";
             }
           }
        }

        const publicationDate = new Date().toLocaleDateString('en-US', {
          timeZone: 'Asia/Dhaka',
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        });
        const logoImgTag = `<img src="${window.location.origin}/logo.png?v=20261019" style="height: 60px; width: 60px; border-radius: 50%; object-fit: cover; margin-bottom: 10px;" alt="Logo" />`;

        const hasGrace = isCombinedMode 
           ? allResults.some(r => (r.graceMarks || 0) > 0) 
           : (fullExam?.questions?.filter((q: any) => q.isGraceMark) || []).length > 0;
           
        const hasWritten = isCombinedMode 
           ? allResults.some(r => (r.writtenMaxMarks || r.writtenMarks || 0) > 0) 
           : (fullExam?.writtenMaxMarks || fullExam?.globalBonusMarks || 0) > 0;

        const columnCount = Object.entries(printCols).reduce((count, [column, enabled]) => {
          if (!enabled || (column === 'written' && !hasWritten) || (column === 'grace' && !hasGrace)) return count;
          return count + (column === 'merit' ? 2 : 1);
        }, 0);

        let currentRank = 1;
        let previousScore: number | null = null;
        let previousCorrect: number | null = null;

        const rowsHtml = sortedResults.map((res: any, index: number) => {
          const score = res.totalMarksObtained ?? 0;
          
          // Calculate true "Right" count excluding grace marks that were answered
          let graceMarks = 0;
          let correct = 0;
          
          if (isCombinedMode) {
             graceMarks = res.graceMarks || 0;
             correct = Math.max(0, (res.totalCorrect ?? 0) - graceMarks);
          } else {
             const graceQuestions = fullExam?.questions?.filter((q: any) => q.isGraceMark) || [];
             let graceCorrect = 0;
             if (graceQuestions.length > 0 && res.answers) {
               graceQuestions.forEach((gq: any) => {
                 const ans = res.answers?.find((a: any) => String(a.questionId) === String(gq._id));
                 const hasAnswered = ans && ans.studentAnswer && ans.studentAnswer !== '' && ans.studentAnswer !== '-';
                 if (hasAnswered) {
                   graceMarks += Number(gq.marks || 1);
                   graceCorrect += 1;
                 }
               });
             }
             correct = Math.max(0, (res.totalCorrect ?? 0) - graceCorrect);
          }

          // Tie-handling logic for DENSE ranking (Primary: Score only)
          if (isCombinedMode) {
            currentRank = res.rank;
          } else {
            if (previousScore !== null) {
              if (score < previousScore) {
                currentRank = currentRank + 1;
              }
            }
          }
          
          previousScore = score;
          previousCorrect = correct;

          const batchRank = showBatchRank ? currentRank : '—';
          const globalRank = globalRankByResultId.get(String(res._id)) ?? currentRank;
          const serial = index + 1;
          const name = res.student?.user?.fullName || "N/A";
          const omrRoll = res.student?.omrRoll || "N/A";
          const wrong = res.totalWrong ?? 0;
          const skipped = res.totalSkipped ?? 0;
          const penalty = res.totalNegativeMarks ?? 0;
          const examTotalMarks = res.totalMarks || (selectedExam?.totalMarks || 100);

          const writtenScore = res.writtenMarks ?? fullExam?.globalBonusMarks ?? 0;
          const writtenMarks = res.writtenAbsent ? 'Absent' : res.writtenAbsentCount
            ? writtenScore + ' (' + Number(res.writtenAbsentCount) + ' absent)' : writtenScore;

          return `
            <tr>
              ${printCols.sl ? `<td style="text-align: center; font-weight: bold; border: 1px solid #000000; padding: 6px; font-size: 12px; color: #000000;">${serial}</td>` : ''}
              ${printCols.roll ? `<td style="text-align: center; font-weight: 700; font-family: monospace; border: 1px solid #000000; padding: 6px; font-size: 12px; color: #000000;">${omrRoll}</td>` : ''}
              ${printCols.name ? `<td style="font-weight: 600; text-transform: uppercase; border: 1px solid #000000; padding: 6px 8px; font-size: 12px; color: #000000;">${name}</td>` : ''}
              ${printCols.right ? `<td style="text-align: center; border: 1px solid #000000; padding: 6px; font-size: 12px; color: #000000;">${correct}</td>` : ''}
              ${printCols.wrong ? `<td style="text-align: center; border: 1px solid #000000; padding: 6px; font-size: 12px; color: #000000;">${wrong}</td>` : ''}
              ${printCols.skip ? `<td style="text-align: center; border: 1px solid #000000; padding: 6px; font-size: 12px; color: #000000;">${skipped}</td>` : ''}
              ${printCols.penalty ? `<td style="text-align: center; border: 1px solid #000000; padding: 6px; font-size: 12px; color: #000000;">${penalty > 0 ? `-${penalty}` : '0'}</td>` : ''}
              ${(printCols.written && hasWritten) ? `<td style="text-align: center; font-weight: bold; border: 1px solid #000000; padding: 6px; font-size: 12px; color: #000000;">${writtenMarks}</td>` : ''}
              ${(printCols.grace && hasGrace) ? `<td style="text-align: center; font-weight: bold; border: 1px solid #000000; padding: 6px; font-size: 12px; color: #000000;">${graceMarks}</td>` : ''}
              ${printCols.total ? `<td style="text-align: center; font-weight: bold; border: 1px solid #000000; padding: 6px; font-size: 12px; color: #000000;">${examTotalMarks}</td>` : ''}
              ${printCols.score ? `<td style="text-align: center; font-weight: bold; border: 1px solid #000000; padding: 6px; font-size: 12px; color: #000000;">${score}</td>` : ''}
              ${printCols.merit ? `<td style="text-align: center; font-weight: bold; border: 1px solid #000000; padding: 6px; font-size: 12px; color: #000000; background-color: #f8f8f8;">${batchRank}</td>` : ''}
              ${printCols.merit ? `<td style="text-align: center; font-weight: bold; border: 1px solid #000000; padding: 6px; font-size: 12px; color: #000000; background-color: #f8f8f8;">${globalRank}</td>` : ''}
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
                  color: #000000;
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
                  border-bottom: 2px solid #000000;
                  padding-bottom: 12px;
                  margin-bottom: 20px;
                  text-align: center;
                }
                .institution-title {
                  font-size: 28px;
                  font-weight: 800;
                  text-transform: uppercase;
                  letter-spacing: 1px;
                  margin: 0 0 5px 0;
                  color: #000000;
                }
                .exam-meta-inline {
                  font-size: 14px;
                  font-weight: 600;
                  color: #000000;
                  margin-top: 5px;
                }
                .result-table {
                  width: 100%;
                  border-collapse: collapse;
                  margin-top: 0;
                  font-size: 12px;
                  border: 1px solid #000000;
                }
                .result-table thead {
                  display: table-header-group;
                  break-inside: avoid;
                }
                .result-table tr {
                  break-inside: avoid;
                  page-break-inside: avoid;
                }
                .result-table .publication-heading {
                  border: 0;
                  padding: 0;
                }
                .result-table tfoot {
                  display: table-footer-group;
                }
                .result-table .footer-space {
                  height: 15mm;
                  border: 0;
                  padding: 0;
                }
                .result-table th {
                  width: auto !important;
                  background-color: #ffffff;
                  color: #000000;
                  font-weight: bold;
                  text-transform: uppercase;
                  padding: 8px 6px;
                  border: 1px solid #000000;
                  font-size: 9px;
                  padding: 6px 3px;
                }
                .result-table th.student-name-column {
                  width: 20% !important;
                }
                .result-table td {
                  font-size: 11px !important;
                  padding: 6px 6px;
                  border: 1px solid #000000;
                  color: #000000;
                }
                .footer {
                  position: fixed;
                  bottom: 0;
                  left: 0;
                  right: 0;
                  display: flex;
                  justify-content: space-between;
                  font-size: 12px;
                }
                .signature-box {
                  width: 200px;
                  text-align: center;
                  border-top: 1px solid #000000;
                  padding-top: 8px;
                  font-weight: 700;
                  text-transform: uppercase;
                  color: #000000;
                  font-size: 10px;
                  letter-spacing: 1px;
                }
              </style>
            </head>
            <body>
              <div class="container">
                <table class="result-table">
                  <thead>
                    <tr>
                      <td colspan="${Math.max(1, columnCount)}" class="publication-heading">
                <div class="header-wrapper">
                  ${logoImgTag}
                    <h1 class="institution-title">Zahid Admission Care</h1>
                  <div class="exam-meta-inline">
                    <strong>Batch:</strong> ${examBatch} &nbsp;&nbsp;|&nbsp;&nbsp; <strong>Exam:</strong> ${examTitle}
                  </div>
                </div>
                      </td>
                    </tr>
                    <tr>
                      ${printCols.sl ? '<th style="width: 40px; border: 1px solid #000000; text-align: center;">SL</th>' : ''}
                      ${printCols.roll ? '<th style="width: 80px; border: 1px solid #000000; text-align: center;">Roll</th>' : ''}
                      ${printCols.name ? '<th class="student-name-column" style="border: 1px solid #000000; text-align: left; padding-left: 8px;">Student Name</th>' : ''}
                      ${printCols.right ? '<th style="width: 50px; border: 1px solid #000000; text-align: center;">Right</th>' : ''}
                      ${printCols.wrong ? '<th style="width: 50px; border: 1px solid #000000; text-align: center;">Wrong</th>' : ''}
                      ${printCols.skip ? '<th style="width: 50px; border: 1px solid #000000; text-align: center;">Skip</th>' : ''}
                      ${printCols.penalty ? '<th style="width: 60px; border: 1px solid #000000; text-align: center;">Penalty</th>' : ''}
                      ${(printCols.written && hasWritten) ? '<th style="width: 50px; border: 1px solid #000000; text-align: center;">Written</th>' : ''}
                      ${(printCols.grace && hasGrace) ? '<th style="width: 50px; border: 1px solid #000000; text-align: center;">Grace</th>' : ''}
                      ${printCols.total ? '<th style="width: 50px; border: 1px solid #000000; text-align: center;">Total</th>' : ''}
                      ${printCols.score ? '<th style="width: 60px; border: 1px solid #000000; text-align: center;">Score</th>' : ''}
                      ${printCols.merit ? '<th style="width: 70px; border: 1px solid #000000; text-align: center; background-color: #f8f8f8;">Batch Rank</th>' : ''}
                      ${printCols.merit ? '<th style="width: 70px; border: 1px solid #000000; text-align: center; background-color: #f8f8f8;">Global Rank</th>' : ''}
                    </tr>
                  </thead>
                  <tbody>
                    ${rowsHtml}
                  </tbody>
                  <tfoot>
                    <tr><td colspan="${Math.max(1, columnCount)}" class="footer-space"></td></tr>
                  </tfoot>
                </table>

                <div class="footer">
                  <div class="signature-box" style="border-top: none;">
                    Date of Publication: ${publicationDate}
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
        // Wait for the logo and fonts before the browser calculates page breaks.
        await Promise.all([
          printWindow.document.fonts.ready,
          ...Array.from(printWindow.document.images).map(image =>
            image.decode().catch(() => undefined),
          ),
        ]);
        printWindow.print();
        printWindow.close();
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
  const { results: normalResults, pagination, isLoading: isNormalLoading, isError: isNormalError, refetch: retryNormal, gradeResult, deleteResult, bulkDeleteResults, sendIndividualSms } = useResults({
    page,
    limit: 50,
    examId: !isCombinedMode ? (selectedExamId || undefined) : undefined,
    courseId: selectedCourseId || undefined,
    batchId: !isCombinedMode ? (selectedBatchId || undefined) : undefined,
    source: !isCombinedMode && resultSource !== 'all' ? resultSource : undefined,
    search: debouncedSearch
  });

  const { combinedResults, isLoading: isCombinedLoading, isError: isCombinedError, refetch: retryCombined } = useCombinedResults(
    isCombinedMode ? selectedExamIds : [],
    isCombinedMode ? selectedBatchIds : []
  );

  const unfilteredResults = isCombinedMode ? combinedResults : normalResults;
  const results = resultSource === 'all'
    ? unfilteredResults
    : unfilteredResults.filter((result: any) => (result.submissionSource || 'online') === resultSource);
  const mixed = !!selectedExamId && !isCombinedMode &&
    (!!selectedExam?.writtenMaxMarks || normalResults.some((r: Result) => !!r.writtenMaxMarks));
  const written = useWrittenSheet(mixed ? selectedExamId : null, selectedBatchId, resultSource, debouncedSearch, batches?.find((b: any) => b._id === selectedBatchId)?.name);
  const releaseBlocked = mixed ? written.blocked : isCombinedMode && (isCombinedLoading || isCombinedError);
  const isResultsLoading = isCombinedMode ? isCombinedLoading : isNormalLoading;

  const handleSelectResult = (id: string) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const handleSelectAllResults = (ids: string[]) => {
    setSelectedIds(ids);
  };

  const handleDeleteResult = (id: string) => {
    if (window.confirm('Are you sure you want to permanently delete this result?')) {
      deleteResult.mutate(id);
      setSelectedIds(prev => prev.filter(i => i !== id));
    }
  };

  const handleBulkDelete = () => {
    if (selectedIds.length === 0) return;
    if (window.confirm(`Are you sure you want to permanently delete ${selectedIds.length} results?`)) {
      bulkDeleteResults.mutate(selectedIds);
      setSelectedIds([]);
    }
  };

  const resultFilterFields: FilterField[] = [
    {
      id: 'courseId',
      label: 'Curriculum',
      type: 'select',
      icon: BookOpen,
      options: courses?.map((c: any) => ({ label: c.title, value: c._id })) || []
    },
    {
      id: 'source',
      label: 'Exam type',
      type: 'select',
      icon: Activity,
      options: [
        { label: 'Online exam', value: 'online' },
        { label: 'OMR exam', value: 'omr' },
      ]
    }
  ];

  const handleFilterChange = (newFilters: Record<string, any>) => {
    setSearchTerm(newFilters.search ?? '');
    const nextCourseId = newFilters.courseId && newFilters.courseId !== 'all' ? newFilters.courseId : null;
    if (nextCourseId !== selectedCourseId) {
       setSelectedCourseId(nextCourseId);
       setSelectedBatchIds([]); // Reset only when course changes
       setSelectedExamIds([]);
    }
    setResultSource(newFilters.source === 'omr' || newFilters.source === 'online' ? newFilters.source : 'all');
    setPage(1);
    setSelectedIds([]); // Reset selection on filter change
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
      (result.answers || []).forEach((ans: any) => {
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
    } catch (error) { }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b border-border/50 pb-8">
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-brand-500">
            <ShieldCheck className="h-4 w-4" />
            <span className="text-[10px] font-black uppercase tracking-[0.3em]">Results</span>
          </div>
          <h1 className=" text-2xl sm:text-3xl font-semibold tracking-tight">
            Results
          </h1>
          <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground uppercase tracking-widest bg-muted/50 py-1 px-3 rounded-full border border-border/50 w-fit">
            Results <ChevronRight className="h-3 w-3" /> Result Analytics
          </div>
        </div>
        {(selectedExamId || isCombinedMode) && (
          <div className="flex flex-col sm:flex-row items-center gap-4 mt-4 md:mt-0 relative z-10 w-full md:w-auto">
            <Button
              onClick={() => setIsPrintConfigOpen(true)}
              disabled={isPrintingNoticeBoard || releaseBlocked}
              className="h-12 px-6 rounded-2xl bg-muted/50 text-foreground border border-border hover:bg-muted font-black uppercase text-[10px] tracking-widest flex items-center gap-2"
            >
              {isPrintingNoticeBoard ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Printer className="w-4 h-4" />
              )}
              Board Publication Print
            </Button>

            {(isCombinedMode || !selectedExam?.batch || (selectedExam.batch as any).isStudentSmsEnabled !== false || (selectedExam.batch as any).isGuardianSmsEnabled !== false) && (
              <Button
                onClick={() => {
                  if (isCombinedMode) {
                    const text = window.prompt('Are you sure you want to broadcast the combined-result SMS? This sends each student their combined score and rank.\n\nOptional: enter additional text to append (leave blank for none):', '');
                    if (text !== null) {
                      publishMutation.mutate(text);
                    }
                    return;
                  }

                  const text = window.prompt(`Send result SMS? GR is the rank across every student who took this exam.${selectedBatchId ? ' BR is the rank within the selected batch.' : ''}\n\nOptional correction note (it will be shortened as needed to keep one SMS):`, '');
                  if (text !== null) {
                    publishMutation.mutate(text);
                  }
                }}
                disabled={releaseBlocked || publishMutation.isPending || !results || results.length === 0}
                className="h-12 px-6 rounded-2xl bg-brand-500 text-black hover:bg-brand-400 font-black uppercase text-[10px] tracking-widest flex items-center gap-2 shadow-lg shadow-brand-500/20"
              >
                {publishMutation.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Activity className="w-4 h-4" />
                )}
                {publishMutation.isPending ? 'Broadcasting...' : 'Send Result SMS'}
              </Button>
            )}

            {!written.editing && selectedIds.length > 0 && (
              <Button
                onClick={handleBulkDelete}
                disabled={bulkDeleteResults.isPending}
                className="h-12 px-6 rounded-2xl bg-red-500/10 text-red-500 border border-red-500/20 hover:bg-red-500 hover:text-black font-black uppercase text-[10px] tracking-widest flex items-center gap-2 transition-all"
              >
                {bulkDeleteResults.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                Delete Selected ({selectedIds.length})
              </Button>
            )}
          </div>
        )}
      </div>

      <div inert={written.locked} className={written.locked ? "flex flex-col gap-4 opacity-60" : "flex flex-col gap-4"}>
        <MatrixFilter
          fields={resultFilterFields}
          onFilterChange={handleFilterChange}
          initialFilters={{
            search: searchTerm,
            courseId: selectedCourseId,
            source: resultSource,
          }}
          placeholder="Search results..."
        />

        <div className="flex flex-wrap gap-4 items-center">
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="h-11 md:h-12 rounded-xl md:rounded-2xl border-border bg-muted/50 text-sm font-medium px-6 gap-3">
                <LayoutGrid className="h-4 w-4" />
                Select Batches ({selectedBatchIds.length})
                {selectedBatchIds.length > 0 && (
                  <span className="bg-brand-500 text-black px-2 py-0.5 rounded-full ml-2">Active</span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-72 bg-background border-border p-4 rounded-2xl max-h-96 overflow-y-auto">
              <div className="space-y-4">
                <Input 
                  placeholder="Search batches..." 
                  value={batchSearchTerm}
                  onChange={(e) => setBatchSearchTerm(e.target.value)}
                  className="h-8 text-xs rounded-lg bg-muted/50 border-border"
                />
                <div className="space-y-2">
                  {batches?.filter((b: any) => !selectedCourseId || (b.course?._id || b.course) === selectedCourseId).map((batch: any) => (
                  <div key={batch._id} className="flex items-center space-x-2 p-2 hover:bg-muted/50 rounded-lg cursor-pointer">
                    <Checkbox
                      id={`batch-${batch._id}`}
                      checked={selectedBatchIds.includes(batch._id)}
                      onCheckedChange={(checked) => {
                        if (checked) {
                          setSelectedBatchIds(prev => [...prev, batch._id]);
                        } else {
                          setSelectedBatchIds(prev => prev.filter(id => id !== batch._id));
                        }
                      }}
                    />
                    <label
                      htmlFor={`batch-${batch._id}`}
                      className="text-xs font-bold leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                    >
                      {batch.name}
                    </label>
                  </div>
                ))}
                </div>
              </div>
            </PopoverContent>
          </Popover>

          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="h-11 md:h-12 rounded-xl md:rounded-2xl border-border bg-muted/50 text-sm font-medium px-6 gap-3">
                <FileText className="h-4 w-4" />
                Select Exams ({selectedExamIds.length})
                {selectedExamIds.length > 0 && (
                  <span className="bg-brand-500 text-black px-2 py-0.5 rounded-full ml-2">Active</span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-72 bg-background border-border p-4 rounded-2xl max-h-96 overflow-y-auto">
              <div className="space-y-4">
                <Input 
                  placeholder="Search exams..." 
                  value={examSearchTerm}
                  onChange={(e) => setExamSearchTerm(e.target.value)}
                  className="h-8 text-xs rounded-lg bg-muted/50 border-border"
                />
                <div className="space-y-2">
                  {exams?.filter((e: any) => 
                    (!selectedCourseId || (e.course?._id || e.course) === selectedCourseId) &&
                    (selectedBatchIds.length === 0 || selectedBatchIds.includes(e.batch?._id || e.batch) || e.batches?.some((b: any) => selectedBatchIds.includes(b._id || b)))
                  ).map((exam: any) => (
                  <div key={exam._id} className="flex items-center space-x-2 p-2 hover:bg-muted/50 rounded-lg cursor-pointer">
                    <Checkbox
                      id={`exam-${exam._id}`}
                      checked={selectedExamIds.includes(exam._id)}
                      onCheckedChange={(checked) => {
                        if (checked) {
                          setSelectedExamIds(prev => [...prev, exam._id]);
                        } else {
                          setSelectedExamIds(prev => prev.filter(id => id !== exam._id));
                        }
                      }}
                    />
                    <label
                      htmlFor={`exam-${exam._id}`}
                      className="text-xs font-bold leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer line-clamp-2"
                    >
                      {exam.title}
                    </label>
                  </div>
                ))}
                </div>
              </div>
            </PopoverContent>
          </Popover>
          
          {isCombinedMode && (
             <div className="text-sm font-medium text-brand-500 bg-brand-500/10 px-3 py-1.5 rounded-full">
                Mega Combined Ranking Active
             </div>
          )}

          {(selectedBatchIds.length > 0 || selectedExamIds.length > 0) && (
            <Button
              variant="ghost"
              onClick={() => {
                setSelectedBatchIds([]);
                setSelectedExamIds([]);
                setSelectedIds([]);
              }}
              className="text-sm font-medium text-muted-foreground hover:text-red-500"
            >
              Clear Selections
            </Button>
          )}
        </div>
      </div>

      {(mixed || written.locked) && <WrittenMarks state={written} />}
      {(mixed || written.locked) && written.editing ? null : (isCombinedMode ? isCombinedError : isNormalError) ? (
        <div role="alert" className="rounded-2xl border border-destructive/30 bg-card p-6 space-y-3">
          <h3 className="font-semibold">Could not load results</h3>
          <p className="text-sm text-muted-foreground">{isCombinedMode ? 'Check that all written marks are complete by selecting each exam separately.' : 'The results request failed. This does not mean there are no results.'}</p>
          <Button variant="outline" onClick={() => isCombinedMode ? retryCombined() : retryNormal()}>Try again</Button>
        </div>
      ) : results.length === 0 && !isResultsLoading ? (
        <div className="h-96 flex flex-col items-center justify-center border border-dashed border-border/50 rounded-[3rem] bg-muted/30 gap-6 text-center px-8">
          <div className="h-20 w-20 rounded-full bg-brand-500/5 flex items-center justify-center border border-brand-500/10">
            <BarChart3 className="h-8 w-8 text-brand-500/40" />
          </div>
          <div className="space-y-2">
            <h3 className="text-xl font-black uppercase italic tracking-tight">No results yet</h3>
            <p className="max-w-md text-xs font-bold text-muted-foreground/60 leading-relaxed uppercase tracking-widest">
              Select a course, batch, or exam to view student results.
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-8 animate-in slide-in-from-right-8 duration-500">
          {!releaseBlocked && !results.some((r: any) => r.writtenMaxMarks && r.isGraded === false) && <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-8 rounded-[2.5rem] bg-brand-500 text-black shadow-2xl shadow-brand-500/20 flex flex-col justify-between h-48 group overflow-hidden relative">
              <div className="absolute top-0 right-0 p-12 bg-muted rounded-full -m-12 group-hover:scale-110 transition-transform" />
              <span className="text-[10px] font-bold uppercase tracking-[0.3em] opacity-60">Average Score</span>
              <div className="flex items-end gap-2">
                <span className="text-6xl font-black tracking-tighter italic leading-none">
                  {results.length > 0 ? (results.reduce((acc: number, r: any) => acc + r.totalMarksObtained, 0) / results.length).toFixed(1) : '0.0'}
                </span>
                <span className="text-xl font-black uppercase opacity-40 mb-1">Pts</span>
              </div>
            </div>

            <div className="p-8 rounded-[2.5rem] bg-white/[0.03] border border-border/50 flex flex-col justify-between h-48">
              <span className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground">Highest Score</span>
              <div className="flex items-end gap-2">
                <span className="text-6xl font-black tracking-tighter italic leading-none text-brand-500">
                  {results.length > 0 ? Math.max(...results.map((r: any) => r.totalMarksObtained)) : '0'}
                </span>
                <span className="text-xl font-black uppercase text-muted-foreground mb-1">Pts</span>
              </div>
            </div>

            <div className="p-8 rounded-[2.5rem] bg-white/[0.03] border border-border/50 flex flex-col justify-between h-48">
              <span className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground">Pass Rate</span>
              <div className="flex items-end gap-2">
                <span className="text-6xl font-black tracking-tighter italic leading-none text-foreground">
                  {results.length > 0 ? ((results.filter((r: any) => r.isPassed).length / results.length) * 100).toFixed(0) : '0'}%
                </span>
                <span className="text-xs font-black uppercase text-muted-foreground mb-1 ml-2">Passed</span>
              </div>
            </div>
          </div>}

          <div className="space-y-4">
            <div className="flex items-center justify-between px-4">
              <h3 className="text-xs font-black uppercase tracking-[0.3em] text-brand-500">Students who took the exam</h3>
              <span className="text-[10px] font-bold text-muted-foreground uppercase">{results.length} Students</span>
            </div>
            <ResultTable
              results={results}
              isLoading={isResultsLoading}
              onViewDetails={handleViewDetails}
              onDelete={handleDeleteResult}
              isSendingSms={releaseBlocked || sendIndividualSms.isPending}
              onSendSms={(id) => sendIndividualSms.mutate(id)}
              selectedIds={selectedIds}
              onSelect={handleSelectResult}
              onSelectAll={handleSelectAllResults}
              availableExams={exams}
            />

            {!isCombinedMode && (
              <MatrixPagination
                page={pagination?.page || 1}
                totalPages={pagination?.totalPages || 1}
                total={pagination?.total || 0}
                onPageChange={setPage}
                label="Results"
              />
            )}
          </div>
        </div>
      )}

      <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
        <DialogContent className="max-w-4xl bg-background border-border rounded-[2.5rem] p-4 sm:p-8 overflow-hidden h-[85vh] flex flex-col">
          <div className="absolute top-0 right-0 p-24 -m-12 bg-brand-500/5 rounded-full blur-[100px] pointer-events-none" />

          <DialogTitle className="sr-only">Student Result</DialogTitle>

          <div className="flex-1 overflow-y-auto pr-4 no-scrollbar min-h-0">
            <div className="relative z-10 space-y-6">
              {isLoadingDetail ? (
                <div className="flex flex-col items-center justify-center py-20 gap-4">
                  <Loader2 className="h-8 w-8 animate-spin text-brand-500" />
                  <span className="text-xs font-black uppercase tracking-widest text-muted-foreground">Loading Question Data...</span>
                </div>
              ) : (fullResult || selectedResult)?.answers.map((answer: any, index: number) => {
                // Find the matching question from the exam's embedded questions
                const examQuestions = (fullResult || selectedResult)?.exam?.questions || [];
                const question = examQuestions.find((q: any) => q._id?.toString() === answer.questionId?.toString() || q._id === answer.questionId) || examQuestions[index];
                return (
                  <div key={index} className="p-4 rounded-2xl bg-muted/50 border border-border/50 space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium text-brand-500">Question {(index + 1).toString().padStart(2, '0')}</span>
                      <Badge className={
                        answer.isCorrect ? "bg-brand-500/10 text-brand-500 border-brand-500/10" : 
                        (!answer.studentAnswer || answer.studentAnswer.trim() === '') ? "bg-muted text-muted-foreground border-border" :
                        "bg-red-500/10 text-red-500 border-red-500/10"
                      }>
                        {answer.isCorrect ? 'CORRECT' : (!answer.studentAnswer || answer.studentAnswer.trim() === '') ? 'SKIPPED' : 'INCORRECT'}
                      </Badge>
                    </div>
                    <div className="space-y-3">
                      <div className="text-xs font-bold text-foreground/80 leading-relaxed">
                        <MathRenderer content={question?.questionText || `Question #${index + 1}`} />
                      </div>
                      {question?.questionImageUrl && (
                        <div className="mt-2 rounded-xl overflow-hidden border border-border max-w-[200px] bg-background/50 p-2">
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
                              <div key={oi} className={`p-3 rounded-xl border text-xs font-bold flex items-center gap-2 ${isCorrectAndChosen ? 'border-brand-500 bg-brand-500/10 text-brand-400 ring-2 ring-brand-500/40' :
                                  isWrongChoice ? 'border-red-500/30 bg-red-500/5 text-red-400' :
                                    isCorrectOption ? 'border-brand-500/30 bg-brand-500/5 text-brand-400' :
                                      'border-border/50 bg-background text-muted-foreground'
                                }`}>
                                <span className={`h-5 w-5 rounded-full flex items-center justify-center text-[9px] font-black ${isCorrectAndChosen ? 'bg-brand-500 text-black' :
                                    isWrongChoice ? 'bg-red-500/20 text-red-500' :
                                      isCorrectOption ? 'bg-brand-500/20 text-brand-500' :
                                        'bg-muted/50 text-muted-foreground'
                                  }`}>{optionLetter}</span>
                                <MathRenderer content={opt} />
                                {question.optionImageUrls && question.optionImageUrls[oi] && (
                                  <div className="ml-2">
                                    <img 
                                      src={question.optionImageUrls[oi]} 
                                      alt={`Option ${optionLetter}`} 
                                      className="max-h-[60px] object-contain rounded border border-border/50"
                                    />
                                  </div>
                                )}
                                {isCorrectAndChosen && <CheckCircle2 className="h-4 w-4 ml-auto text-brand-500" />}
                                {isCorrectOption && !isStudentChoice && <CheckCircle2 className="h-3 w-3 ml-auto text-brand-500/50" />}
                                {isWrongChoice && <span className="ml-auto text-[9px] text-red-400 font-black">✗</span>}
                              </div>
                            );
                          })}
                        </div>
                      )}
                      <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 rounded-2xl bg-background border border-border/50">
                          <span className="text-[9px] font-black uppercase text-muted-foreground block mb-2">STUDENT Response</span>
                          <span className="text-xs font-bold text-foreground line-clamp-4">{answer.studentAnswer || <span className="text-muted-foreground italic">No response</span>}</span>
                        </div>
                        <div className="p-4 rounded-2xl bg-background border border-border/50">
                          <span className="text-[9px] font-black uppercase text-muted-foreground block mb-2">Assigned Marks ({question?.marks || 0} max)</span>
                          <Input
                            type="number"
                            value={editMarks[answer.questionId]?.marks || 0}
                            onChange={(e) => handleUpdateMark(answer.questionId, parseFloat(e.target.value))}
                            className="bg-brand-500/5 border-brand-500/20 text-brand-500 font-black h-10 rounded-xl"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-6 pt-6 flex justify-end gap-4 relative z-10 border-t border-border/50">
            <Button
              variant="ghost"
              onClick={() => setIsDetailOpen(false)}
              className="h-12 px-10 rounded-2xl text-[10px] font-black uppercase tracking-[0.3em] hover:bg-muted/50 text-muted-foreground"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmitAssessment}
              disabled={!!selectedResult?.writtenMaxMarks || gradeResult.isPending}
              className="h-12 px-10 rounded-2xl bg-brand-500 text-black text-[10px] font-black uppercase tracking-[0.3em] hover:bg-brand-400 transition-all shadow-xl"
            >
              {gradeResult.isPending ? (
                <div className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Updating...
                </div>
              ) : selectedResult?.writtenMaxMarks ? "Use Written marks" : "Update Result"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={isPrintConfigOpen} onOpenChange={setIsPrintConfigOpen}>
        <DialogContent className="max-w-md bg-background border-border rounded-3xl p-6">
          <DialogHeader>
            <DialogTitle className="text-xl font-black uppercase tracking-widest text-brand-500">Print Layout Options</DialogTitle>
            <DialogDescription className="text-xs uppercase tracking-widest font-bold text-muted-foreground/60">
              Select which columns you want to include in the Board Publication Print.
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-3 py-6">
            {Object.keys(printCols).map((col) => (
              <label key={col} className="flex items-center gap-3 p-3 rounded-xl bg-muted/40 border border-border/50 cursor-pointer hover:bg-muted transition-colors">
                <input
                  type="checkbox"
                  checked={(printCols as any)[col]}
                  onChange={(e) => setPrintCols(prev => ({ ...prev, [col]: e.target.checked }))}
                  className="w-4 h-4 accent-brand-500 rounded border-border"
                />
                <span className="text-sm font-medium">{col === 'sl' ? 'Serial' : col === 'right' ? 'Right (Correct)' : col}</span>
              </label>
            ))}
          </div>
          <div className="flex justify-end gap-3 mt-4">
            <Button variant="outline" onClick={() => setIsPrintConfigOpen(false)} className="rounded-xl text-sm font-medium h-12">Cancel</Button>
            <Button onClick={() => { setIsPrintConfigOpen(false); handlePrintNoticeBoard(); }} className="rounded-xl text-sm font-medium h-12 bg-brand-500 text-black px-6 gap-2 hover:bg-brand-400">
              <Printer className="w-4 h-4" /> Generate Print
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}


