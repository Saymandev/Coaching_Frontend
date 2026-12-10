'use client';

import { useEffect, useState } from 'react';
import { useAnalytics } from '@/hooks/api/use-analytics';
import { useBatches } from '@/hooks/api/use-batches';
import { AnalyticsService } from '@/services/analytics-service';
import { 
  Activity, 
  Target, 
  ShieldCheck,
  ChevronRight,
  TrendingUp,
  AlertTriangle,
  UserCheck,
  TrendingDown,
  LayoutGrid,
  Zap,
  BarChart3,
  
  PhoneCall,
  CalendarDays,
  Filter,
  Search,
  Users,
  Clock3,
  CheckCircle2,
  MessageSquareText,
  UserRoundCheck,
  RefreshCw,
  Download
} from 'lucide-react';
import { 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis
} from 'recharts';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { collectRiskRegistry, riskRegistryCsv } from '@/lib/risk-registry-export';
import { useToast } from '@/hooks/use-toast';

import { StudentWeakness } from '@/modules/exam/components/student-weakness';
import { AcademicIntelligence } from '@/modules/exam/components/academic-intelligence';

export default function AnalyticsPage(){
 const [tab,setTab]=useState<'overview'|'academic'|'student'>('overview');
 return <div className="space-y-4"><nav aria-label="Analytics sections" className="flex flex-wrap gap-2"><Button variant={tab==='overview'?'default':'outline'} onClick={()=>setTab('overview')}>Overview</Button><Button variant={tab==='academic'?'default':'outline'} onClick={()=>setTab('academic')}>Academic Intelligence</Button><Button variant={tab==='student'?'default':'outline'} onClick={()=>setTab('student')}>Student Weakness</Button></nav>{tab==='overview'?<AnalyticsOverview/>:tab==='academic'?<AcademicIntelligence/>:<StudentWeakness/>}</div>;
}
function AnalyticsOverview() {
  const { revenueTrends, stats, isLoading } = useAnalytics();
  const { batches } = useBatches();
  const { toast } = useToast();
  const [isDownloadingRisk, setIsDownloadingRisk] = useState(false);
  const [riskDownloadProgress, setRiskDownloadProgress] = useState('');
  const [isRiskModalOpen, setIsRiskModalOpen] = useState(false);
  const [isFetchingRisk, setIsFetchingRisk] = useState(false);
  const [riskDate, setRiskDate] = useState('');
  const [riskBatchId, setRiskBatchId] = useState('all');
  const [riskExamId, setRiskExamId] = useState('all');
  const [riskInquiryStatus, setRiskInquiryStatus] = useState('ALL');
  const [riskSearch, setRiskSearch] = useState('');
  const [riskPage, setRiskPage] = useState(1);
  const [riskRefreshKey, setRiskRefreshKey] = useState(0);
  const [riskRegistry, setRiskRegistry] = useState<any>({
    data: [],
    total: 0,
    totalPages: 0,
    summary: { total: 0, contacted: 0, noAnswer: 0, followUp: 0, resolved: 0, notContacted: 0 },
    exams: [],
  });
  const [riskExams, setRiskExams] = useState<any[]>([]);
  const [riskNotice, setRiskNotice] = useState('');
  const [inquiryTarget, setInquiryTarget] = useState<any | null>(null);
  const [inquiryStatus, setInquiryStatus] = useState<'CONTACTED' | 'NO_ANSWER' | 'FOLLOW_UP' | 'RESOLVED' | 'NOT_INTERESTED'>('CONTACTED');
  const [inquiryNote, setInquiryNote] = useState('');
  const [inquiryFollowUp, setInquiryFollowUp] = useState('');
  const [isSavingInquiry, setIsSavingInquiry] = useState(false);

  const getLocalDateKey = (value: Date) => {
    const offset = value.getTimezoneOffset();
    return new Date(value.getTime() - offset * 60000).toISOString().slice(0, 10);
  };

  const fetchRiskStudents = () => {
    setRiskDate(getLocalDateKey(new Date()));
    setRiskBatchId('all');
    setRiskExamId('all');
    setRiskInquiryStatus('ALL');
    setRiskSearch('');
    setRiskPage(1);
    setRiskNotice('');
    setIsRiskModalOpen(true);
  };

  useEffect(() => {
    if (!isRiskModalOpen || !riskDate) return;
    let cancelled = false;

    AnalyticsService.getRiskAssessmentExams({
      date: riskDate,
      batchId: riskBatchId === 'all' ? undefined : riskBatchId,
    })
      .then((items) => {
        if (cancelled) return;
        setRiskExams(items || []);
        if (riskExamId !== 'all' && !(items || []).some((exam: any) => exam._id === riskExamId)) {
          setRiskExamId('all');
        }
      })
      .catch(() => {
        if (!cancelled) setRiskExams([]);
      });

    return () => { cancelled = true; };
  }, [isRiskModalOpen, riskDate, riskBatchId, riskExamId]);

  useEffect(() => {
    if (!isRiskModalOpen || !riskDate) return;
    let cancelled = false;
    setIsFetchingRisk(true);

    AnalyticsService.getRiskAssessment({
      date: riskDate,
      batchId: riskBatchId === 'all' ? undefined : riskBatchId,
      examId: riskExamId === 'all' ? undefined : riskExamId,
      inquiryStatus: riskInquiryStatus,
      search: riskSearch || undefined,
      page: riskPage,
      limit: 20,
    })
      .then((data) => {
        if (cancelled) return;
        setRiskRegistry(data || { data: [], summary: {} });
        setRiskNotice(data?.notice || '');
      })
      .catch((error) => {
        console.error('Failed to fetch risk assessment:', error);
        if (!cancelled) {
          setRiskRegistry({ data: [], total: 0, totalPages: 0, summary: {} });
          setRiskNotice('Risk assessment could not be loaded. Please try again.');
        }
      })
      .finally(() => {
        if (!cancelled) setIsFetchingRisk(false);
      });

    return () => { cancelled = true; };
  }, [isRiskModalOpen, riskDate, riskBatchId, riskExamId, riskInquiryStatus, riskSearch, riskPage, riskRefreshKey]);

  const downloadRiskRegistry = async (fileType: 'csv' | 'pdf' = 'csv') => {
    setIsDownloadingRisk(true);
    setRiskDownloadProgress('Fetching records...');
    const date = riskDate;
    try {
      const rows = await collectRiskRegistry(AnalyticsService.getRiskAssessment, {
        date,
        batchId: riskBatchId === 'all' ? undefined : riskBatchId,
        examId: riskExamId === 'all' ? undefined : riskExamId,
        inquiryStatus: riskInquiryStatus,
        search: riskSearch || undefined,
      });
      if (fileType === 'pdf') {
        const { downloadRiskRegistryPdf } = await import('@/lib/risk-registry-pdf');
        setRiskDownloadProgress('Preparing PDF...');
        await downloadRiskRegistryPdf(rows, {
          date,
          batch: riskBatchId === 'all' ? 'All batches' : batches?.find((batch: any) => batch._id === riskBatchId)?.name || riskBatchId,
          exam: riskExamId === 'all' ? 'All exams' : riskExams.find((exam: any) => exam._id === riskExamId)?.title || riskExamId,
          inquiry: riskInquiryStatus.replace(/_/g, ' '),
          search: riskSearch,
        }, (pages) => setRiskDownloadProgress('Preparing PDF: ' + pages + ' page' + (pages === 1 ? '' : 's')));
        return;
      }
      const url = URL.createObjectURL(new Blob([riskRegistryCsv(rows, date)], { type: 'text/csv;charset=utf-8;' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'missed-exam-registry-' + date + '.csv';
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) {
      toast({ title: 'Download failed', description: error instanceof Error ? error.message : 'Please try again.', variant: 'destructive' });
    } finally {
      setIsDownloadingRisk(false);
      setRiskDownloadProgress('');
    }
  };

  const openInquiryDialog = (student: any) => {
    setInquiryTarget(student);
    setInquiryStatus(student.inquiry?.status || 'CONTACTED');
    setInquiryNote(student.inquiry?.note || '');
    setInquiryFollowUp(student.inquiry?.nextFollowUpAt ? new Date(student.inquiry.nextFollowUpAt).toISOString().slice(0, 16) : '');
  };

  const saveInquiry = async () => {
    if (!inquiryTarget) return;
    setIsSavingInquiry(true);
    try {
      await AnalyticsService.updateRiskInquiry(inquiryTarget._id, {
        batchId: inquiryTarget.batch._id,
        examId: inquiryTarget.exam._id,
        date: riskDate,
        status: inquiryStatus,
        note: inquiryNote,
        nextFollowUpAt: inquiryFollowUp || undefined,
      });
      setInquiryTarget(null);
      setRiskRefreshKey((value) => value + 1);
    } catch (error) {
      console.error('Failed to save risk inquiry:', error);
    } finally {
      setIsSavingInquiry(false);
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-1000 pb-12 sm:pb-20">
      {/* BATCH Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-5 sm:gap-6 border-b border-border/50 pb-6 sm:pb-8">
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-brand-500">
             <LayoutGrid className="h-4 w-4" />
             <span className="text-[10px] font-black uppercase tracking-[0.3em]">Institutional Analytics Engine</span>
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-6xl font-black tracking-tighter uppercase italic leading-none">
            Intelligence  <span className="text-brand-500 not-italic">Diagnostic</span>
          </h1>
          <div className="max-w-full flex items-center gap-2 text-[8px] sm:text-[10px] font-black text-muted-foreground uppercase tracking-[0.12em] sm:tracking-[0.2em] bg-muted/50 py-1.5 px-3 sm:px-4 rounded-full border border-border w-fit">
            System Telemetry <ChevronRight className="h-3 w-3" /> Real-time Audit
          </div>
        </div>

        <div className="grid w-full grid-cols-1 gap-2 sm:flex sm:w-auto sm:gap-4">
           <button className="h-12 sm:h-14 px-4 sm:px-8 rounded-2xl bg-muted/50 border border-border text-[9px] sm:text-[10px] font-black uppercase tracking-[0.15em] sm:tracking-[0.3em] hover:bg-muted transition-all">
              Export Dataset
           </button>
           <button className="h-12 sm:h-14 px-4 sm:px-8 rounded-2xl bg-brand-500 text-black text-[9px] sm:text-[10px] font-black uppercase tracking-[0.15em] sm:tracking-[0.3em] shadow-xl shadow-brand-500/20 active:scale-95 transition-transform">
              Generate Report
           </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-8">
         {/* Financial Growth Pulse */}
         <div className="lg:col-span-2 p-5 sm:p-8 lg:p-10 rounded-[2rem] sm:rounded-[3rem] bg-card border border-border/50 space-y-6 sm:space-y-8 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-32 bg-brand-500/5 blur-[100px] rounded-full" />
            
            <div className="flex flex-col gap-5 sm:flex-row sm:justify-between sm:items-center relative z-10">
               <div className="space-y-1">
                  <h3 className="text-[10px] sm:text-xs font-black uppercase tracking-[0.2em] sm:tracking-[0.4em] text-brand-500">Revenue Growth Pulse</h3>
                  <p className="text-[8px] sm:text-[10px] font-bold text-muted-foreground/40 uppercase tracking-widest">30-day transactional telemetry</p>
               </div>
               <div className="grid grid-cols-2 gap-3 sm:flex sm:items-center sm:gap-6 w-full sm:w-auto">
                  <div className="text-right">
                     <span className="text-[8px] font-black uppercase tracking-widest text-muted-foreground/30">Total Revenue</span>
                     <p className="text-xl font-black italic tracking-tighter">৳{stats?.revenue?.toLocaleString() || '0'}</p>
                  </div>
                  <div className="text-right border-l border-border pl-3 sm:pl-6">
                     <span className="text-[8px] font-black uppercase tracking-widest text-muted-foreground/30">Target Projection</span>
                     <p className="text-xl font-black italic tracking-tighter text-brand-500/60">৳{stats?.projectedRevenue?.toLocaleString() || '0'}</p>
                  </div>
               </div>
            </div>

            <div className="h-[260px] sm:h-[360px] lg:h-[400px] relative z-10 w-full">
               <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={revenueTrends}>
                    <defs>
                      <linearGradient id="lineGradient" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#10b981" />
                        <stop offset="100%" stopColor="#34d399" />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--muted-foreground)" />
                    <XAxis 
                      dataKey="date" 
                      stroke="var(--muted-foreground)" 
                      fontSize={8} 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: 'rgba(255,255,255,0.3)', fontWeight: 'bold' }}
                    />
                    <YAxis 
                      stroke="var(--muted-foreground)" 
                      fontSize={8} 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: 'rgba(255,255,255,0.3)', fontWeight: 'bold' }}
                    />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'var(--background)', border: '1px solid var(--border)', borderRadius: '1rem', color: 'var(--foreground)' }}
                      itemStyle={{ color: '#10b981', fontSize: '10px', fontWeight: '900', textTransform: 'uppercase' }}
                      labelStyle={{ display: 'none' }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="amount" 
                      stroke="url(#lineGradient)" 
                      strokeWidth={6} 
                      dot={false}
                      activeDot={{ r: 8, strokeWidth: 0, fill: '#10b981' }} 
                    />
                  </LineChart>
               </ResponsiveContainer>
            </div>
         </div>

         {/* Metric Matrix */}
         <div className="space-y-6">
            {/* Success Index */}
            <div className="p-5 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] bg-muted/50 border border-border/50 flex items-center gap-4 sm:gap-6 group hover:border-brand-500/40 transition-all cursor-default relative overflow-hidden">
               <div className="h-14 w-14 rounded-2xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center">
                  <Target className="h-7 w-7 text-brand-500 shrink-0" />
               </div>
               <div className="flex-1">
                  <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/40">Success Index</span>
                  <div className="flex items-baseline gap-2">
                     <h4 className="text-4xl font-black italic tracking-tighter leading-none mt-1">{stats?.passRate || '0'}%</h4>
                     <TrendingUp className="h-3 w-3 text-brand-500" />
                  </div>
               </div>
               <div className="absolute -right-4 -bottom-4 opacity-10 rotate-12 group-hover:rotate-45 transition-transform duration-1000">
                  <ShieldCheck className="h-24 w-24 text-brand-500" />
               </div>
            </div>

            {/* Attendance Matrix */}
            <div className="p-5 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] bg-muted/50 border border-border/50 flex items-center gap-4 sm:gap-6 group hover:border-blue-500/40 transition-all cursor-default relative overflow-hidden">
               <div className="h-14 w-14 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
                  <UserCheck className="h-7 w-7 text-blue-400 shrink-0" />
               </div>
               <div className="flex-1">
                  <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/40">Attendance Matrix</span>
                  <div className="flex items-baseline gap-2">
                     <h4 className="text-4xl font-black italic tracking-tighter leading-none mt-1 text-foreground">{stats?.attendanceRate || '0'}%</h4>
                     <Activity className="h-3 w-3 text-blue-400" />
                  </div>
               </div>
               <div className="absolute -right-4 -bottom-4 opacity-5 rotate-12 group-hover:rotate-45 transition-transform duration-1000">
                  <BarChart3 className="h-24 w-24 text-blue-500" />
               </div>
            </div>

            {/* Risk Assessment */}
            <div className="p-5 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] bg-muted/50 border border-border/50 space-y-4 group hover:border-rose-500/40 transition-all relative overflow-hidden">
               <div className="flex items-center gap-6">
                  <div className="h-14 w-14 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center">
                     <AlertTriangle className="h-7 w-7 text-rose-500 shrink-0" />
                  </div>
                  <div className="flex-1">
                     <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/40">Inactivity Risk</span>
                     <div className="flex items-baseline gap-2">
                        <h4 className="text-4xl font-black italic tracking-tighter leading-none mt-1 text-foreground">{stats?.dropoutRiskCount || '0'}</h4>
                        <span className="text-[10px] font-black uppercase text-rose-500/60 tracking-widest">14-Day Inactive</span>
                     </div>
                  </div>
               </div>
               
               <Button 
                  variant="outline" 
                  size="sm" 
                  className="w-full bg-muted/50 border-border text-[10px] font-black uppercase tracking-widest hover:bg-rose-500 hover:text-white transition-all h-10 rounded-xl relative z-10"
                  onClick={fetchRiskStudents}
                  disabled={isFetchingRisk || !stats?.dropoutRiskCount}
               >
                  {isFetchingRisk ? 'Analyzing Grid...' : 'Scan Risk Vector'}
               </Button>

               <div className="absolute -right-4 -top-4 opacity-5 rotate-12 group-hover:rotate-45 transition-transform duration-1000">
                  <TrendingDown className="h-24 w-24 text-rose-500" />
               </div>
            </div>

            {/* Engagement Feed */}
            <div className="p-6 sm:p-10 rounded-[2rem] sm:rounded-[3rem] bg-brand-500 text-black flex flex-col justify-between min-h-[240px] sm:h-[280px] shadow-2xl shadow-brand-500/20 group relative overflow-hidden">
               <div className="absolute top-0 right-0 p-24 bg-accent rounded-full blur-[60px]" />
               
               <div className="relative z-10">
                  <div className="flex items-center gap-2 mb-4">
                     <div className="h-2 w-2 rounded-full bg-background animate-pulse" />
                     <span className="text-[10px] font-black uppercase tracking-[0.3em]">Live Pulse</span>
                  </div>
                  <h4 className="text-5xl sm:text-6xl font-black italic tracking-tighter leading-none mb-2">{stats?.activeEngagement || '0'}%</h4>
                  <p className="text-[10px] font-black uppercase tracking-widest opacity-60">System-wide Active Engagement</p>
               </div>

               <div className="relative z-10 pt-6 border-t border-black/10 flex justify-between items-end">
                  <div className="space-y-1">
                     <span className="text-[8px] font-black uppercase tracking-widest opacity-40 italic">Last Sync</span>
                     <p className="text-[10px] font-black uppercase tracking-widest">Institutional Block verified</p>
                  </div>
                  <Zap className="h-5 w-5 fill-current" />
               </div>
            </div>
         </div>
      </div>

      {/* Risk Discovery Dialog */}
      <Dialog open={isRiskModalOpen} onOpenChange={setIsRiskModalOpen}>
        <DialogContent className="block gap-0 w-[calc(100%-1rem)] sm:w-[calc(100%-2rem)] max-w-7xl max-h-[calc(100dvh-1rem)] sm:max-h-[calc(100dvh-2rem)] bg-card border-border text-foreground rounded-[1.25rem] sm:rounded-[2rem] p-0 overflow-y-auto overflow-x-hidden shadow-2xl">
          <div className="p-4 sm:p-6 lg:p-8 border-b border-border/50 bg-muted/40">
            <DialogHeader className="text-left pr-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex items-center gap-3 text-rose-500 mb-2">
                    <AlertTriangle className="h-5 w-5" />
                    <span className="text-xs font-black uppercase tracking-[0.3em]">Risk Assessment</span>
                  </div>
                  <DialogTitle className="text-xl sm:text-3xl font-black italic tracking-tighter uppercase">Missed Exam Registry</DialogTitle>
                  <DialogDescription className="mt-2 max-w-3xl text-xs sm:text-xs font-bold text-muted-foreground uppercase tracking-wide leading-relaxed">
                    Find students who were enrolled in the selected batch and did not start or submit the selected exam after it finished.
                  </DialogDescription>
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 shrink-0">
                <Button
                  onClick={() => downloadRiskRegistry('csv')}
                  disabled={isDownloadingRisk || isFetchingRisk || !riskDate || !riskRegistry.total}
                  className="h-11 rounded-xl text-xs font-bold"
                >
                  <Download className="mr-2 h-4 w-4" />
                  {isDownloadingRisk ? 'Downloading...' : 'Download CSV'}
                </Button>
                <Button
                  onClick={() => downloadRiskRegistry('pdf')}
                  disabled={isDownloadingRisk || isFetchingRisk || !riskDate || !riskRegistry.total}
                  className="h-11 rounded-xl text-xs font-bold"
                >
                  <Download className="mr-2 h-4 w-4" />
                  Download PDF
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setRiskRefreshKey((value) => value + 1)}
                  className="h-11 rounded-xl border-border text-xs font-black uppercase tracking-widest"
                >
                  <RefreshCw className="mr-2 h-3.5 w-3.5" />
                  Refresh
                </Button>
                </div>
              </div>
            </DialogHeader>

            {isDownloadingRisk && (
              <p role="status" aria-live="polite" className="mt-3 text-sm text-muted-foreground">{riskDownloadProgress}</p>
            )}

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
              <div className="space-y-1.5">
                <label className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-muted-foreground">
                  <CalendarDays className="h-3.5 w-3.5" /> Date
                </label>
                <Input
                  type="date"
                  value={riskDate}
                  onChange={(event) => { setRiskDate(event.target.value); setRiskExamId('all'); setRiskPage(1); }}
                  className="h-11 rounded-xl bg-background border-border text-xs font-bold"
                />
              </div>

              <div className="space-y-1.5">
                <label className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-muted-foreground">
                  <LayoutGrid className="h-3.5 w-3.5" /> Batch
                </label>
                <Select value={riskBatchId} onValueChange={(value) => { setRiskBatchId(value); setRiskExamId('all'); setRiskPage(1); }}>
                  <SelectTrigger className="h-11 rounded-xl bg-background border-border text-xs font-bold">
                    <SelectValue placeholder="All batches" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All batches</SelectItem>
                    {(batches || []).map((batch: any) => (
                      <SelectItem key={batch._id} value={batch._id}>{batch.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <label className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-muted-foreground">
                  <Filter className="h-3.5 w-3.5" /> Exam
                </label>
                <Select value={riskExamId} onValueChange={(value) => { setRiskExamId(value); setRiskPage(1); }}>
                  <SelectTrigger className="h-11 rounded-xl bg-background border-border text-xs font-bold">
                    <SelectValue placeholder="All exams" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All exams</SelectItem>
                    {riskExams.map((exam: any) => (
                      <SelectItem key={exam._id} value={exam._id}>{exam.title}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <label className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-muted-foreground">
                  <UserRoundCheck className="h-3.5 w-3.5" /> Inquiry
                </label>
                <Select value={riskInquiryStatus} onValueChange={(value) => { setRiskInquiryStatus(value); setRiskPage(1); }}>
                  <SelectTrigger className="h-11 rounded-xl bg-background border-border text-xs font-bold">
                    <SelectValue placeholder="Any inquiry state" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">All students</SelectItem>
                    <SelectItem value="NOT_CONTACTED">Not contacted</SelectItem>
                    <SelectItem value="CONTACTED">Contacted</SelectItem>
                    <SelectItem value="NO_ANSWER">No answer</SelectItem>
                    <SelectItem value="FOLLOW_UP">Follow-up</SelectItem>
                    <SelectItem value="RESOLVED">Resolved</SelectItem>
                    <SelectItem value="NOT_INTERESTED">Not interested</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <label className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-muted-foreground">
                  <Search className="h-3.5 w-3.5" /> Search
                </label>
                <Input
                  value={riskSearch}
                  onChange={(event) => { setRiskSearch(event.target.value); setRiskPage(1); }}
                  placeholder="Name / roll / phone"
                  className="h-11 rounded-xl bg-background border-border text-xs font-bold"
                />
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
              {[
                ['Total', riskRegistry.summary?.total || 0, 'text-foreground'],
                ['Not Contacted', riskRegistry.summary?.notContacted || 0, 'text-rose-500'],
                ['Contacted', riskRegistry.summary?.contacted || 0, 'text-emerald-500'],
                ['No Answer', riskRegistry.summary?.noAnswer || 0, 'text-amber-500'],
                ['Follow-up', riskRegistry.summary?.followUp || 0, 'text-blue-500'],
                ['Resolved', riskRegistry.summary?.resolved || 0, 'text-cyan-500'],
              ].map(([label, value, tone]) => (
                <div key={String(label)} className="rounded-xl border border-border/60 bg-background/60 px-3 py-2.5">
                  <div className="text-xs font-black uppercase tracking-widest text-muted-foreground">{label}</div>
                  <div className={cn("mt-1 text-xl font-black italic tracking-tight", tone as string)}>{String(value)}</div>
                </div>
              ))}
            </div>
          </div>

          {riskNotice && (
            <div className="mx-4 mt-4 sm:mx-6 lg:mx-8 rounded-xl border border-amber-500/20 bg-amber-500/5 px-4 py-3 text-xs font-bold uppercase tracking-widest text-amber-500">
              {riskNotice}
            </div>
          )}

          <div className="p-3 sm:p-5 lg:p-8">
            {isFetchingRisk ? (
              <div className="flex min-h-48 items-center justify-center">
                <div className="flex items-center gap-3 text-xs font-black uppercase tracking-widest text-muted-foreground">
                  <RefreshCw className="h-4 w-4 animate-spin" /> Analyzing attendance...
                </div>
              </div>
            ) : riskRegistry.data?.length === 0 ? (
              <div className="min-h-48 flex flex-col items-center justify-center text-center">
                <CheckCircle2 className="h-10 w-10 text-emerald-500/50" />
                <p className="mt-3 text-xs font-black uppercase tracking-widest">No missed students match these filters</p>
                <p className="mt-1 max-w-md text-xs font-bold uppercase tracking-widest text-muted-foreground">
                  Try another date, batch, exam, inquiry status, or search term.
                </p>
              </div>
            ) : (
              <>
                <div className="hidden md:block overflow-x-auto">
                  <Table className="min-w-[1000px]">
                    <TableHeader>
                      <TableRow className="border-border/50 hover:bg-transparent">
                        <TableHead className="text-xs font-black uppercase tracking-widest text-muted-foreground">Student</TableHead>
                        <TableHead className="text-xs font-black uppercase tracking-widest text-muted-foreground/40">Batch / Exam</TableHead>
                        <TableHead className="text-xs font-black uppercase tracking-widest text-muted-foreground/40">Guardian</TableHead>
                        <TableHead className="text-xs font-black uppercase tracking-widest text-muted-foreground/40">Inquiry</TableHead>
                        <TableHead className="text-right text-xs font-black uppercase tracking-widest text-muted-foreground/40">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {riskRegistry.data.map((student: any) => (
                        <TableRow key={student._id + student.exam._id} className="border-border/50 hover:bg-muted/50">
                          <TableCell>
                            <div className="space-y-1">
                              <p className="font-black italic tracking-tight">{student.fullName}</p>
                              <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                                OMR {student.omrRoll || '—'} · ID {student.studentId || '—'}
                              </p>
                              {student.phoneNumber ? (
                                <a href={'tel:' + student.phoneNumber} className="inline-flex min-h-11 items-center gap-2 text-xs font-bold text-emerald-500 hover:underline" aria-label={'Call student ' + student.fullName}>
                                  <PhoneCall className="h-3.5 w-3.5" /> Student: {student.phoneNumber}
                                </a>
                              ) : (
                                <p className="text-xs text-muted-foreground">No student phone saved</p>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="space-y-1.5">
                              <Badge variant="outline" className="text-xs font-black uppercase">{student.batch?.name || '—'}</Badge>
                              <p className="max-w-[250px] text-xs font-black uppercase tracking-wide text-muted-foreground">{student.exam?.title || '—'}</p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="min-w-[180px] space-y-1">
                              <p className="text-xs font-black">{student.guardianName || 'Guardian'}</p>
                              {student.guardianPhone ? (
                                <a href={'tel:' + student.guardianPhone} className="inline-flex items-center gap-2 text-xs font-black text-emerald-500 hover:underline">
                                  <PhoneCall className="h-3.5 w-3.5" /> {student.guardianPhone}
                                </a>
                              ) : (
                                <span className="text-xs font-bold uppercase text-muted-foreground">No guardian number</span>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="min-w-[160px] space-y-1.5">
                              <Badge variant="outline" className={cn(
                                "text-xs font-black uppercase",
                                !student.inquiry && "border-rose-500/20 bg-rose-500/5 text-rose-500",
                                student.inquiry?.status === 'CONTACTED' && "border-emerald-500/20 bg-emerald-500/5 text-emerald-500",
                                student.inquiry?.status === 'FOLLOW_UP' && "border-blue-500/20 bg-blue-500/5 text-blue-500",
                                student.inquiry?.status === 'NO_ANSWER' && "border-amber-500/20 bg-amber-500/5 text-amber-500",
                                student.inquiry?.status === 'RESOLVED' && "border-cyan-500/20 bg-cyan-500/5 text-cyan-500"
                              )}>
                                {student.inquiry?.status?.replace(/_/g, ' ') || 'NOT CONTACTED'}
                              </Badge>
                              {student.inquiry?.nextFollowUpAt && (
                                <div className="flex items-center gap-1 text-xs font-bold uppercase text-muted-foreground">
                                  <Clock3 className="h-3 w-3" />
                                  {format(new Date(student.inquiry.nextFollowUpAt), 'MMM dd, p')}
                                </div>
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              {student.guardianPhone && (
                                <Button asChild size="icon" variant="ghost" className="h-11 w-9 rounded-lg hover:bg-emerald-500 hover:text-white">
                                  <a href={'tel:' + student.guardianPhone} aria-label="Call guardian"><PhoneCall className="h-4 w-4" /></a>
                                </Button>
                              )}
                              <Button size="sm" onClick={() => openInquiryDialog(student)} className="h-11 rounded-lg bg-foreground text-background text-xs font-black uppercase tracking-widest">
                                <MessageSquareText className="mr-2 h-3.5 w-3.5" />
                                {student.inquiry ? 'Update Inquiry' : 'Add Inquiry'}
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                <div className="grid gap-3 md:hidden">
                  {riskRegistry.data.map((student: any) => (
                    <div key={student._id + student.exam._id} className="min-w-0 break-words rounded-2xl border border-border/60 bg-muted/20 p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="font-black italic tracking-tight break-words">{student.fullName}</p>
                          <p className="mt-1 text-xs font-bold uppercase tracking-widest text-muted-foreground">
                            OMR {student.omrRoll || '—'} · {student.batch?.name || '—'}
                          </p>
                        </div>
                        <Badge variant="outline" className="shrink-0 border-rose-500/20 bg-rose-500/5 text-rose-500 text-xs font-black uppercase">MISSED</Badge>
                      </div>

                      <div className="mt-4 space-y-2.5 text-xs">
                        <div>
                          {student.phoneNumber ? (
                                <a href={'tel:' + student.phoneNumber} className="inline-flex min-h-11 items-center gap-2 text-xs font-bold text-emerald-500 hover:underline" aria-label={'Call student ' + student.fullName}>
                                  <PhoneCall className="h-3.5 w-3.5" /> Student: {student.phoneNumber}
                                </a>
                              ) : (
                                <p className="text-xs text-muted-foreground">No student phone saved</p>
                              )}
                        </div>
                        <div>
                          <div className="text-xs font-black uppercase tracking-widest text-muted-foreground/60">Exam</div>
                          <div className="mt-0.5 font-black uppercase">{student.exam?.title || '—'}</div>
                        </div>
                        <div className="rounded-xl border border-border/60 bg-background/60 p-3">
                          <div className="text-xs font-black uppercase tracking-widest text-muted-foreground/60">Guardian</div>
                          <div className="mt-1 font-black">{student.guardianName || 'Guardian'}</div>
                          {student.guardianPhone ? (
                            <a href={'tel:' + student.guardianPhone} className="mt-1 inline-flex items-center gap-2 font-black text-emerald-500">
                              <PhoneCall className="h-3.5 w-3.5" /> {student.guardianPhone}
                            </a>
                          ) : (
                            <div className="mt-1 font-bold uppercase text-muted-foreground">No phone saved</div>
                          )}
                        </div>
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <div className="text-xs font-black uppercase tracking-widest text-muted-foreground/60">Inquiry</div>
                            <div className="mt-1 font-black uppercase">{student.inquiry?.status?.replace(/_/g, ' ') || 'NOT CONTACTED'}</div>
                          </div>
                          <Button size="sm" onClick={() => openInquiryDialog(student)} className="h-11 rounded-lg bg-foreground text-background text-xs font-black uppercase tracking-widest">
                            <MessageSquareText className="mr-2 h-3.5 w-3.5" />
                            Inquiry
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>

          <div className="border-t border-border/50 bg-muted/30 px-4 py-4 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="text-xs font-black uppercase tracking-widest text-muted-foreground">
                {riskRegistry.total || 0} missed student record{riskRegistry.total === 1 ? '' : 's'}
              </div>
              <div className="flex items-center justify-between gap-2 sm:justify-end">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!riskRegistry.totalPages || riskPage <= 1}
                  onClick={() => setRiskPage((value) => Math.max(1, value - 1))}
                  className="h-11 rounded-lg text-xs font-black uppercase tracking-widest"
                >
                  Previous
                </Button>
                <div className="px-2 text-xs font-black uppercase tracking-widest text-muted-foreground">
                  {riskPage} / {Math.max(1, riskRegistry.totalPages || 1)}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!riskRegistry.totalPages || riskPage >= riskRegistry.totalPages}
                  onClick={() => setRiskPage((value) => value + 1)}
                  className="h-11 rounded-lg text-xs font-black uppercase tracking-widest"
                >
                  Next
                </Button>
                <Button
                  onClick={() => setIsRiskModalOpen(false)}
                  className="h-11 rounded-lg bg-white text-black text-xs font-black uppercase tracking-widest hover:bg-white/90"
                >
                  Close
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!inquiryTarget} onOpenChange={(open) => { if (!open) setInquiryTarget(null); }}>
        <DialogContent className="w-[calc(100%-1rem)] max-w-lg rounded-2xl border-border bg-card">
          <DialogHeader>
            <div className="flex items-center gap-3 text-brand-500">
              <MessageSquareText className="h-5 w-5" />
              <span className="text-[9px] font-black uppercase tracking-[0.3em]">Follow-up Record</span>
            </div>
            <DialogTitle className="text-xl sm:text-2xl font-black italic tracking-tighter uppercase">
              {inquiryTarget?.fullName}
            </DialogTitle>
            <DialogDescription className="text-[9px] font-bold uppercase tracking-widest">
              Save the latest guardian/student inquiry result for this missed exam.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-[8px] font-black uppercase tracking-widest text-muted-foreground">Status</label>
                <Select value={inquiryStatus} onValueChange={(value: any) => setInquiryStatus(value)}>
                  <SelectTrigger className="h-11 rounded-xl"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="CONTACTED">Contacted</SelectItem>
                    <SelectItem value="NO_ANSWER">No answer</SelectItem>
                    <SelectItem value="FOLLOW_UP">Follow-up needed</SelectItem>
                    <SelectItem value="RESOLVED">Resolved</SelectItem>
                    <SelectItem value="NOT_INTERESTED">Not interested</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <label className="text-[8px] font-black uppercase tracking-widest text-muted-foreground">Next Follow-up</label>
                <Input
                  type="datetime-local"
                  value={inquiryFollowUp}
                  onChange={(event) => setInquiryFollowUp(event.target.value)}
                  className="h-11 rounded-xl"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[8px] font-black uppercase tracking-widest text-muted-foreground">Note</label>
              <textarea
                value={inquiryNote}
                onChange={(event) => setInquiryNote(event.target.value)}
                rows={5}
                placeholder="Example: Guardian said the student was sick; call again tomorrow."
                className="w-full resize-none rounded-xl border border-border bg-background px-3 py-3 text-xs font-medium outline-none focus:border-brand-500"
              />
            </div>

            {inquiryTarget?.phoneNumber && (
              <a href={'tel:' + inquiryTarget.phoneNumber}
                className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border px-4 py-3 text-xs font-bold text-emerald-500">
                <PhoneCall className="h-4 w-4" /> Call Student {inquiryTarget.phoneNumber}
              </a>
            )}

            {inquiryTarget?.guardianPhone && (
              <a
                href={'tel:' + inquiryTarget.guardianPhone}
                className="flex items-center justify-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/5 px-4 py-3 text-[10px] font-black uppercase tracking-widest text-emerald-500"
              >
                <PhoneCall className="h-4 w-4" />
                Call Guardian {inquiryTarget.guardianPhone}
              </a>
            )}

            <Button
              onClick={saveInquiry}
              disabled={isSavingInquiry}
              className="w-full h-11 rounded-xl bg-brand-500 text-black text-[10px] font-black uppercase tracking-widest"
            >
              {isSavingInquiry ? 'Saving...' : 'Save Inquiry'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
