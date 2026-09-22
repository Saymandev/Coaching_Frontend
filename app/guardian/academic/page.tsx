'use client';

import { useState, useEffect } from 'react';
import { useGuardianNexus } from '@/hooks/api/use-guardian-nexus';
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  BarChart3, 
  TrendingUp, 
  Target,
  FileText,
  Calendar,
  ChevronRight,
  Award,
  Zap,
  Clock
} from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { format } from 'date-fns';
import { ResultService } from '@/services/result-service';
import { useToast } from '@/hooks/use-toast';

export default function AcademicMatrixPage() {
  const { wards, isWardsLoading } = useGuardianNexus();
  const [selectedWardId, setSelectedWardId] = useState<string | null>(null);
  const { toast } = useToast();
  const [isDownloading, setIsDownloading] = useState(false);
  
  useEffect(() => {
    if (!selectedWardId && wards.length > 0) {
      setSelectedWardId(wards[0]._id);
    }
  }, [wards, selectedWardId]);

  const { summary, isSummaryLoading, wardResults, isResultsLoading } = useGuardianNexus(selectedWardId || undefined);

  if (isWardsLoading) {
    return <div className="p-8 space-y-8 animate-pulse"><div className="h-40 bg-muted/50 rounded-[3rem]" /></div>;
  }

  if (wards.length === 0) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center space-y-6">
        <BarChart3 className="h-16 w-16 text-amber-500/20" />
        <h2 className="text-2xl font-black uppercase italic tracking-tighter">No Academic Data</h2>
        <p className="text-muted-foreground text-sm max-w-md">No students are currently linked to your account.</p>
      </div>
    );
  }

  const selectedWard = wards.find((w: any) => w._id === selectedWardId);

  const handleDownloadTranscript = async () => {
    if (!selectedWardId) return;
    
    setIsDownloading(true);
    try {
      const results = await ResultService.getStudentProgressReport(selectedWardId);
      
      if (!results || results.length === 0) {
        toast({ title: 'Notice', description: 'No examination results found for this student.' });
        return;
      }

      const printWindow = window.open('', '_blank');
      if (printWindow) {
        const rowsHtml = results.map((res: any, index: number) => {
          const date = new Date(res.submittedAt || res.createdAt).toLocaleDateString('en-US', {
            year: 'numeric', month: 'short', day: 'numeric'
          });
          const examTitle = res.exam?.title || 'Unknown Exam';
          const marksObtained = res.totalMarksObtained ?? 0;
          const totalMarks = res.exam?.totalMarks || res.totalMarks || 0;
          const correct = res.totalCorrect ?? 0;
          const wrong = res.totalWrong ?? 0;
          const skipped = res.totalSkipped ?? 0;
          const penalty = res.totalNegativeMarks ?? 0;
          const status = res.isPassed ? 'PASS' : 'FAIL';
          
          const highest = res.highestMark ?? 'N/A';
          
          return `
            <tr>
              <td style="text-align: center; border: 1px solid #000; padding: 6px; font-size: 11px; color: #000;">${index + 1}</td>
              <td style="border: 1px solid #000; padding: 6px 8px; font-size: 11px; color: #000;">${examTitle}</td>
              <td style="text-align: center; border: 1px solid #000; padding: 6px; font-size: 11px; color: #000;">${date}</td>
              <td style="text-align: center; border: 1px solid #000; padding: 6px; font-size: 11px; color: #000;">${correct}</td>
              <td style="text-align: center; border: 1px solid #000; padding: 6px; font-size: 11px; color: #000;">${wrong}</td>
              <td style="text-align: center; border: 1px solid #000; padding: 6px; font-size: 11px; color: #000;">${skipped}</td>
              <td style="text-align: center; border: 1px solid #000; padding: 6px; font-size: 11px; color: #000;">${penalty > 0 ? `-${penalty}` : '0'}</td>
              <td style="text-align: center; border: 1px solid #000; padding: 6px; font-size: 11px; color: #000; font-weight: bold;">${marksObtained} / ${totalMarks}</td>
              <td style="text-align: center; border: 1px solid #000; padding: 6px; font-size: 11px; color: #000; font-weight: bold;">${highest}</td>
              <td style="text-align: center; border: 1px solid #000; padding: 6px; font-size: 11px; color: #000; font-weight: bold;">${status}</td>
            </tr>
          `;
        }).join('');

        const studentName = (selectedWard?.user as any)?.fullName || 'Student';

        printWindow.document.write(`
          <!DOCTYPE html>
          <html>
            <head>
              <title>Progress_Report_${studentName.replace(/\s+/g, '_')}</title>
              <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&display=swap" rel="stylesheet">
              <style>
                @page { size: A4 portrait; margin: 15mm 15mm 20mm 15mm; }
                body { font-family: 'Outfit', sans-serif; color: #000000; margin: 0; padding: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; background-color: #ffffff; }
                .container { width: 100%; }
                .header-wrapper { border-bottom: 2px solid #000000; padding-bottom: 12px; margin-bottom: 20px; text-align: center; }
                .institution-title { font-size: 28px; font-weight: 900; letter-spacing: -0.05em; margin: 0 0 4px 0; text-transform: uppercase; color: #000000; }
                .report-title { font-size: 14px; font-weight: 700; letter-spacing: 0.2em; margin: 0; text-transform: uppercase; color: #000000; }
                .student-info-box { border: 2px solid #000000; padding: 12px 16px; margin-bottom: 20px; border-radius: 8px; background-color: #f8f9fa; }
                .info-row { display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 12px; }
                .info-row:last-child { margin-bottom: 0; }
                .info-label { font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #666; width: 120px; display: inline-block; }
                .info-value { font-weight: 600; color: #000; }
                table { width: 100%; border-collapse: collapse; margin-bottom: 20px; background-color: #ffffff; }
                th { background-color: #f1f5f9; border: 2px solid #000; padding: 10px 6px; font-size: 10px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; color: #000; text-align: center; }
                td { border: 1px solid #000; padding: 6px; font-size: 11px; color: #000; }
                .summary-box { border: 2px solid #000000; padding: 16px; margin-top: 30px; border-radius: 8px; background-color: #f8f9fa; }
                .summary-title { font-size: 14px; font-weight: 800; text-transform: uppercase; margin-top: 0; margin-bottom: 12px; border-bottom: 1px solid #ccc; padding-bottom: 8px; }
                .footer { margin-top: 40px; font-size: 10px; text-align: center; color: #666; font-weight: 500; border-top: 1px solid #ccc; padding-top: 12px; }
                .signature-section { margin-top: 50px; display: flex; justify-content: space-between; }
                .signature-box { width: 200px; text-align: center; border-top: 1px solid #000; padding-top: 5px; font-size: 11px; font-weight: 600; }
                @media print { .no-print { display: none !important; } }
              </style>
            </head>
            <body>
              <div class="container">
                <div class="no-print" style="margin-bottom: 20px; text-align: right;">
                  <button onclick="window.print()" style="background: #000; color: #fff; border: none; padding: 10px 20px; font-family: 'Outfit'; font-weight: bold; border-radius: 6px; cursor: pointer;">Print Document</button>
                </div>
                
                <div class="header-wrapper">
                  <h1 class="institution-title">Zahid Vai Coaching</h1>
                  <h2 class="report-title">Academic Progress Report</h2>
                </div>

                <div class="student-info-box">
                  <div class="info-row">
                    <div><span class="info-label">Student Name:</span> <span class="info-value">${studentName}</span></div>
                    <div><span class="info-label">Date Generated:</span> <span class="info-value">${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span></div>
                  </div>
                  <div class="info-row">
                    <div><span class="info-label">Student ID:</span> <span class="info-value">${selectedWard?.studentId || 'N/A'}</span></div>
                    <div><span class="info-label">Institution:</span> <span class="info-value">${selectedWard?.institution || 'N/A'}</span></div>
                  </div>
                  <div class="info-row">
                    <div><span class="info-label">Total Exams:</span> <span class="info-value">${results.length}</span></div>
                    <div><span class="info-label">Report Period:</span> <span class="info-value">Full History</span></div>
                  </div>
                </div>

                <table>
                  <thead>
                    <tr>
                      <th width="5%">#</th>
                      <th width="28%">Examination Title</th>
                      <th width="12%">Date</th>
                      <th width="8%">Correct</th>
                      <th width="8%">Wrong</th>
                      <th width="8%">Skip</th>
                      <th width="8%">Penalty</th>
                      <th width="10%">Score</th>
                      <th width="8%">Highest</th>
                      <th width="8%">Rank</th>
                      <th width="10%">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${rowsHtml}
                  </tbody>
                </table>
                
                <div class="summary-box">
                  <h3 class="summary-title">Performance Summary</h3>
                  <div style="display: flex; justify-content: space-between;">
                    <div>
                      <div class="info-row" style="margin-bottom: 8px;"><span class="info-label">Total Attended:</span> <span class="info-value">${results.length}</span></div>
                      <div class="info-row" style="margin-bottom: 8px;"><span class="info-label">Passed:</span> <span class="info-value">${results.filter((r: any) => r.isPassed).length}</span></div>
                      <div class="info-row"><span class="info-label">Failed:</span> <span class="info-value">${results.filter((r: any) => !r.isPassed).length}</span></div>
                    </div>
                    <div>
                      <div class="info-row" style="margin-bottom: 8px;"><span class="info-label">Pass Rate:</span> <span class="info-value">${results.length > 0 ? Math.round((results.filter((r: any) => r.isPassed).length / results.length) * 100) : 0}%</span></div>
                    </div>
                  </div>
                </div>

                <div class="signature-section">
                  <div class="signature-box">Guardian's Signature</div>
                  <div class="signature-box">Authorized Signature</div>
                </div>

                <div class="footer">
                  This is a system-generated document. For any discrepancies, please contact the administration.<br>
                  © ${new Date().getFullYear()} Zahid Vai Coaching. All rights reserved.
                </div>
              </div>
            </body>
          </html>
        `);
        printWindow.document.close();
        
        setTimeout(() => {
          printWindow.print();
        }, 500);
      } else {
        toast({ title: 'Error', description: 'Please allow popups to download the report.', variant: 'destructive' });
      }
    } catch (error) {
      console.error('Failed to generate report:', error);
      toast({ title: 'Error', description: 'Failed to generate progress report.', variant: 'destructive' });
    } finally {
      setIsDownloading(false);
    }
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Ward Selection Matrix */}
      <div className="flex flex-wrap items-center gap-4 bg-muted/50 p-2 rounded-3xl border border-border w-fit">
        {wards.map((ward: any) => (
          <button
            key={ward._id}
            onClick={() => setSelectedWardId(ward._id)}
            className={cn(
              "flex items-center gap-3 px-4 py-2 rounded-2xl transition-all border",
              selectedWardId === ward._id 
                ? "bg-amber-500 border-amber-500 text-black shadow-lg shadow-amber-500/20" 
                : "bg-transparent border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            <Avatar className="h-6 w-6 border border-black/10">
              <AvatarImage src={(ward.user as any).avatarUrl} />
              <AvatarFallback className="bg-background/20 text-[8px] font-black">{(ward.user as any).fullName?.[0]}</AvatarFallback>
            </Avatar>
            <span className="text-[10px] font-black uppercase tracking-widest">{(ward.user as any).fullName}</span>
          </button>
        ))}
      </div>

      <div className="space-y-4">
        <div className="flex items-center gap-2 text-amber-500">
           <Award className="h-4 w-4" />
           <span className="text-[10px] font-black uppercase tracking-[0.3em]">Academic Performance</span>
        </div>
        <h1 className="text-4xl md:text-6xl font-black tracking-tighter uppercase italic leading-none">
          Academic <span className="text-amber-500 not-italic">Overview</span>
        </h1>
      </div>

      {(isSummaryLoading || isResultsLoading) ? (
        <div className="space-y-6">
           <Skeleton className="h-64 rounded-[2.5rem] bg-muted/50" />
           <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {Array(3).fill(0).map((_, i) => <Skeleton key={i} className="h-40 rounded-3xl bg-muted/50" />)}
           </div>
        </div>
      ) : summary && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
           {/* Detailed Performance Feed */}
           <Card className="xl:col-span-2 bg-card border-border/50 rounded-[2.5rem] p-10 relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-40 -m-20 bg-amber-500/5 blur-[100px] rounded-full" />
              
               <div className="relative z-10 space-y-8">
                 <div className="flex items-center justify-between">
                    <div className="flex flex-col">
                       <span className="text-[10px] font-black uppercase tracking-[0.2em] text-amber-500">Exam History</span>
                       <h3 className="text-2xl font-black uppercase italic tracking-tighter">Recent Exams</h3>
                    </div>
                    <Badge className="bg-muted/50 text-[9px] font-black uppercase tracking-widest px-4 py-1.5 rounded-full border-border text-muted-foreground">
                       Last 10 Exams
                    </Badge>
                 </div>

                 <div className="space-y-4">
                     {wardResults.length === 0 ? (
                        <div className="py-16 text-center opacity-30 border border-dashed border-border rounded-3xl">
                           <BarChart3 className="h-8 w-8 mx-auto mb-2" />
                           <p className="text-[10px] font-black uppercase tracking-widest">No exam data recorded</p>
                        </div>
                     ) : wardResults.map((result: any) => (
                        <div key={result.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-6 rounded-[2rem] bg-muted/50 border border-border/50 hover:border-amber-500/30 transition-all gap-4">
                           <div className="flex items-center gap-5">
                              <div className={cn(
                                "h-14 w-14 rounded-2xl flex items-center justify-center border",
                                result.isPassed ? "bg-brand-500/10 border-brand-500/20 text-brand-500" : "bg-red-500/10 border-red-500/20 text-red-500"
                              )}>
                                 <BarChart3 className="h-7 w-7" />
                              </div>
                              <div className="flex flex-col">
                                 <div className="flex items-center gap-2">
                                    <span className="text-base font-black uppercase tracking-tight">{result.examTitle}</span>
                                    {result.isFlagged && <Badge className="bg-red-500/10 text-red-500 border-none text-[7px] font-black uppercase px-1.5 py-0">FLAGGED</Badge>}
                                 </div>
                                 <div className="flex items-center gap-3 text-muted-foreground/40 mt-1">
                                    <div className="flex items-center gap-1">
                                       <Calendar className="h-3 w-3" />
                                       <span className="text-[9px] font-bold uppercase tracking-widest">{format(new Date(result.submittedAt), 'MMM dd, yyyy')}</span>
                                    </div>
                                    <span className="text-[8px] font-bold uppercase tracking-widest">
                                       ✓{result.totalCorrect} ✗{result.totalWrong} ○{result.totalSkipped}
                                    </span>
                                 </div>
                              </div>
                           </div>
                           <div className="flex items-center gap-8">
                              <div className="flex flex-col items-end">
                                 <span className="text-2xl font-black italic tracking-tighter leading-none">{result.marksObtained}</span>
                                 <span className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground/40 mt-1">Obtained</span>
                              </div>
                              <div className="h-10 w-[1px] bg-muted/50 hidden sm:block" />
                              <div className="flex flex-col items-end">
                                 <span className="text-2xl font-black italic tracking-tighter leading-none opacity-20">{result.totalMarks}</span>
                                 <span className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground/40 mt-1">Standard</span>
                              </div>
                              <div className="min-w-[100px] flex justify-end">
                                 <Badge className={cn(
                                    "text-[10px] font-black uppercase px-4 py-1 rounded-lg border-none",
                                    result.isPassed ? "bg-brand-500/10 text-brand-500" : "bg-red-500/10 text-red-500"
                                 )}>
                                    {result.isPassed ? 'CLEARED' : 'NEEDS REHEARSAL'}
                                 </Badge>
                              </div>
                           </div>
                        </div>
                     ))}
                  </div>
              </div>
           </Card>

           {/* Certificates & Achievements */}
           <div className="space-y-8">
              <Card className="bg-card border-border/50 rounded-[2.5rem] p-8 relative group overflow-hidden">
                 <div className="relative z-10 space-y-6">
                    <div className="flex items-center justify-between">
                       <div className="h-12 w-12 rounded-2xl bg-amber-500/10 flex items-center justify-center border border-amber-500/20 text-amber-500">
                          <Award className="h-6 w-6" />
                       </div>
                       <div className="flex flex-col items-end">
                          <span className="text-[24px] font-black italic tracking-tighter">{summary.certificates.length}</span>
                          <span className="text-[9px] font-black uppercase tracking-widest text-amber-500">Certificates Earned</span>
                       </div>
                    </div>

                    <div className="space-y-4">
                       <h4 className="text-sm font-black uppercase italic tracking-tighter border-b border-border/50 pb-4">Certificates & Achievements</h4>
                       {summary.certificates.length === 0 ? (
                          <p className="text-[10px] font-bold text-muted-foreground/30 uppercase tracking-widest py-8 text-center italic">No certificates added yet</p>
                       ) : (
                          summary.certificates.map((cert: any) => (
                             <div key={cert.id} className="p-4 rounded-2xl bg-muted/50 border border-border/50 group/cert hover:border-amber-500/30 transition-all">
                                <div className="flex justify-between items-start mb-2">
                                   <span className="text-[10px] font-black uppercase tracking-tight group-hover/cert:text-amber-500 transition-colors">{cert.examTitle}</span>
                                   <Zap className="h-3 w-3 text-amber-500 opacity-20 group-hover/cert:opacity-100 transition-all" />
                                </div>
                                <div className="flex justify-between items-center text-[8px] font-bold uppercase tracking-widest text-muted-foreground/40">
                                   <span>{cert.serial}</span>
                                   <span>{format(new Date(cert.issueDate), 'MMM yyyy')}</span>
                                </div>
                             </div>
                          ))
                       )}
                    </div>
                 </div>
              </Card>

              <Card className="bg-gradient-to-br from-amber-500 to-amber-600 rounded-[2.5rem] p-8 text-black shadow-2xl shadow-amber-500/10">
                 <div className="space-y-6">
                    <div className="flex items-center gap-3">
                       <Target className="h-6 w-6" />
                       <h4 className="text-lg font-black uppercase italic tracking-tighter">Academic Progress</h4>
                    </div>
                    <div className="p-6 rounded-3xl bg-background/5 border border-black/10">
                       <div className="flex items-center justify-between mb-4">
                          <span className="text-[10px] font-black uppercase tracking-widest opacity-60">Current Status</span>
                          <Badge className="bg-background text-amber-500 text-[8px] font-black uppercase border-none">{summary.metrics.performance.label}</Badge>
                       </div>
                       <div className="flex items-center gap-4">
                          <span className="text-4xl font-black italic tracking-tighter">{summary.metrics.performance.mastery}%</span>
                          <div className="flex flex-col">
                             <div className="flex items-center gap-1 text-brand-900 font-black text-[10px]">
                                <TrendingUp className="h-3 w-3" />
                                {summary.metrics.performance.velocity}
                             </div>
                             <span className="text-[8px] font-bold uppercase tracking-widest opacity-40 italic">Performance Trend</span>
                          </div>
                       </div>
                    </div>
                    <Button 
                       onClick={handleDownloadTranscript} 
                       disabled={isDownloading}
                       className="w-full h-12 rounded-2xl bg-background text-amber-500 font-black uppercase tracking-widest hover:bg-background/90 transition-all"
                    >
                       {isDownloading ? 'Generating...' : 'Download Transcript'}
                    </Button>
                 </div>
              </Card>
           </div>
        </div>
      )}
    </div>
  );
}
