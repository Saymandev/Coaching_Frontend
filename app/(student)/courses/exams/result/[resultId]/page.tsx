'use client';

import { useParams, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api-client';
import {
  Trophy,
  Target,
  Zap,
  ArrowRight,
  CheckCircle2,
  XCircle,
  ShieldCheck,
  Binary,
  Star,
  Download,
  Lock
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { countOmrDuplicateMarks, isOmrDuplicateMark } from '@/lib/omr-marks';
import { MathRenderer } from '@/components/ui/math-renderer';

export default function ExamResultPage() {
  const { resultId } = useParams();
  const router = useRouter();

  const { data: result, isLoading, isFetching, isError, refetch } = useQuery({
    queryKey: ['exam-result', resultId],
    queryFn: async () => {
      const { data } = await api.get<any>(`/result/${resultId}`);
      return data;
    },
    enabled: !!resultId,
    staleTime: 0,
    refetchOnWindowFocus: 'always',
    refetchOnMount: 'always',
    refetchInterval: 60000,
  });

  const handleDownloadPDF = async () => {
    if (!result) return;

    try {
      const domtoimage = (await import('dom-to-image-more' as any)).default;
      const { jsPDF } = await import('jspdf');
      const element = document.getElementById('pdf-transcript-layer');

      if (!element) return;

      const dataUrl = await domtoimage.toPng(element, {
        bgcolor: '#ffffff',
        quality: 1,
        width: 1200,
        style: {
          'border-radius': '0',
          'padding': '0',
          'background': 'white',
          'color': 'black',
          'box-shadow': 'none',
          'text-shadow': 'none',
          'transition': 'none',
          'transform': 'none'
        }
      });

      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();

      const img = new Image();
      img.src = dataUrl;
      await new Promise((resolve) => (img.onload = resolve));

      const imgWidth = pdfWidth;
      const imgHeight = (img.height * pdfWidth) / img.width;

      let heightLeft = imgHeight;
      let position = 0;

      // Page 1
      pdf.addImage(dataUrl, 'PNG', 0, position, imgWidth, imgHeight, undefined, 'FAST');
      heightLeft -= pageHeight;

      while (heightLeft > 0) {
        position = -(imgHeight - heightLeft);
        pdf.addPage();
        pdf.addImage(dataUrl, 'PNG', 0, position, imgWidth, imgHeight, undefined, 'FAST');
        heightLeft -= pageHeight;
      }

      pdf.save(`Exam_Result_${result.exam?.title.replace(/\s+/g, '_')}.pdf`);
    } catch (error) {
      console.error('PDF Precision Result: Failed:', error);
      window.print();
    }
  };

  if (isLoading) return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center space-y-4">
       <Binary className="h-12 w-12 text-blue-700 dark:text-blue-500 animate-pulse" />
       <p className="text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground dark:text-muted-foreground/50">Loading Result...</p>
    </div>
  );

  if (!result) return <div role="alert" className="m-4 rounded-xl border border-border bg-card p-6"><p>Could not load this exam result.</p><Button variant="outline" onClick={() => void refetch()}>Retry result</Button></div>;

  if (result.writtenMaxMarks && !result.isGraded) return (
    <section className="mx-auto mt-12 max-w-lg space-y-4 rounded-2xl border border-border bg-card p-6">
      <h1 className="text-xl font-semibold">{result.exam?.title}</h1>
      <p>Submission received. Your MCQ and written scores will appear together after publication.</p>
      <div className="flex gap-3">
        <Button variant="outline" onClick={() => router.push('/courses/exams')}>Back to exams</Button>
        <Button disabled={isFetching} onClick={() => void refetch()}>Check result</Button>
      </div>
    </section>
  );

  const duplicateMarks = countOmrDuplicateMarks(result.submissionSource, result.answers);
  const percentage = (result.totalMarksObtained / (result.totalMarks || 100)) * 100;
  const isPerfect = percentage === 100;
  const rankStatus = result.rankStatus ?? (result.isDeleted || result.supersededByAttempt ? 'inactive' : result.isPracticeAttempt || result.exam?.isPracticeMode ? 'practice' : result.isGraded !== true ? 'pending-grading' : 'unavailable');
  const examType = rankStatus === 'practice' ? 'Practice exam' : result.isPracticeAttempt === false && result.exam?.isPracticeMode === false ? 'Official exam' : 'Exam type unverified';
  const hasRank = Number.isSafeInteger(result.rank) && result.rank > 0 && Number.isSafeInteger(result.totalParticipants) && result.totalParticipants >= result.rank;
  const rankMessage = rankStatus === 'practice' ? 'Practice exams do not count toward official exam rank.' : rankStatus === 'pending-grading' ? 'Your exam is awaiting final grading. Rank will appear automatically once graded.' : rankStatus === 'inactive' ? 'This result has been replaced or removed and is not ranked.' : 'The server could not calculate a rank for this result. Use Refresh rank to retry.';

  const isExamCompleted =
    result?.isPracticeAttempt ||
    result?.exam?.isPracticeMode ||
    result?.exam?.status === 'completed' ||
    result?.exam?.status === 'published' ||
    (result?.exam?.endTime && new Date(result.exam.endTime) <= new Date());

  return (
    <div className="min-h-screen bg-background text-foreground p-2 sm:p-8 lg:p-16 overflow-hidden relative">
      {/* Background Decor */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-brand-500/5 blur-[120px] rounded-full -translate-y-1/2 translate-x-1/2" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-500/5 blur-[120px] rounded-full translate-y-1/2 -translate-x-1/2" />

      <div className="max-w-5xl mx-auto space-y-12 relative z-10" id="result-content">

         {/* 1. Ritual Header */}
         <div className="flex flex-col items-center text-center space-y-6">
            <motion.div
               initial={{ scale: 0, rotate: -20 }}
               animate={{ scale: 1, rotate: 0 }}
               className="h-24 w-24 rounded-3xl bg-gradient-to-br from-brand-500/20 to-blue-500/20 border border-border flex items-center justify-center shadow-2xl relative"
            >
               {result.isPassed ? (
                  <Trophy className="h-12 w-12 text-brand-700 dark:text-brand-500" />
               ) : (
                  <ShieldCheck className="h-12 w-12 text-red-700 dark:text-red-500" />
               )}
               {isPerfect && (
                  <motion.div
                     animate={{ scale: [1, 1.2, 1] }}
                     transition={{ repeat: Infinity }}
                     className="absolute -top-2 -right-2 h-8 w-8 rounded-full bg-yellow-500 flex items-center justify-center shadow-lg"
                  >
                     <Star className="h-4 w-4 text-black fill-current" />
                  </motion.div>
               )}
            </motion.div>

            <div className="space-y-2">
               <h1 className="text-3xl sm:text-4xl lg:text-6xl font-black uppercase italic tracking-tighter">
                  Result: <span className={result.isPassed ? "text-brand-700 dark:text-brand-500" : "text-red-700 dark:text-red-500"}>
                    {result.isPassed ? "Successful" : "Failed"}
                  </span>
               </h1>
               <p className="text-[10px] font-black uppercase tracking-[0.5em] text-muted-foreground dark:text-muted-foreground/50 italic px-4">Exam Title: {result.exam?.title}</p>
                <Badge variant="outline" className="text-sm font-semibold">{examType}</Badge>
            </div>
         </div>

          {/* 2. Primary Metrics HUD */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-6">
             <div className="p-3 sm:p-6 md:p-8 rounded-2xl md:rounded-[2.5rem] bg-brand-500/5 border border-brand-500/10 flex flex-col items-center justify-center gap-2 group hover:border-brand-500/20 transition-all">
                <CheckCircle2 className="h-5 w-5 text-brand-700 dark:text-brand-500 mb-2" />
                <span className="text-3xl font-black italic text-brand-700 dark:text-brand-500">{result.totalCorrect || 0}</span>
                <span className="text-[8px] font-black uppercase tracking-widest text-brand-700 dark:text-brand-500/40">Correct Answers</span>
             </div>

             <div className="p-3 sm:p-6 md:p-8 rounded-2xl md:rounded-[2.5rem] bg-red-500/5 border border-red-500/10 flex flex-col items-center justify-center gap-2 group hover:border-red-500/20 transition-all">
                <XCircle className="h-5 w-5 text-red-700 dark:text-red-500 mb-2" />
                <span className="text-3xl font-black italic text-red-700 dark:text-red-500">{result.totalWrong || 0}</span>
                <span className="text-[8px] font-black uppercase tracking-widest text-red-700 dark:text-red-500/40">Incorrect Answers</span>
             </div>

             <div className="p-3 sm:p-6 md:p-8 rounded-2xl md:rounded-[2.5rem] bg-amber-500/5 border border-amber-500/10 flex flex-col items-center justify-center gap-2 group hover:border-amber-500/20 transition-all">
                <Star className="h-5 w-5 text-amber-700 dark:text-amber-500 mb-2" />
                <span className="text-3xl font-black italic text-amber-700 dark:text-amber-500">
                   {result.totalNegativeMarks > 0 ? `-${result.totalNegativeMarks}` : '0'}
                </span>
                <span className="text-[8px] font-black uppercase tracking-widest text-amber-700 dark:text-amber-500/40">Marks deducted</span>
             </div>


             <div className="p-3 sm:p-6 md:p-8 rounded-2xl md:rounded-[2.5rem] bg-muted border border-border flex flex-col items-center justify-center gap-2 group hover:border-border transition-all relative overflow-hidden">
                <div className={cn(
                  "absolute inset-0 bg-gradient-to-br opacity-[0.03]",
                  result.isPassed ? "from-brand-500" : "from-red-500"
                )} />
                <Target className={cn("h-5 w-5 mb-2", result.isPassed ? "text-brand-700 dark:text-brand-500" : "text-red-700 dark:text-red-500")} />
                <div className="flex items-baseline gap-1">
                   <span className="text-3xl font-black italic text-foreground">{result.totalMarksObtained}</span>
                   <span className="text-xs font-bold text-muted-foreground dark:text-muted-foreground/50">/ {result.totalMarks}</span>
                </div>
                <span className="text-[8px] font-black uppercase tracking-widest text-muted-foreground dark:text-muted-foreground/40">Marks Obtained</span>
             </div>
          </div>

         {result.writtenMaxMarks > 0 && (
          <section aria-label="Score breakdown" className="flex flex-wrap gap-4 rounded-2xl border border-border bg-card p-5 text-sm tabular-nums">
            <span>Net MCQ <strong>{result.netMcqMarks} / {Number((result.totalMarks - result.writtenMaxMarks).toFixed(8))}</strong></span>
            <span>Written <strong>{result.writtenAbsent ? 'Absent · ' : ''}{result.writtenMarks} / {result.writtenMaxMarks}</strong></span>
            <span>Total <strong>{result.totalMarksObtained} / {result.totalMarks}</strong></span>
          </section>
        )}
        {(<section className="rounded-2xl border border-border bg-card p-4 sm:p-6 space-y-4" aria-label="Exam ranking">
             <div className="flex flex-wrap items-center justify-between gap-3">
               <h2 className="flex items-center gap-2 text-base font-semibold"><Trophy className="h-5 w-5 text-brand-500" /> Exam ranking</h2>
               <Button type="button" variant="outline" size="sm" disabled={isFetching} onClick={() => void refetch()}>{isFetching ? 'Refreshing…' : 'Refresh rank'}</Button>
             </div>
             {isError ? <p role="alert" className="text-sm text-muted-foreground">Could not refresh your rank. Please retry.</p> :
              hasRank && rankStatus !== 'practice' && rankStatus !== 'inactive' && rankStatus !== 'pending-grading' ? (
               <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                 <div className="rounded-xl bg-brand-500/10 p-4"><p className="text-sm text-muted-foreground">Exam rank · All batches</p><p className="text-3xl font-bold tabular-nums text-brand-700 dark:text-brand-400">#{result.rank}</p><p className="text-xs text-muted-foreground">Among {result.totalParticipants} graded participants</p></div>
                 <div className="rounded-xl bg-muted p-4"><p className="text-sm text-muted-foreground">Batch rank</p><p className="text-2xl font-bold tabular-nums">{Number.isSafeInteger(result.batchStanding?.rank) && result.batchStanding.rank > 0 ? '#' + result.batchStanding.rank + ' / ' + result.batchStanding.participants : 'Unavailable'}</p></div>
                 <div className="rounded-xl bg-muted p-4"><p className="text-sm text-muted-foreground">Highest score</p><p className="text-2xl font-bold tabular-nums">{Number.isFinite(result.highestMarks) ? result.highestMarks : 'Unavailable'}</p></div>
               </div>
             ) : <p className="text-sm text-muted-foreground">{rankMessage}</p>}
             <p className="text-xs text-muted-foreground">Rank is based on exam marks, not XP, and may change as more results are graded.</p>
           </section>
         )}

         {(duplicateMarks ?? 0) > 0 && <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 space-y-1"><p className="font-bold text-amber-800 dark:text-amber-300">Duplicate marks: {duplicateMarks}</p><p className="text-sm">একই প্রশ্নে একাধিক উত্তর দাগানো হয়েছে। নিচে প্রতিটি প্রশ্নের Duplicate mark status ও প্রাপ্ত marks দেখুন।</p></div>}
         {/* 3. Detailed Question Breakdown */}
         <div className="rounded-2xl sm:rounded-3xl md:rounded-[3rem] border border-border dark:border-border/50 bg-background p-2 sm:p-6 md:p-10 space-y-6 sm:space-y-8">
            <div className="flex items-center gap-3">
               <Binary className="h-4 w-4 text-muted-foreground dark:text-muted-foreground/50" />
               <h2 className="text-xs font-black uppercase tracking-[0.4em] text-muted-foreground dark:text-muted-foreground/50">Question-by-Question Analysis</h2>
            </div>

            {!isExamCompleted ? (
               <div className="flex flex-col items-center justify-center p-8 sm:p-16 text-center space-y-6 border border-dashed border-border rounded-2xl bg-muted/20">
                  <div className="h-20 w-20 rounded-full bg-brand-500/10 flex items-center justify-center mb-2">
                     <Lock className="h-8 w-8 text-brand-700 dark:text-brand-500" />
                  </div>
                  <div className="space-y-4 max-w-lg">
                     <h3 className="text-xl sm:text-2xl font-black italic uppercase text-foreground">Answers not yet available</h3>

                     <div className="py-4 border-y border-border dark:border-border/50">
                        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground dark:text-muted-foreground/50 block mb-2">Your Score</span>
                        <div className="flex items-baseline justify-center gap-1">
                           <span className={cn("text-4xl font-black italic", result.isPassed ? "text-brand-700 dark:text-brand-500" : "text-red-700 dark:text-red-500")}>{result.totalMarksObtained}</span>
                           <span className="text-sm font-bold text-muted-foreground dark:text-muted-foreground/50">/ {result.totalMarks}</span>
                        </div>
                     </div>

                     <p className="text-sm font-medium text-muted-foreground leading-relaxed mt-4">
                        The full result report and detailed solutions will be available after the exam period has ended. Please check back later.
                     </p>
                  </div>
               </div>
            ) : (
            <div className="grid gap-6">
               {result.answers.map((answer: any, idx: number) => {
                 const examQuestion = result.exam?.questions?.find((q: any) => String(q._id) === String(answer.questionId));
                 const duplicateMark = isOmrDuplicateMark(result.submissionSource, answer.studentAnswer);
                 const isUnattempted = !answer.studentAnswer || answer.studentAnswer.trim() === '';

                 // Determine the correct answer text
                 let correctAnswerText = '';
                 let correctOptionIndex = -1;
                 if (examQuestion) {
                    if (examQuestion.type === 'mcq' || examQuestion.type === 'true_false') {
                        correctOptionIndex = String(examQuestion.correctAnswer || '').trim().toUpperCase().charCodeAt(0) - 65;
                        correctAnswerText = String(examQuestion.options?.[correctOptionIndex] || examQuestion.correctAnswer || '').trim();
                    } else {
                        correctAnswerText = String(examQuestion.correctAnswer || '').trim();
                    }
                 }

                 // Status styling
                 let statusColor = "border-border bg-muted/50";
                 let statusBadge = "bg-muted text-muted-foreground dark:text-muted-foreground/50";
                 let statusText = "Skipped";
                 let StatusIcon = Binary;

                 if (duplicateMark) {
                     statusColor = "border-amber-500/30 bg-amber-500/5";
                     statusBadge = "bg-amber-500/10 text-amber-800 dark:text-amber-300";
                     statusText = "Duplicate mark";
                     StatusIcon = XCircle;
                 } else if (!isUnattempted) {
                     if (answer.isCorrect) {
                         statusColor = "border-brand-500/20 bg-brand-500/[0.03]";
                         statusBadge = "bg-brand-500/10 text-brand-700 dark:text-brand-500";
                         statusText = "Correct";
                         StatusIcon = CheckCircle2;
                     } else {
                         statusColor = "border-red-500/20 bg-red-500/[0.03]";
                         statusBadge = "bg-red-500/10 text-red-700 dark:text-red-500";
                         statusText = "Wrong";
                         StatusIcon = XCircle;
                     }
                 }

                 const isMcqType = examQuestion?.type === 'mcq' || examQuestion?.type === 'true_false';

                 return (
                 <div key={idx} className={cn("rounded-2xl sm:rounded-3xl border p-3 sm:p-5 md:p-8 transition-all space-y-3 sm:space-y-5", statusColor)}>
                    {/* Question Header */}
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                       <div className="flex items-start gap-3 md:gap-4 min-w-0 flex-1">
                          <div className="flex items-center gap-2 shrink-0 mt-1">
                             <span className="text-[10px] font-black text-muted-foreground dark:text-muted-foreground/50 tabular-nums w-6">Q{idx + 1}</span>
                             <div className={cn("h-7 w-7 rounded-lg flex items-center justify-center shrink-0", statusBadge)}>
                                <StatusIcon className="h-3.5 w-3.5" />
                             </div>
                          </div>
                          <div className="min-w-0 flex-1">
                             {/* Question Text */}
                             {examQuestion?.questionText && (
                                <p className="text-sm md:text-base font-semibold text-foreground/90 leading-relaxed mb-1">
                                   <MathRenderer content={examQuestion.questionText} />
                                </p>
                             )}
                             {examQuestion?.questionImageUrl && (
                                <div className="mt-2 mb-4 rounded-xl overflow-hidden bg-background/50 p-2 border border-border">
                                   <img
                                      src={examQuestion.questionImageUrl}
                                      alt="Question Illustration"
                                      className="max-w-full max-h-[250px] object-contain mx-auto"
                                   />
                                </div>
                             )}
                             <div className="flex items-center gap-3 mt-1">
                                <Badge variant="outline" className={cn("text-[8px] font-black uppercase tracking-widest border-none h-5 px-2", statusBadge)}>
                                   {statusText}
                                </Badge>
                                {examQuestion?.marks && (
                                   <span className="text-[9px] font-bold text-muted-foreground dark:text-muted-foreground/40">{examQuestion.marks} marks</span>
                                )}
                             </div>
                          </div>
                       </div>
                       <div className="text-left sm:text-right shrink-0 pl-10 sm:pl-0 mt-2 sm:mt-0">
                          <span className={cn("text-lg font-black tabular-nums", answer.marksObtained < 0 ? "text-red-700 dark:text-red-500" : answer.marksObtained > 0 ? "text-brand-700 dark:text-brand-500" : "text-muted-foreground dark:text-muted-foreground/50")}>{answer.marksObtained > 0 ? `+${answer.marksObtained}` : answer.marksObtained}</span>
                       </div>
                    </div>

                    {duplicateMark && <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-sm">একাধিক উত্তর দাগানো: এই প্রশ্নে OMR-এ একাধিক option দাগানো হয়েছে। নির্দিষ্ট একটি উত্তর নির্বাচিত হিসেবে দেখানো যাচ্ছে না। এই প্রশ্নের প্রাপ্ত marks পাশে দেখানো হয়েছে।</p>}
                    {/* MCQ Options Grid */}
                    {isMcqType && examQuestion?.options && examQuestion.options.length > 0 && (
                       <div className="grid gap-2.5 ml-0 md:ml-[3.5rem]">
                          {examQuestion.options.map((option: string, optIdx: number) => {
                             const optionLabel = String.fromCharCode(65 + optIdx);
                             const isCorrectOption = optIdx === correctOptionIndex;
                             const studentAnsClean = String(answer.studentAnswer || '').trim().toUpperCase();
                             const isStudentPick = !duplicateMark && (studentAnsClean === String(option).trim().toUpperCase() || studentAnsClean === optionLabel);
                             const isWrongPick = isStudentPick && !answer.isCorrect;

                             let optionStyle = "border-border dark:border-border/50 bg-muted/50 text-muted-foreground dark:text-muted-foreground/80";
                             let labelStyle = "border-border text-muted-foreground dark:text-muted-foreground/50";
                             let iconEl = null;

                             if (isCorrectOption) {
                                optionStyle = "border-brand-500/30 bg-brand-500/[0.06] text-brand-700 dark:text-brand-400";
                                labelStyle = "border-brand-500/40 text-brand-700 dark:text-brand-500 bg-brand-500/10";
                                iconEl = <CheckCircle2 className="h-4 w-4 text-brand-700 dark:text-brand-500 shrink-0" />;
                             }
                             if (isWrongPick) {
                                optionStyle = "border-red-500/30 bg-red-500/[0.06] text-red-700 dark:text-red-400";
                                labelStyle = "border-red-500/40 text-red-700 dark:text-red-500 bg-red-500/10";
                                iconEl = <XCircle className="h-4 w-4 text-red-700 dark:text-red-500 shrink-0" />;
                             }
                             // If student picked the correct one
                             if (isStudentPick && answer.isCorrect) {
                                optionStyle = "border-brand-500/40 bg-brand-500/10 text-brand-700 dark:text-brand-300 shadow-[0_0_20px_rgba(16,185,129,0.05)]";
                                labelStyle = "border-brand-500 text-foreground bg-brand-600";
                                iconEl = <CheckCircle2 className="h-4 w-4 text-brand-700 dark:text-brand-400 shrink-0" />;
                             }

                             return (
                                <div key={optIdx} className={cn("flex items-center gap-2 sm:gap-3 p-2 sm:p-3 md:p-4 rounded-2xl border transition-all", optionStyle)}>
                                   <div className={cn("h-7 w-7 rounded-full border-2 flex items-center justify-center text-[10px] font-black shrink-0", labelStyle)}>
                                      {optionLabel}
                                   </div>
                                   <span className="text-sm font-medium leading-relaxed flex-1 break-words">
                                      {option && <MathRenderer content={option} />}
                                      {examQuestion.optionImageUrls && examQuestion.optionImageUrls[optIdx] && (
                                         <div className="mt-2">
                                            <img
                                               src={examQuestion.optionImageUrls[optIdx]}
                                               alt={`Option ${optionLabel}`}
                                               className="max-h-[100px] object-contain rounded-md border border-border dark:border-border/50"
                                            />
                                         </div>
                                      )}
                                   </span>
                                   {iconEl}
                                   {isStudentPick && (
                                      <span className="text-[8px] font-black uppercase tracking-widest text-muted-foreground dark:text-muted-foreground/50 shrink-0 hidden sm:inline-block">Your choice</span>
                                   )}
                                </div>
                             );
                          })}
                       </div>
                    )}

                    {/* Non-MCQ Answer Display */}
                    {!isMcqType && (
                       <div className="ml-0 md:ml-[3.5rem] space-y-3">
                          {!isUnattempted && (
                             <div className={cn("p-4 rounded-2xl border", answer.isCorrect ? "border-brand-500/20 bg-brand-500/5" : "border-red-500/20 bg-red-500/5")}>
                                <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground dark:text-muted-foreground/50 block mb-1">Your Answer</span>
                                <p className={cn("text-sm font-semibold leading-relaxed", answer.isCorrect ? "text-brand-700 dark:text-brand-400" : "text-red-700 dark:text-red-400")}>{duplicateMark ? 'Duplicate mark — একাধিক উত্তর দাগানো' : answer.studentAnswer}</p>
                             </div>
                          )}
                          {(!answer.isCorrect || isUnattempted) && correctAnswerText && (
                             <div className="p-4 rounded-2xl border border-brand-500/20 bg-brand-500/5">
                                <span className="text-[9px] font-black uppercase tracking-widest text-brand-700 dark:text-brand-500/60 block mb-1">Correct Answer</span>
                                <p className="text-sm font-semibold text-brand-700 dark:text-brand-400 leading-relaxed">{correctAnswerText}</p>
                             </div>
                          )}
                       </div>
                    )}

                    {/* Solution / Explanation */}
                    {(examQuestion?.explanation || examQuestion?.explanationImageUrl) && (
                       <div className="ml-0 md:ml-[3.5rem] p-5 rounded-2xl bg-blue-500/[0.04] border border-blue-500/10">
                          <div className="flex items-center gap-2 mb-3">
                             <Zap className="h-3.5 w-3.5 text-blue-700 dark:text-blue-500" />
                             <span className="text-[9px] font-black uppercase tracking-widest text-blue-700 dark:text-blue-500">Solution</span>
                          </div>
                          {examQuestion?.explanation && (
                            <p className="text-sm font-medium text-foreground/90 whitespace-pre-wrap leading-relaxed">
                               <MathRenderer content={examQuestion.explanation} />
                            </p>
                          )}
                          {examQuestion?.explanationImageUrl && (
                            <div className="mt-3 rounded-xl overflow-hidden border border-blue-500/20 max-w-2xl bg-white">
                               <img src={examQuestion.explanationImageUrl} alt="Solution" className="w-full h-auto object-contain" />
                            </div>
                          )}
                       </div>
                    )}
                 </div>
                 );
               })}
            </div>
            )}
         </div>

         {/* 4. Navigation Actions */}
         <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6 pt-6 sm:pt-10 no-print" data-html2canvas-ignore="true">
            <Button
               onClick={() => router.push('/dashboard')}
               className="h-14 sm:h-16 px-6 sm:px-12 rounded-[2rem] bg-white text-black hover:bg-brand-500 transition-all font-black uppercase tracking-[0.2em] text-[9px] sm:text-[10px] group shadow-2xl shadow-brand-500/10 w-full sm:w-auto"
            >
               Return to Dashboard <ArrowRight className="ml-3 h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Button>
            <Button
               variant="outline"
               onClick={handleDownloadPDF}
               className="h-14 sm:h-16 px-6 sm:px-10 rounded-[2rem] border-border bg-muted/50 hover:bg-muted text-foreground font-black uppercase tracking-[0.2em] text-[9px] sm:text-[10px] w-full sm:w-auto"
            >
               Download Result PDF <Download className="ml-3 h-4 w-4" />
            </Button>
         </div>

      </div>

      {/* HIDDEN PROFESSIONAL TRANSCRIPT LAYER (ONLY FOR PDF DOWNLOAD) - UDVASH STYLE */}
      <div id="pdf-transcript-layer" style={{ position: 'fixed', left: '-9999px', top: 0, width: '1200px', background: 'white', color: 'black', padding: '60px' }}>
         {result && (
            <div style={{ fontFamily: 'Arial, sans-serif' }}>
               {/* 1. Header Section */}
               <div style={{ textAlign: 'center', marginBottom: '40px' }}>
                  <div style={{ height: '80px', width: '300px', background: '#f8fafc', margin: '0 auto 10px', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px dashed #cbd5e1' }}>
                     <span style={{ fontSize: '10px', fontWeight: 'bold', color: '#94a3b8' }}>INSTITUTIONAL LOGO SPACE</span>
                  </div>
                  <h1 style={{ fontSize: '28px', fontWeight: '900', color: '#1e3a8a', margin: '0 0 5px 0', letterSpacing: '1px' }}>EXAM RESULT TRANSCRIPT</h1>
               </div>

               {/* 2. Student Info Grid (Udvash Style) */}
               <table style={{ width: '100%', borderCollapse: 'collapse', border: '2px solid black', marginBottom: '40px' }}>
                  <tbody>
                     <tr>
                        <th style={{ padding: '10px', border: '1px solid black', fontSize: '11px', fontWeight: '900', textTransform: 'uppercase', background: '#f8fafc', width: '15%' }}>Reg. No</th>
                        <td style={{ padding: '10px', border: '1px solid black', fontSize: '12px', fontWeight: 'bold', width: '20%' }}>{result.student?.studentId || 'N/A'}</td>
                        <th style={{ padding: '10px', border: '1px solid black', fontSize: '11px', fontWeight: '900', textTransform: 'uppercase', background: '#f8fafc', width: '15%' }}>Student Name</th>
                        <td style={{ padding: '10px', border: '1px solid black', fontSize: '12px', fontWeight: 'bold' }}>{result.student?.user?.fullName || 'N/A'}</td>
                     </tr>
                     <tr>
                        <th style={{ padding: '10px', border: '1px solid black', fontSize: '11px', fontWeight: '900', textTransform: 'uppercase', background: '#f8fafc' }}>Course</th>
                        <td style={{ padding: '10px', border: '1px solid black', fontSize: '12px', fontWeight: 'bold' }}>{result.exam?.course?.title || 'N/A'}</td>
                        <th style={{ padding: '10px', border: '1px solid black', fontSize: '11px', fontWeight: '900', textTransform: 'uppercase', background: '#f8fafc' }}>Batch</th>
                        <td style={{ padding: '10px', border: '1px solid black', fontSize: '12px', fontWeight: 'bold' }}>{result.student?.batch || 'N/A'}</td>
                     </tr>
                  </tbody>
               </table>

               {/* 3. Main Result Table (Udvash Style) */}
               <table style={{ width: '100%', borderCollapse: 'collapse', border: '2px solid black' }}>
                  <thead>
                     <tr style={{ background: '#f8fafc' }}>
                        <th style={{ padding: '15px', border: '1px solid black', fontSize: '11px', fontWeight: '900', textTransform: 'uppercase', textAlign: 'center', width: '30%' }}>Exam Name</th>
                        <th style={{ padding: '15px', border: '1px solid black', fontSize: '11px', fontWeight: '900', textTransform: 'uppercase', textAlign: 'center' }}>Correct</th>
                        <th style={{ padding: '15px', border: '1px solid black', fontSize: '11px', fontWeight: '900', textTransform: 'uppercase', textAlign: 'center' }}>Wrong</th>
                        <th style={{ padding: '15px', border: '1px solid black', fontSize: '11px', fontWeight: '900', textTransform: 'uppercase', textAlign: 'center' }}>Negative Marks</th>
                        <th style={{ padding: '15px', border: '1px solid black', fontSize: '11px', fontWeight: '900', textTransform: 'uppercase', textAlign: 'center', background: '#dcfce7' }}>Marks obtained</th>
                     </tr>
                  </thead>
                  <tbody>
                        <tr>
                           <td style={{ padding: '12px', border: '1px solid black', fontSize: '11px', fontWeight: 'bold' }}>{result.exam?.title}</td>
                           <td style={{ padding: '12px', border: '1px solid black', fontSize: '11px', textAlign: 'center', color: '#16a34a', fontWeight: 'bold' }}>{result.totalCorrect || 0}</td>
                           <td style={{ padding: '12px', border: '1px solid black', fontSize: '11px', textAlign: 'center', color: '#dc2626', fontWeight: 'bold' }}>{result.totalWrong || 0}</td>
                           <td style={{ padding: '12px', border: '1px solid black', fontSize: '11px', textAlign: 'center', color: '#ea580c', fontWeight: 'bold' }}>-{result.totalNegativeMarks || 0}</td>
                           <td style={{ padding: '12px', border: '1px solid black', fontSize: '12px', textAlign: 'center', fontWeight: '900', color: '#1e3a8a', background: '#dcfce7' }}>{result.totalMarksObtained}</td>
                        </tr>
                  </tbody>
               </table>

               {result.writtenMaxMarks > 0 && <p style={{ fontSize: '12px', marginTop: '8px' }}>
                  Net MCQ {result.netMcqMarks} · Written {result.writtenAbsent ? 'Absent · ' : ''}{result.writtenMarks} / {result.writtenMaxMarks}
               </p>}
               {/* 4. Detailed Answers Section (Only in student version) */}
               <h3 style={{ fontSize: '14px', fontWeight: '900', textTransform: 'uppercase', margin: '40px 0 10px 0', borderBottom: '2px solid black', paddingBottom: '5px' }}>Question-by-Question Analysis</h3>
               {!isExamCompleted ? (
                  <p style={{ fontSize: '11px', color: '#64748b', textAlign: 'center', margin: '20px 0', fontStyle: 'italic' }}>
                     The full result report and detailed solutions will be available after the exam period has ended.
                  </p>
               ) : (
                  <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #e2e8f0' }}>
                     <thead>
                        <tr style={{ background: '#f8fafc' }}>
                           <th style={{ padding: '10px', border: '1px solid #e2e8f0', fontSize: '10px', fontWeight: 'bold', textAlign: 'left', width: '10%' }}>Q. No</th>
                           <th style={{ padding: '10px', border: '1px solid #e2e8f0', fontSize: '10px', fontWeight: 'bold', textAlign: 'center', width: '20%' }}>Result</th>
                           <th style={{ padding: '10px', border: '1px solid #e2e8f0', fontSize: '10px', fontWeight: 'bold', textAlign: 'center', width: '20%' }}>Marks</th>
                        </tr>
                     </thead>
                     <tbody>
                        {result.answers?.map((answer: any, idx: number) => (
                           <tr key={idx} style={{ background: answer.isCorrect ? '#f0fdf4' : '#fef2f2' }}>
                              <td style={{ padding: '8px 10px', border: '1px solid #e2e8f0', fontSize: '10px', fontWeight: 'bold' }}>Question {idx + 1}</td>
                              <td style={{ padding: '8px 10px', border: '1px solid #e2e8f0', fontSize: '10px', textAlign: 'center', color: answer.isCorrect ? '#16a34a' : '#dc2626', fontWeight: 'bold' }}>
                                 {isOmrDuplicateMark(result.submissionSource, answer.studentAnswer) ? "Duplicate mark" : !answer.studentAnswer?.trim() ? "Skipped" : answer.isCorrect ? "Correct" : "Wrong"}
                              </td>
                              <td style={{ padding: '8px 10px', border: '1px solid #e2e8f0', fontSize: '10px', textAlign: 'center', fontWeight: 'bold' }}>{answer.marksObtained}</td>
                           </tr>
                        ))}
                     </tbody>
                  </table>
               )}

               {/* 5. Signature Section */}
               <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '150px', marginTop: '80px', padding: '0 50px' }}>
                  <div style={{ textAlign: 'center' }}>
                     <div style={{ borderTop: '2px solid black', width: '250px', margin: '0 auto 5px' }}></div>
                     <span style={{ fontSize: '11px', fontWeight: '900', textTransform: 'uppercase' }}>Branch Manager</span>
                     <p style={{ fontSize: '10px', margin: '5px 0 0 0', color: '#64748b' }}>Date: ________________</p>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                     <div style={{ borderTop: '2px solid black', width: '250px', margin: '0 auto 5px' }}></div>
                     <span style={{ fontSize: '11px', fontWeight: '900', textTransform: 'uppercase' }}>Guardian</span>
                     <p style={{ fontSize: '10px', margin: '5px 0 0 0', color: '#64748b' }}>Date: ________________</p>
                  </div>
               </div>

               {/* 6. Institutional Footer */}
               <div style={{ marginTop: '100px', textAlign: 'center', borderTop: '1px solid #e2e8f0', paddingTop: '20px' }}>
                  <p style={{ fontSize: '9px', fontWeight: 'bold', color: '#64748b', textTransform: 'uppercase', letterSpacing: '2px', margin: 0 }}>Keep Striving for Excellence. Your Hard Work is Your Best Asset.</p>
               </div>
            </div>
         )}
      </div>
    </div>
  );
}
