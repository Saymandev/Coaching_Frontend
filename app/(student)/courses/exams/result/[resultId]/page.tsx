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
  Download
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { MathRenderer } from '@/components/ui/math-renderer';

export default function ExamResultPage() {
  const { resultId } = useParams();
  const router = useRouter();

  const { data: result, isLoading } = useQuery({
    queryKey: ['exam-result', resultId],
    queryFn: async () => {
      const { data } = await api.get<any>(`/result/${resultId}`);
      return data;
    },
    enabled: !!resultId,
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
      console.error('PDF Precision Protocol Failed:', error);
      window.print();
    }
  };

  if (isLoading) return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center space-y-4">
       <Binary className="h-12 w-12 text-blue-500 animate-pulse" />
       <p className="text-[10px] font-black uppercase tracking-[0.4em] text-white/40">Analyzing Statistical Deviations...</p>
    </div>
  );

  if (!result) return null;

  const percentage = (result.totalMarksObtained / (result.totalMarks || 100)) * 100;
  const isPerfect = percentage === 100;

  return (
    <div className="min-h-screen bg-black text-white p-8 lg:p-20 overflow-hidden relative">
      {/* Background Decor */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-emerald-500/5 blur-[120px] rounded-full -translate-y-1/2 translate-x-1/2" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-500/5 blur-[120px] rounded-full translate-y-1/2 -translate-x-1/2" />

      <div className="max-w-5xl mx-auto space-y-12 relative z-10" id="result-content">
         
         {/* 1. Ritual Header */}
         <div className="flex flex-col items-center text-center space-y-6">
            <motion.div 
               initial={{ scale: 0, rotate: -20 }}
               animate={{ scale: 1, rotate: 0 }}
               className="h-24 w-24 rounded-3xl bg-gradient-to-br from-emerald-500/20 to-blue-500/20 border border-white/10 flex items-center justify-center shadow-2xl relative"
            >
               {result.isPassed ? (
                  <Trophy className="h-12 w-12 text-emerald-500" />
               ) : (
                  <ShieldCheck className="h-12 w-12 text-red-500" />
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
               <h1 className="text-4xl lg:text-6xl font-black uppercase italic tracking-tighter">
                  Protocol <span className={result.isPassed ? "text-emerald-500" : "text-red-500"}>
                    {result.isPassed ? "Successful" : "Failed"}
                  </span>
               </h1>
               <p className="text-[10px] font-black uppercase tracking-[0.5em] text-white/30 italic">Assessment Summary: {result.exam?.title}</p>
            </div>
         </div>

          {/* 2. Primary Metrics HUD */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
             <div className="p-8 rounded-[2.5rem] bg-emerald-500/5 border border-emerald-500/10 flex flex-col items-center justify-center gap-2 group hover:border-emerald-500/20 transition-all">
                <CheckCircle2 className="h-5 w-5 text-emerald-500 mb-2" />
                <span className="text-3xl font-black italic text-emerald-500">{result.totalCorrect || 0}</span>
                <span className="text-[8px] font-black uppercase tracking-widest text-emerald-500/40">Correct Answers</span>
             </div>

             <div className="p-8 rounded-[2.5rem] bg-red-500/5 border border-red-500/10 flex flex-col items-center justify-center gap-2 group hover:border-red-500/20 transition-all">
                <XCircle className="h-5 w-5 text-red-500 mb-2" />
                <span className="text-3xl font-black italic text-red-500">{result.totalWrong || 0}</span>
                <span className="text-[8px] font-black uppercase tracking-widest text-red-500/40">Incorrect Answers</span>
             </div>

             <div className="p-8 rounded-[2.5rem] bg-amber-500/5 border border-amber-500/10 flex flex-col items-center justify-center gap-2 group hover:border-amber-500/20 transition-all">
                <Star className="h-5 w-5 text-amber-500 mb-2" />
                <span className="text-3xl font-black italic text-amber-500">
                   {result.totalNegativeMarks > 0 ? `-${result.totalNegativeMarks}` : '0'}
                </span>
                <span className="text-[8px] font-black uppercase tracking-widest text-amber-500/40">Negative Penalty</span>
             </div>

             <div className="p-8 rounded-[2.5rem] bg-blue-500/5 border border-blue-500/10 flex flex-col items-center justify-center gap-2 group hover:border-blue-500/20 transition-all">
                <Trophy className="h-5 w-5 text-blue-500 mb-2" />
                <div className="flex items-baseline gap-1">
                   <span className="text-3xl font-black italic text-blue-500">#{result.rank}</span>
                   <span className="text-[10px] font-bold text-blue-500/20">/ {result.totalParticipants}</span>
                </div>
                <span className="text-[8px] font-black uppercase tracking-widest text-blue-500/40">Merit Position</span>
             </div>

             <div className="p-8 rounded-[2.5rem] bg-white/[0.05] border border-white/10 flex flex-col items-center justify-center gap-2 group hover:border-white/20 transition-all relative overflow-hidden">
                <div className={cn(
                  "absolute inset-0 bg-gradient-to-br opacity-[0.03]",
                  result.isPassed ? "from-emerald-500" : "from-red-500"
                )} />
                <Target className={cn("h-5 w-5 mb-2", result.isPassed ? "text-emerald-500" : "text-red-500")} />
                <div className="flex items-baseline gap-1">
                   <span className="text-3xl font-black italic text-white">{result.totalMarksObtained}</span>
                   <span className="text-xs font-bold text-white/20">/ {result.totalMarks}</span>
                </div>
                <span className="text-[8px] font-black uppercase tracking-widest text-muted-foreground/40">Marks Obtained</span>
             </div>
          </div>

         {/* 3. Detailed Question Breakdown */}
         <div className="rounded-[3rem] border border-white/5 bg-[#050505] p-6 md:p-10 space-y-8">
            <div className="flex items-center gap-3">
               <Binary className="h-4 w-4 text-white/40" />
               <h2 className="text-xs font-black uppercase tracking-[0.4em] text-white/40">Question-by-Question Analysis</h2>
            </div>

            <div className="grid gap-6">
               {result.answers.map((answer: any, idx: number) => {
                 const examQuestion = result.exam?.questions?.find((q: any) => String(q._id) === String(answer.questionId));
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
                 let statusColor = "border-white/10 bg-white/5";
                 let statusBadge = "bg-white/10 text-white/40";
                 let statusText = "Skipped";
                 let StatusIcon = Binary;
                 
                 if (!isUnattempted) {
                     if (answer.isCorrect) {
                         statusColor = "border-emerald-500/20 bg-emerald-500/[0.03]";
                         statusBadge = "bg-emerald-500/10 text-emerald-500";
                         statusText = "Correct";
                         StatusIcon = CheckCircle2;
                     } else {
                         statusColor = "border-red-500/20 bg-red-500/[0.03]";
                         statusBadge = "bg-red-500/10 text-red-500";
                         statusText = "Wrong";
                         StatusIcon = XCircle;
                     }
                 }
                 
                 const isMcqType = examQuestion?.type === 'mcq' || examQuestion?.type === 'true_false';
                 
                 return (
                 <div key={idx} className={cn("rounded-3xl border p-5 md:p-8 transition-all space-y-5", statusColor)}>
                    {/* Question Header */}
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                       <div className="flex items-start gap-3 md:gap-4 min-w-0 flex-1">
                          <div className="flex items-center gap-2 shrink-0 mt-1">
                             <span className="text-[10px] font-black text-white/30 tabular-nums w-6">Q{idx + 1}</span>
                             <div className={cn("h-7 w-7 rounded-lg flex items-center justify-center shrink-0", statusBadge)}>
                                <StatusIcon className="h-3.5 w-3.5" />
                             </div>
                          </div>
                          <div className="min-w-0 flex-1">
                             {/* Question Text */}
                             {examQuestion?.questionText && (
                                <p className="text-sm md:text-base font-semibold text-white/90 leading-relaxed mb-1">
                                   <MathRenderer content={examQuestion.questionText} />
                                </p>
                             )}
                             {examQuestion?.questionImageUrl && (
                                <div className="mt-2 mb-4 rounded-xl overflow-hidden bg-black/50 p-2 border border-white/10">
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
                                   <span className="text-[9px] font-bold text-muted-foreground/40">{examQuestion.marks} marks</span>
                                )}
                             </div>
                          </div>
                       </div>
                       <div className="text-left sm:text-right shrink-0 pl-10 sm:pl-0 mt-2 sm:mt-0">
                          <span className={cn("text-lg font-black tabular-nums", answer.marksObtained < 0 ? "text-red-500" : answer.marksObtained > 0 ? "text-emerald-500" : "text-white/30")}>{answer.marksObtained > 0 ? `+${answer.marksObtained}` : answer.marksObtained}</span>
                       </div>
                    </div>

                    {/* MCQ Options Grid */}
                    {isMcqType && examQuestion?.options && examQuestion.options.length > 0 && (
                       <div className="grid gap-2.5 ml-0 md:ml-[3.5rem]">
                          {examQuestion.options.map((option: string, optIdx: number) => {
                             const optionLabel = String.fromCharCode(65 + optIdx);
                             const isCorrectOption = optIdx === correctOptionIndex;
                             const studentAnsClean = String(answer.studentAnswer || '').trim().toUpperCase();
                             const isStudentPick = studentAnsClean === String(option).trim().toUpperCase() || studentAnsClean === optionLabel;
                             const isWrongPick = isStudentPick && !answer.isCorrect;
                             
                             let optionStyle = "border-white/5 bg-white/[0.02] text-white/50";
                             let labelStyle = "border-white/10 text-white/20";
                             let iconEl = null;
                             
                             if (isCorrectOption) {
                                optionStyle = "border-emerald-500/30 bg-emerald-500/[0.06] text-emerald-400";
                                labelStyle = "border-emerald-500/40 text-emerald-500 bg-emerald-500/10";
                                iconEl = <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />;
                             }
                             if (isWrongPick) {
                                optionStyle = "border-red-500/30 bg-red-500/[0.06] text-red-400";
                                labelStyle = "border-red-500/40 text-red-500 bg-red-500/10";
                                iconEl = <XCircle className="h-4 w-4 text-red-500 shrink-0" />;
                             }
                             // If student picked the correct one
                             if (isStudentPick && answer.isCorrect) {
                                optionStyle = "border-emerald-500/40 bg-emerald-500/10 text-emerald-300 shadow-[0_0_20px_rgba(16,185,129,0.05)]";
                                labelStyle = "border-emerald-500 text-white bg-emerald-600";
                                iconEl = <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />;
                             }
                             
                             return (
                                <div key={optIdx} className={cn("flex items-center gap-3 p-3 md:p-4 rounded-2xl border transition-all", optionStyle)}>
                                   <div className={cn("h-7 w-7 rounded-full border-2 flex items-center justify-center text-[10px] font-black shrink-0", labelStyle)}>
                                      {optionLabel}
                                   </div>
                                   <span className="text-sm font-medium leading-relaxed flex-1 break-words">
                                      <MathRenderer content={option} />
                                   </span>
                                   {iconEl}
                                   {isStudentPick && (
                                      <span className="text-[8px] font-black uppercase tracking-widest text-white/30 shrink-0 hidden sm:inline-block">Your Pick</span>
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
                             <div className={cn("p-4 rounded-2xl border", answer.isCorrect ? "border-emerald-500/20 bg-emerald-500/5" : "border-red-500/20 bg-red-500/5")}>
                                <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/50 block mb-1">Your Answer</span>
                                <p className={cn("text-sm font-semibold leading-relaxed", answer.isCorrect ? "text-emerald-400" : "text-red-400")}>{answer.studentAnswer}</p>
                             </div>
                          )}
                          {(!answer.isCorrect || isUnattempted) && correctAnswerText && (
                             <div className="p-4 rounded-2xl border border-emerald-500/20 bg-emerald-500/5">
                                <span className="text-[9px] font-black uppercase tracking-widest text-emerald-500/60 block mb-1">Correct Answer</span>
                                <p className="text-sm font-semibold text-emerald-400 leading-relaxed">{correctAnswerText}</p>
                             </div>
                          )}
                       </div>
                    )}

                    {/* Solution / Explanation */}
                    {(examQuestion?.explanation || examQuestion?.explanationImageUrl) && (
                       <div className="ml-0 md:ml-[3.5rem] p-5 rounded-2xl bg-blue-500/[0.04] border border-blue-500/10">
                          <div className="flex items-center gap-2 mb-3">
                             <Zap className="h-3.5 w-3.5 text-blue-500" />
                             <span className="text-[9px] font-black uppercase tracking-widest text-blue-500">Solution</span>
                          </div>
                          {examQuestion?.explanation && (
                            <p className="text-sm font-medium text-white/70 whitespace-pre-wrap leading-relaxed">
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
         </div>

         {/* 4. Navigation Actions */}
         <div className="flex items-center justify-center gap-6 pt-10 no-print" data-html2canvas-ignore="true">
            <Button 
               onClick={() => router.push('/dashboard')}
               className="h-16 px-12 rounded-[2rem] bg-white text-black hover:bg-emerald-500 transition-all font-black uppercase tracking-[0.2em] text-[10px] group shadow-2xl shadow-emerald-500/10"
            >
               Return to Nexus <ArrowRight className="ml-3 h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Button>
            <Button 
               variant="outline" 
               onClick={handleDownloadPDF}
               className="h-16 px-10 rounded-[2rem] border-white/10 bg-white/5 hover:bg-white/10 text-white font-black uppercase tracking-[0.2em] text-[10px]"
            >
               Secure Result Download <Download className="ml-3 h-4 w-4" />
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
                  <h1 style={{ fontSize: '28px', fontWeight: '900', color: '#1e3a8a', margin: '0 0 5px 0', letterSpacing: '1px' }}>INSTITUTIONAL PERFORMANCE AUDIT</h1>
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
                        <th rowSpan={2} style={{ padding: '15px', border: '1px solid black', fontSize: '11px', fontWeight: '900', textTransform: 'uppercase', textAlign: 'center', width: '25%' }}>Exam Name</th>
                        <th rowSpan={2} style={{ padding: '15px', border: '1px solid black', fontSize: '11px', fontWeight: '900', textTransform: 'uppercase', textAlign: 'center' }}>Correct</th>
                        <th rowSpan={2} style={{ padding: '15px', border: '1px solid black', fontSize: '11px', fontWeight: '900', textTransform: 'uppercase', textAlign: 'center' }}>Wrong</th>
                        <th rowSpan={2} style={{ padding: '15px', border: '1px solid black', fontSize: '11px', fontWeight: '900', textTransform: 'uppercase', textAlign: 'center' }}>Negative Marks</th>
                        <th rowSpan={2} style={{ padding: '15px', border: '1px solid black', fontSize: '11px', fontWeight: '900', textTransform: 'uppercase', textAlign: 'center', background: '#dcfce7' }}>Obtained Marks</th>
                        <th rowSpan={2} style={{ padding: '15px', border: '1px solid black', fontSize: '11px', fontWeight: '900', textTransform: 'uppercase', textAlign: 'center' }}>Highest Marks</th>
                        <th colSpan={2} style={{ padding: '10px', border: '1px solid black', fontSize: '11px', fontWeight: '900', textTransform: 'uppercase', textAlign: 'center' }}>Merit Position</th>
                     </tr>
                     <tr style={{ background: '#f8fafc' }}>
                        <th style={{ padding: '8px', border: '1px solid black', fontSize: '10px', fontWeight: '900', textTransform: 'uppercase', textAlign: 'center' }}>Batch Rank</th>
                        <th style={{ padding: '8px', border: '1px solid black', fontSize: '10px', fontWeight: '900', textTransform: 'uppercase', textAlign: 'center' }}>Overall Rank</th>
                     </tr>
                  </thead>
                  <tbody>
                        <tr>
                           <td style={{ padding: '12px', border: '1px solid black', fontSize: '11px', fontWeight: 'bold' }}>{result.exam?.title}</td>
                           <td style={{ padding: '12px', border: '1px solid black', fontSize: '11px', textAlign: 'center', color: '#16a34a', fontWeight: 'bold' }}>{result.totalCorrect || 0}</td>
                           <td style={{ padding: '12px', border: '1px solid black', fontSize: '11px', textAlign: 'center', color: '#dc2626', fontWeight: 'bold' }}>{result.totalWrong || 0}</td>
                           <td style={{ padding: '12px', border: '1px solid black', fontSize: '11px', textAlign: 'center', color: '#ea580c', fontWeight: 'bold' }}>-{result.totalNegativeMarks || 0}</td>
                           <td style={{ padding: '12px', border: '1px solid black', fontSize: '12px', textAlign: 'center', fontWeight: '900', color: '#1e3a8a', background: '#dcfce7' }}>{result.totalMarksObtained}</td>
                           <td style={{ padding: '12px', border: '1px solid black', fontSize: '11px', textAlign: 'center', fontWeight: 'bold' }}>{result.highestMarks ?? result.exam?.totalMarks}</td>
                           <td style={{ padding: '12px', border: '1px solid black', fontSize: '11px', textAlign: 'center', fontWeight: 'bold', color: '#1e3a8a' }}>#{result.rank}</td>
                           <td style={{ padding: '12px', border: '1px solid black', fontSize: '11px', textAlign: 'center', fontWeight: 'bold', color: '#1e3a8a' }}>#{result.rank} / {result.totalParticipants}</td>
                        </tr>
                  </tbody>
               </table>

               {/* 4. Detailed Answers Section (Only in student version) */}
               <h3 style={{ fontSize: '14px', fontWeight: '900', textTransform: 'uppercase', margin: '40px 0 10px 0', borderBottom: '2px solid black', paddingBottom: '5px' }}>Sector Performance Analysis</h3>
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
                              {answer.isCorrect ? "Correct" : "Wrong"}
                           </td>
                           <td style={{ padding: '8px 10px', border: '1px solid #e2e8f0', fontSize: '10px', textAlign: 'center', fontWeight: 'bold' }}>{answer.marksObtained}</td>
                        </tr>
                     ))}
                  </tbody>
               </table>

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
