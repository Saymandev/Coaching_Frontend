'use client';

import { useExams } from '@/hooks/api/use-exams';
import { useSession } from '@/hooks/api/use-session';
import { ShieldCheck, Calendar, Download, Target, MapPin, Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { format } from 'date-fns';

export default function RoutinePage() {
  const { exams, isLoading: isExamsLoading } = useExams({ limit: 50 });
  const { user } = useSession();

  const isLoading = isExamsLoading;

  // Filter only scheduled or upcoming exams
  const upcomingExams = exams?.filter((e: any) => e.status === 'scheduled' || e.status === 'ongoing') || [];

  const handlePrint = () => {
    window.print();
  };

  if (isLoading) {
    return (
      <div className="space-y-8 p-4">
        <div className="h-20 w-1/3 bg-white/5 rounded-2xl animate-pulse" />
        <Skeleton className="h-64 rounded-3xl bg-white/5 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-10 animate-in fade-in duration-700 max-w-4xl mx-auto">
      <div className="print-only hidden">
        {/* Print-specific header for Admit Card */}
        <div className="text-center space-y-2 mb-8 border-b-2 border-black pb-4">
          <h1 className="text-4xl font-black uppercase tracking-tighter">Elite Academy</h1>
          <h2 className="text-xl font-bold uppercase tracking-widest text-gray-600">Official Admit Card & Exam Routine</h2>
          <p className="text-sm">Session: 2026-2027 • Hybrid Evaluation Framework</p>
        </div>
        
        <div className="flex justify-between mb-8 border border-gray-300 p-4 rounded-xl">
          <div className="space-y-2 text-sm">
            <p><span className="font-bold">Candidate Name:</span> {user?.fullName}</p>
            <p><span className="font-bold">Candidate Email:</span> {user?.email}</p>
            <p><span className="font-bold">Contact Number:</span> {user?.phoneNumber || 'N/A'}</p>
          </div>
          <div className="space-y-2 text-sm text-right">
            <p><span className="font-bold">Admit ID:</span> {user?.id?.substring(0, 8).toUpperCase()}</p>
            <p><span className="font-bold">Issue Date:</span> {format(new Date(), 'dd MMM yyyy')}</p>
          </div>
        </div>
        
        <h3 className="text-lg font-black uppercase border-b border-gray-300 pb-2 mb-4">Scheduled Examination Routine</h3>
      </div>

      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 print:hidden">
         <div className="space-y-2">
            <div className="flex items-center gap-3">
               <div className="h-10 w-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
                  <Calendar className="h-5 w-5 text-blue-500" />
               </div>
               <h1 className="text-3xl font-black uppercase italic tracking-tighter text-white">Exam <span className="text-blue-500 text-4xl">Routine</span></h1>
            </div>
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.25em] ml-13 opacity-60 italic">Hybrid Assessments & Admit Card</p>
         </div>

         <Button 
            onClick={handlePrint}
            className="bg-white text-black hover:bg-gray-200 h-12 px-6 rounded-2xl font-black uppercase tracking-widest text-[11px] gap-3 shadow-[0_0_20px_rgba(255,255,255,0.2)]"
         >
            <Printer className="h-4 w-4" /> Download Admit Card
         </Button>
      </header>

      <section className="space-y-6">
         {upcomingExams.length === 0 ? (
            <div className="p-12 text-center rounded-[2.5rem] bg-white/[0.02] border border-white/5">
                <Target className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
                <h3 className="text-lg font-black uppercase text-muted-foreground">No Upcoming Exams</h3>
                <p className="text-xs font-bold text-muted-foreground/50 tracking-widest mt-2 uppercase">Your routine is clear. Stand by for new directives.</p>
            </div>
         ) : (
            <div className="bg-white/[0.02] border border-white/5 rounded-[2rem] overflow-hidden print:bg-white print:border-none print:rounded-none">
              <table className="w-full text-left text-sm print:text-xs">
                <thead className="bg-white/5 print:bg-gray-100 uppercase text-[10px] tracking-widest font-black text-muted-foreground print:text-black">
                  <tr>
                    <th className="px-6 py-4">Date & Time</th>
                    <th className="px-6 py-4">Subject / Exam Title</th>
                    <th className="px-6 py-4 hidden md:table-cell print:table-cell">Duration</th>
                    <th className="px-6 py-4">Venue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 print:divide-gray-300">
                  {upcomingExams.map((exam: any) => (
                    <tr key={exam._id} className="hover:bg-white/[0.02] print:hover:bg-white transition-colors text-white print:text-black">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="font-bold text-blue-400 print:text-black">{format(new Date(exam.startTime), 'dd MMM yyyy')}</div>
                        <div className="text-[10px] text-muted-foreground print:text-gray-600 font-bold tracking-widest uppercase">
                          {format(new Date(exam.startTime), 'hh:mm a')}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-black uppercase tracking-tight">{exam.title}</div>
                        <div className="text-[10px] text-muted-foreground print:text-gray-600 font-bold tracking-widest uppercase mt-1">
                          {exam.subject ? `${exam.subject} ${exam.paper ? `(${exam.paper})` : ''}` : 'General Evaluation'}
                        </div>
                      </td>
                      <td className="px-6 py-4 hidden md:table-cell print:table-cell font-bold text-muted-foreground print:text-black">
                        {exam.durationMinutes} Mins
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <MapPin className="h-3 w-3 text-emerald-500 print:text-black" />
                          <span className="font-bold text-[11px] uppercase tracking-widest">
                            {exam.isPracticeMode ? 'Online Portal' : 'Hybrid (Offline/Online)'}
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
         )}
      </section>
      
      <div className="print-only hidden mt-16 pt-8 border-t border-gray-300">
         <div className="flex justify-between items-end">
            <div className="space-y-2">
               <p className="text-xs italic text-gray-500">Instructions to Candidates:</p>
               <ul className="text-[10px] list-disc list-inside space-y-1 text-gray-600">
                  <li>Bring this admit card to the examination center.</li>
                  <li>Arrive at least 15 minutes before the scheduled start time.</li>
                  <li>Electronic devices are strictly prohibited during the evaluation.</li>
               </ul>
            </div>
            <div className="text-center">
               <div className="h-12 border-b border-black w-32 mb-2"></div>
               <p className="text-[10px] font-bold uppercase tracking-widest text-black">Controller of Exams</p>
            </div>
         </div>
      </div>
    </div>
  );
}
