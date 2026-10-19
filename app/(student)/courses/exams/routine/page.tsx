'use client';

import { useExams } from '@/hooks/api/use-exams';
import { useSession } from '@/hooks/api/use-session';
import {
  Calendar,
  Target,
  MapPin,
  Printer,
  FileCheck,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { format } from 'date-fns';
import api from '@/lib/api-client';
import { useState, useEffect } from 'react';

export default function RoutinePage() {
  const { exams, isLoading: isExamsLoading } = useExams({ limit: 50 });
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const isLoading = isExamsLoading;

  // Client-side clock to trigger auto-unlocks with 0 server load
  const [currentTime, setCurrentTime] = useState(new Date());
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 10000); // 10s
    return () => clearInterval(timer);
  }, []);

  // Filter only scheduled or ongoing exams, dynamically evaluated against current time
  const upcomingExams = exams?.filter((e: any) =>
    e.status === 'scheduled' ||
    e.status === 'ongoing' ||
    (new Date(e.startTime) > currentTime)
  ) || [];

  const handleDownloadAdmitCard = async (examId: string, examTitle: string) => {
    try {
      setDownloadingId(examId);
      const response = await api.get(`/exam/${examId}/admit-card`, {
        responseType: 'blob'
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `AdmitCard_${examTitle.replace(/\s+/g, '_')}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error('Download failed:', error);
    } finally {
      setDownloadingId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6 sm:space-y-8 p-1 sm:p-4">
        <div className="h-20 w-1/3 bg-muted/50 rounded-2xl animate-pulse" />
        <Skeleton className="h-64 rounded-3xl bg-muted/50 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6 sm:space-y-10 animate-in fade-in duration-700 max-w-6xl mx-auto">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
         <div className="space-y-2">
            <div className="flex items-center gap-3">
               <div className="h-10 w-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
                  <Calendar className="h-5 w-5 text-blue-700 dark:text-blue-500" />
               </div>
               <h1 className="text-2xl sm:text-3xl font-black uppercase italic tracking-tighter text-foreground">Exam <span className="text-blue-700 dark:text-blue-500 text-3xl sm:text-4xl">Routine</span></h1>
            </div>
            <p className="ml-13 truncate text-[8px] sm:text-[10px] font-bold text-muted-foreground uppercase tracking-[0.12em] sm:tracking-[0.25em] opacity-60 italic">Hybrid Assessments & Admit Card Protocol</p>
         </div>

         <div className="p-3 sm:p-4 rounded-2xl bg-muted/50 border border-border dark:border-border/50 flex items-center gap-3 sm:gap-4">
            <div className="h-8 w-8 rounded-full bg-brand-500/10 flex items-center justify-center">
               <AlertCircle className="h-4 w-4 text-brand-700 dark:text-brand-500" />
            </div>
            <p className="text-[10px] font-bold text-muted-foreground dark:text-muted-foreground/60 uppercase tracking-widest max-w-[200px]">
              Admit cards are only available for upcoming assessments you haven't yet attended.
            </p>
         </div>
      </header>

      <section className="space-y-6">
         {upcomingExams.length === 0 ? (
            <div className="p-12 text-center rounded-[2.5rem] bg-muted/50 border border-border dark:border-border/50">
                <Target className="h-12 w-12 text-muted-foreground dark:text-muted-foreground/30 mx-auto mb-4" />
                <h3 className="text-lg font-black uppercase text-muted-foreground">No Upcoming Exams</h3>
                <p className="text-xs font-bold text-muted-foreground dark:text-muted-foreground/50 tracking-widest mt-2 uppercase">Your routine is clear. Stand by for new directives.</p>
            </div>
         ) : (
            <div className="bg-muted/50 border border-border dark:border-border/50 rounded-[2.5rem] overflow-hidden shadow-2xl">
              <div className="overflow-x-auto overscroll-x-contain custom-scrollbar-brand">
              <table className="w-full min-w-[620px] text-left text-sm">
                <thead className="bg-muted/50 uppercase text-[10px] tracking-widest font-black text-muted-foreground">
                  <tr>
                    <th className="px-8 py-5">Date & Time</th>
                    <th className="px-8 py-5">Assessment Specification</th>
                    <th className="px-8 py-5 hidden md:table-cell">Modality</th>
                    <th className="px-8 py-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {upcomingExams.map((exam: any) => (
                    <tr key={exam._id || exam.id} className="hover:bg-muted/50 transition-colors group">
                      <td className="px-8 py-6 whitespace-nowrap">
                        <div className="font-bold text-blue-700 dark:text-blue-400 text-lg">{format(new Date(exam.startTime), 'dd MMM yyyy')}</div>
                        <div className="text-[10px] text-muted-foreground font-black tracking-widest uppercase mt-1">
                          {format(new Date(exam.startTime), 'hh:mm a')} • {exam.durationMinutes} Min
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        <div className="font-black uppercase tracking-tight text-foreground group-hover:text-blue-400 transition-colors">{exam.title}</div>
                        <div className="text-[10px] text-muted-foreground font-bold tracking-widest uppercase mt-1 flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded bg-muted/50 border border-border dark:border-border/50">
                            {exam.course?.title || 'General'}
                          </span>
                          {exam.subject && <span>{exam.subject}</span>}
                        </div>
                      </td>
                      <td className="px-8 py-6 hidden md:table-cell">
                        <div className="flex items-center gap-2">
                          <MapPin className="h-3 w-3 text-brand-700 dark:text-brand-500" />
                          <span className="font-bold text-[10px] uppercase tracking-widest text-muted-foreground">
                            {exam.isPracticeMode ? 'Online Portal' : 'Hybrid (Offline)'}
                          </span>
                        </div>
                      </td>
                      <td className="px-8 py-6 text-right">
                        {exam.isAttended ? (
                          <div className="flex items-center justify-end gap-2 text-brand-700 dark:text-brand-500">
                             <FileCheck className="h-4 w-4" />
                             <span className="text-[10px] font-black uppercase tracking-widest">Attended</span>
                          </div>
                        ) : (
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={downloadingId === (exam._id || exam.id)}
                            onClick={() => handleDownloadAdmitCard(exam._id || exam.id, exam.title)}
                            className="h-9 px-4 rounded-xl border-border bg-muted/50 hover:bg-muted text-[10px] font-black uppercase tracking-widest gap-2"
                          >
                             {downloadingId === (exam._id || exam.id) ? (
                               <Loader2 className="h-3 w-3 animate-spin" />
                             ) : (
                               <Printer className="h-3 w-3" />
                             )}
                             Admit Card
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              </div>
            </div>
         )}
      </section>

      <div className="p-5 sm:p-8 rounded-[1.5rem] sm:rounded-[2rem] border border-border dark:border-border/50 bg-gradient-to-br from-blue-500/5 to-transparent flex flex-col md:flex-row items-center justify-between gap-4 sm:gap-6">
         <div className="space-y-1">
            <h4 className="text-sm font-black uppercase tracking-widest text-foreground">Need Technical Support?</h4>
            <p className="text-xs text-muted-foreground">If you cannot find your exam or have issues with the admit card, contact the administration portal.</p>
         </div>
         <Button variant="link" className="text-blue-700 dark:text-blue-500 font-black uppercase tracking-widest text-[10px]">Open Support Ticket</Button>
      </div>
    </div>
  );
}
