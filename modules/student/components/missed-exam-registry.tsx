'use client';

import { useEffect, useState } from 'react';
import { useDebounce } from '@/hooks/use-debounce';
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


export function MissedExamRegistry({ followUps = false }: { followUps?: boolean }) {
  const { batches } = useBatches();
  const { toast } = useToast();
  const [isDownloadingRisk, setIsDownloadingRisk] = useState(false);
  const [riskDownloadProgress, setRiskDownloadProgress] = useState('');
  const [isFetchingRisk, setIsFetchingRisk] = useState(false);
  const [riskDate, setRiskDate] = useState(() => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()));
  const [riskBatchId, setRiskBatchId] = useState('all');
  const [riskExamId, setRiskExamId] = useState('all');
  const [riskInquiryStatus, setRiskInquiryStatus] = useState(followUps ? 'FOLLOW_UP' : 'ALL');
  const [riskSearch, setRiskSearch] = useState('');
  const debouncedRiskSearch = useDebounce(riskSearch, 350);
  const [riskPage, setRiskPage] = useState(1);
  const [riskRefreshKey, setRiskRefreshKey] = useState(0);
  const [loadedScope, setLoadedScope] = useState('');
  const scope = JSON.stringify([riskDate, riskBatchId, riskExamId, riskInquiryStatus, debouncedRiskSearch, riskPage, riskRefreshKey]);
  const ready = !!riskDate && loadedScope === scope && riskSearch === debouncedRiskSearch && !isFetchingRisk;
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

  useEffect(() => {
    if (!riskDate) return;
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
  }, [riskDate, riskBatchId, riskExamId]);

  useEffect(() => {
    if (!riskDate) return;
    let cancelled = false;
    setIsFetchingRisk(true);

    AnalyticsService.getRiskAssessment({
      date: riskDate,
      batchId: riskBatchId === 'all' ? undefined : riskBatchId,
      examId: riskExamId === 'all' ? undefined : riskExamId,
      inquiryStatus: riskInquiryStatus,
      search: debouncedRiskSearch || undefined,
      page: riskPage,
      limit: 20,
    })
      .then((data) => {
        if (cancelled) return;
        setRiskRegistry(data || { data: [], summary: {} });
        setRiskNotice(data?.notice || '');
        setLoadedScope(scope);
      })
      .catch((error) => {
        console.error('Failed to fetch risk assessment:', error);
        if (!cancelled) {
          setRiskRegistry({ data: [], total: 0, totalPages: 0, summary: {} });
          setRiskNotice('Missed exams could not be loaded. Please try again.');
          setLoadedScope(scope);
        }
      })
      .finally(() => {
        if (!cancelled) setIsFetchingRisk(false);
      });

    return () => { cancelled = true; };
  }, [riskDate, riskBatchId, riskExamId, riskInquiryStatus, debouncedRiskSearch, riskPage, riskRefreshKey]);

  const downloadRiskRegistry = async (fileType: 'csv' | 'pdf' = 'csv') => {
    if (!ready) return;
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
    if (!ready) return;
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
      toast({ title: 'Could not save follow-up', description: 'Please try again.', variant: 'destructive' });
    } finally {
      setIsSavingInquiry(false);
    }
  };


  return (
    <div className="space-y-4">
      <section className="rounded-xl border bg-card overflow-hidden">
          <div className="p-4 sm:p-6 lg:p-8 border-b border-border/50 bg-muted/40">
            <header className="text-left">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex items-center gap-3 text-rose-700 dark:text-rose-400 mb-2">
                    <AlertTriangle className="h-5 w-5" />
                    <span className="text-sm font-medium tracking-[0.3em]">Attendance follow-up</span>
                  </div>
                  <h1 className="text-2xl font-semibold tracking-tight">{followUps ? "Student follow-ups" : "Missed exams"}</h1>
                  <p className="mt-2 max-w-3xl text-sm text-muted-foreground leading-relaxed">
                    Find students who were enrolled in the selected batch and did not start or submit the selected exam after it finished.
                  </p>
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 shrink-0">
                <Button
                  onClick={() => downloadRiskRegistry('csv')}
                  disabled={isDownloadingRisk || !ready || !riskRegistry.total}
                  className="h-11 rounded-xl text-xs font-bold"
                >
                  <Download className="mr-2 h-4 w-4" />
                  {isDownloadingRisk ? 'Downloading...' : 'Download CSV'}
                </Button>
                <Button
                  onClick={() => downloadRiskRegistry('pdf')}
                  disabled={isDownloadingRisk || !ready || !riskRegistry.total}
                  className="h-11 rounded-xl text-xs font-bold"
                >
                  <Download className="mr-2 h-4 w-4" />
                  Download PDF
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setRiskRefreshKey((value) => value + 1)}
                  className="h-11 rounded-xl border-border text-sm font-medium"
                >
                  <RefreshCw className="mr-2 h-3.5 w-3.5" />
                  Refresh
                </Button>
                </div>
              </div>
            </header>

            {isDownloadingRisk && (
              <p role="status" aria-live="polite" className="mt-3 text-sm text-muted-foreground">{riskDownloadProgress}</p>
            )}

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
              <div className="space-y-1.5">
                <label className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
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
                <label className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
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
                <label className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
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
                <label className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                  <UserRoundCheck className="h-3.5 w-3.5" /> Contact status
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
                <label className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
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
                ['Not Contacted', riskRegistry.summary?.notContacted || 0, 'text-rose-700 dark:text-rose-400'],
                ['Contacted', riskRegistry.summary?.contacted || 0, 'text-emerald-700 dark:text-emerald-400'],
                ['No Answer', riskRegistry.summary?.noAnswer || 0, 'text-amber-500'],
                ['Follow-up', riskRegistry.summary?.followUp || 0, 'text-blue-700 dark:text-blue-400'],
                ['Resolved', riskRegistry.summary?.resolved || 0, 'text-cyan-500'],
              ].map(([label, value, tone]) => (
                <div key={String(label)} className="rounded-xl border border-border/60 bg-background/60 px-3 py-2.5">
                  <div className="text-sm font-medium text-muted-foreground">{label}</div>
                  <div className={cn("mt-1 text-xl font-semibold", tone as string)}>{String(value)}</div>
                </div>
              ))}
            </div>
          </div>

          {riskNotice && (
            <div className="mx-4 mt-4 sm:mx-6 lg:mx-8 rounded-xl border border-amber-500/20 bg-amber-500/5 px-4 py-3 text-sm font-medium text-amber-500">
              {riskNotice}
            </div>
          )}

          <div className="p-3 sm:p-5 lg:p-8">
            {!riskDate ? <p className="p-6 text-center text-sm text-muted-foreground">Choose a date to view missed exams.</p> : !ready ? (
              <div className="flex min-h-48 items-center justify-center">
                <div className="flex items-center gap-3 text-sm font-medium text-muted-foreground">
                  <RefreshCw className="h-4 w-4 animate-spin" /> Loading missed exams...
                </div>
              </div>
            ) : riskRegistry.data?.length === 0 ? (
              <div className="min-h-48 flex flex-col items-center justify-center text-center">
                <CheckCircle2 className="h-10 w-10 text-emerald-700 dark:text-emerald-400/50" />
                <p className="mt-3 text-sm font-medium">No missed students match these filters</p>
                <p className="mt-1 max-w-md text-sm font-medium text-muted-foreground">
                  Try another date, batch, exam, inquiry status, or search term.
                </p>
              </div>
            ) : (
              <>
                <div className="hidden md:block overflow-x-auto">
                  <Table className="min-w-[1000px]">
                    <TableHeader>
                      <TableRow className="border-border/50 hover:bg-transparent">
                        <TableHead className="text-sm font-medium text-muted-foreground">Student</TableHead>
                        <TableHead className="text-sm font-medium text-muted-foreground">Batch / Exam</TableHead>
                        <TableHead className="text-sm font-medium text-muted-foreground">Guardian</TableHead>
                        <TableHead className="text-sm font-medium text-muted-foreground">Contact status</TableHead>
                        <TableHead className="text-right text-sm font-medium text-muted-foreground">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {riskRegistry.data.map((student: any) => (
                        <TableRow key={student._id + student.exam._id} className="border-border/50 hover:bg-muted/50">
                          <TableCell>
                            <div className="space-y-1">
                              <p className="font-semibold">{student.fullName}</p>
                              <p className="text-sm font-medium text-muted-foreground">
                                OMR {student.omrRoll || '—'} · ID {student.studentId || '—'}
                              </p>
                              {student.phoneNumber ? (
                                <a href={'tel:' + student.phoneNumber} className="inline-flex min-h-11 items-center gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:underline" aria-label={'Call student ' + student.fullName}>
                                  <PhoneCall className="h-3.5 w-3.5" /> Student: {student.phoneNumber}
                                </a>
                              ) : (
                                <p className="text-xs text-muted-foreground">No student phone saved</p>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="space-y-1.5">
                              <Badge variant="outline" className="text-sm font-medium">{student.batch?.name || '—'}</Badge>
                              <p className="max-w-[250px] text-sm font-medium tracking-wide text-muted-foreground">{student.exam?.title || '—'}</p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="min-w-[180px] space-y-1">
                              <p className="text-xs font-black">{student.guardianName || 'Guardian'}</p>
                              {student.guardianPhone ? (
                                <a href={'tel:' + student.guardianPhone} className="inline-flex items-center gap-2 text-xs font-black text-emerald-700 dark:text-emerald-400 hover:underline">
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
                                "text-sm font-medium",
                                !student.inquiry && "border-rose-500/20 bg-rose-500/5 text-rose-700 dark:text-rose-400",
                                student.inquiry?.status === 'CONTACTED' && "border-emerald-500/20 bg-emerald-500/5 text-emerald-700 dark:text-emerald-400",
                                student.inquiry?.status === 'FOLLOW_UP' && "border-blue-500/20 bg-blue-500/5 text-blue-700 dark:text-blue-400",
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
                              <Button size="sm" onClick={() => openInquiryDialog(student)} className="h-11 rounded-lg bg-foreground text-background text-sm font-medium">
                                <MessageSquareText className="mr-2 h-3.5 w-3.5" />
                                {student.inquiry ? 'Update follow-up' : 'Add follow-up'}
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
                          <p className="font-semibold break-words">{student.fullName}</p>
                          <p className="mt-1 text-sm font-medium text-muted-foreground">
                            OMR {student.omrRoll || '—'} · {student.batch?.name || '—'}
                          </p>
                        </div>
                        <Badge variant="outline" className="shrink-0 border-rose-500/20 bg-rose-500/5 text-rose-700 dark:text-rose-400 text-sm font-medium">MISSED</Badge>
                      </div>

                      <div className="mt-4 space-y-2.5 text-xs">
                        <div>
                          {student.phoneNumber ? (
                                <a href={'tel:' + student.phoneNumber} className="inline-flex min-h-11 items-center gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:underline" aria-label={'Call student ' + student.fullName}>
                                  <PhoneCall className="h-3.5 w-3.5" /> Student: {student.phoneNumber}
                                </a>
                              ) : (
                                <p className="text-xs text-muted-foreground">No student phone saved</p>
                              )}
                        </div>
                        <div>
                          <div className="text-sm font-medium text-muted-foreground">Exam</div>
                          <div className="mt-0.5 font-black uppercase">{student.exam?.title || '—'}</div>
                        </div>
                        <div className="rounded-xl border border-border/60 bg-background/60 p-3">
                          <div className="text-sm font-medium text-muted-foreground">Guardian</div>
                          <div className="mt-1 font-black">{student.guardianName || 'Guardian'}</div>
                          {student.guardianPhone ? (
                            <a href={'tel:' + student.guardianPhone} className="mt-1 inline-flex items-center gap-2 font-black text-emerald-700 dark:text-emerald-400">
                              <PhoneCall className="h-3.5 w-3.5" /> {student.guardianPhone}
                            </a>
                          ) : (
                            <div className="mt-1 font-bold uppercase text-muted-foreground">No phone saved</div>
                          )}
                        </div>
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <div className="text-sm font-medium text-muted-foreground">Contact status</div>
                            <div className="mt-1 font-black uppercase">{student.inquiry?.status?.replace(/_/g, ' ') || 'NOT CONTACTED'}</div>
                          </div>
                          <Button size="sm" onClick={() => openInquiryDialog(student)} className="h-11 rounded-lg bg-foreground text-background text-sm font-medium">
                            <MessageSquareText className="mr-2 h-3.5 w-3.5" />
                            Contact status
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
              <div className="text-sm font-medium text-muted-foreground">
                {riskRegistry.total || 0} missed student record{riskRegistry.total === 1 ? '' : 's'}
              </div>
              <div className="flex items-center justify-between gap-2 sm:justify-end">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!ready || !riskRegistry.totalPages || riskPage <= 1}
                  onClick={() => setRiskPage((value) => Math.max(1, value - 1))}
                  className="h-11 rounded-lg text-sm font-medium"
                >
                  Previous
                </Button>
                <div className="px-2 text-sm font-medium text-muted-foreground">
                  {riskPage} / {Math.max(1, riskRegistry.totalPages || 1)}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!ready || !riskRegistry.totalPages || riskPage >= riskRegistry.totalPages}
                  onClick={() => setRiskPage((value) => value + 1)}
                  className="h-11 rounded-lg text-sm font-medium"
                >
                  Next
                </Button>
              </div>
            </div>
          </div>
      </section>

      <Dialog open={!!inquiryTarget} onOpenChange={(open) => { if (!open) setInquiryTarget(null); }}>
        <DialogContent className="w-[calc(100%-1rem)] max-w-lg rounded-2xl border-border bg-card">
          <DialogHeader>
            <div className="flex items-center gap-3 text-brand-500">
              <MessageSquareText className="h-5 w-5" />
              <span className="text-xs font-medium">Follow-up</span>
            </div>
            <DialogTitle className="text-xl sm:text-2xl font-semibold uppercase">
              {inquiryTarget?.fullName}
            </DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground">
              Save the latest guardian/student inquiry result for this missed exam.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-muted-foreground">Status</label>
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
                <label className="text-sm font-medium text-muted-foreground">Next Follow-up</label>
                <Input
                  type="datetime-local"
                  value={inquiryFollowUp}
                  onChange={(event) => setInquiryFollowUp(event.target.value)}
                  className="h-11 rounded-xl"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-muted-foreground">Note</label>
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
                className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border px-4 py-3 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                <PhoneCall className="h-4 w-4" /> Call Student {inquiryTarget.phoneNumber}
              </a>
            )}

            {inquiryTarget?.guardianPhone && (
              <a
                href={'tel:' + inquiryTarget.guardianPhone}
                className="flex items-center justify-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/5 px-4 py-3 text-sm font-medium text-emerald-700 dark:text-emerald-400"
              >
                <PhoneCall className="h-4 w-4" />
                Call Guardian {inquiryTarget.guardianPhone}
              </a>
            )}

            <Button
              onClick={saveInquiry}
              disabled={isSavingInquiry}
              className="w-full h-11 rounded-xl bg-brand-500 text-black text-sm font-medium"
            >
              {isSavingInquiry ? 'Saving...' : 'Save follow-up'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
