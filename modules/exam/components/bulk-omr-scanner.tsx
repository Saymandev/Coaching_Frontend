'use client';

import { useState, useRef, useCallback } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import api from '@/lib/api-client';
import {
  ScanLine, UploadCloud, Loader2, CheckCircle2, AlertTriangle, XCircle,
  User, ChevronRight, ArrowLeft, FileImage, ImagePlus
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { ExamService } from '@/services/exam-service';
import { MathRenderer } from '@/components/ui/math-renderer';
import { useAuthStore } from '@/store/use-auth-store';

interface BulkOmrScannerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  examId: string;
  examTitle: string;
}

const blockedFlags = new Set(['account_restricted','payment_restricted','restriction_unknown','not_enrolled']);
const isBlocked = (item: any) => blockedFlags.has(item.flagType);
type ScanPhase = 'upload' | 'scanning' | 'results';

export function BulkOmrScanner({ open, onOpenChange, examId, examTitle }: BulkOmrScannerProps) {
  const [phase, setPhase] = useState<ScanPhase>('upload');
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [progress, setProgress] = useState(0);
  const [progressLabel, setProgressLabel] = useState('');

  // Results
  const [autoSaved, setAutoSaved] = useState<any[]>([]);
  const [flagged, setFlagged] = useState<any[]>([]);
  const [failed, setFailed] = useState<any[]>([]);

  // Flagged review
  const [reviewingIndex, setReviewingIndex] = useState<number | null>(null);
  const [students, setStudents] = useState<any[]>([]);
  const [selectedStudent, setSelectedStudent] = useState('');
  const [overrideReason, setOverrideReason] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const isAdmin = useAuthStore(state => state.user?.role === 'admin');

  const { data: exam } = useQuery({
    queryKey: ['exam', examId],
    queryFn: () => ExamService.getById(examId),
    enabled: !!examId && phase === 'results',
  });

  const reset = () => {
    setPhase('upload');
    setSelectedFiles([]);
    setProgress(0);
    setAutoSaved([]);
    setFlagged([]);
    setFailed([]);
    setReviewingIndex(null);
    setSelectedStudent('');
    setOverrideReason('');
  };

  const handleClose = (val: boolean) => {
    if (!val) reset();
    onOpenChange(val);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const jsonFiles = files.filter(f => f.type === 'application/json' || f.name.endsWith('.json'));
    if (jsonFiles.length > 0) {
      setSelectedFiles([jsonFiles[0]]);
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files).filter(f => f.type === 'application/json' || f.name.endsWith('.json'));
    if (files.length > 0) {
      setSelectedFiles([files[0]]);
    }
  }, []);

  const fetchStudents = async () => {
    try {
      const { data } = await api.get('/student?limit=10000');
      setStudents(Array.isArray(data) ? data : (data?.data || []));
    } catch (err) {
      console.error('Failed to fetch students', err);
    }
  };



  const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

  const startBulkScan = async () => {
    if (selectedFiles.length === 0) return;

    setPhase('scanning');
    setProgress(0);
    setProgressLabel('Uploading JSON and creating a background job...');

    try {
      const formData = new FormData();
      formData.append('files', selectedFiles[0]);

      // This request should now be fast: the backend only validates the JSON,
      // creates a job, and returns a jobId. It no longer waits for 60–200 scans.
      const { data } = await api.post(`/omr/scan/bulk?examId=${examId}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 60000,
      });

      const job = data?.data;
      if (!job?.jobId) {
        throw new Error('Backend did not return a bulk scan job ID.');
      }

      const jobId = job.jobId as string;
      const startedAt = Date.now();
      const MAX_WAIT_MS = 30 * 60 * 1000;
      let consecutiveNetworkErrors = 0;

      while (Date.now() - startedAt < MAX_WAIT_MS) {
        try {
          const response = await api.get(`/omr/scan/bulk/${encodeURIComponent(jobId)}`, {
            timeout: 15000,
          });
          consecutiveNetworkErrors = 0;

          const status = response.data?.data;
          if (!status) {
            const error = new Error('Invalid bulk job status response.');
            (error as any).isBulkJobFailure = true;
            throw error;
          }

          const total = Number(status.total || 0);
          const processed = Number(status.processed || 0);
          const pct = Number.isFinite(status.progress)
            ? Number(status.progress)
            : total > 0
              ? Math.round((processed / total) * 100)
              : 0;

          setProgress(Math.max(0, Math.min(100, pct)));
          setProgressLabel(
            status.status === 'queued'
              ? `Queued — ${total} scan records...`
              : processed === total && status.status === 'processing'
                ? 'Checking duplicate rolls and saving unique sheets...'
                : `Processing ${processed} / ${total}`
          );

          if (status.status === 'complete') {
            const autoSavedResults = status.autoSaved || [];
            const flaggedResults = status.flagged || [];
            const failedResults = status.failed || [];

            setAutoSaved(autoSavedResults);
            setFlagged(flaggedResults);
            setFailed(failedResults);
            setProgress(100);
            setProgressLabel(`Complete — processed ${total} / ${total}`);

            if (flaggedResults.length > 0) {
              await fetchStudents();
            }

            setPhase('results');
            toast({
              title: 'Bulk Scan Complete',
              description: `✅ ${status.autoSavedCount || 0} auto-saved, ⚠️ ${status.flaggedCount || 0} flagged, ❌ ${status.failedCount || 0} failed`,
            });
            return;
          }

          if (status.status === 'failed') {
            const error = new Error(status.error || 'Bulk scan job failed on the server.');
            (error as any).isBulkJobFailure = true;
            throw error;
          }
        } catch (pollError: any) {
          // A transient network problem should NOT turn a still-running job
          // into a false "Bulk Scan Failed" UI state. Keep polling.
          consecutiveNetworkErrors += 1;
          setProgressLabel(
            `Connection hiccup — job ${jobId.slice(0, 8)}... is still processing (retry ${consecutiveNetworkErrors})`,
          );

          // A server-side job failure / HTTP validation failure should stop.
          if (pollError?.isBulkJobFailure) {
            throw pollError;
          }

          const statusCode = pollError?.response?.status;
          if (statusCode && statusCode >= 400 && statusCode !== 408 && statusCode !== 429 && statusCode !== 502 && statusCode !== 503 && statusCode !== 504) {
            throw pollError;
          }

          // Avoid hammering the API when the network is unstable.
          await sleep(Math.min(5000, 1000 + consecutiveNetworkErrors * 500));
          continue;
        }

        await sleep(1500);
      }

      throw new Error('Bulk scan is still processing after 30 minutes. Check the job status before retrying.');
    } catch (err: any) {
      toast({
        title: 'Bulk Scan Failed',
        description: err.response?.data?.message || err.message || 'A critical error occurred.',
        variant: 'destructive',
      });
      setPhase('upload');
    }
  };

  const handleConfirmFlagged = async (flagItem: any) => {
    if (isBlocked(flagItem)) return;
    const studentId = selectedStudent || flagItem.detectedStudent?._id;
    if (!studentId) {
      toast({ title: 'Select a student', variant: 'destructive' });
      return;
    }

    setIsSaving(true);
    try {
      const { data } = await api.post('/omr/scan/confirm-flagged', {
        examId,
        studentId,
        totalScore: flagItem.scanResult.totalScore,
        detectedSetCode: flagItem.scanResult.detectedSetCode || 'A',
        answers: flagItem.scanResult.results.map((r: any) => ({
          questionNumber: r.questionNumber,
          detectedAnswer: r.detectedAnswer,
          correctAnswer: r.correctAnswer,
          isCorrect: r.isCorrect,
          marks: r.awardedMarks,
          confidence: r.confidence,
        })),
        ...(flagItem.flagType === 'omr_protected' ? { overrideReason: overrideReason.trim() } : {}),
      });

      if (data.processed?.length !== 1) {
        const code = String(data.skipped?.[0]?.code || '').toLowerCase();
        if (blockedFlags.has(code)) setFlagged(prev=>prev.map((row,i)=>i===reviewingIndex?{...row,flagType:code,reason:data.skipped[0].reason}:row));
        toast({
          title: 'Result Needs Review',
          description: data.skipped?.[0]?.reason || 'This sheet was not saved.',
          variant: 'destructive',
        });
        return;
      }

      // Move from flagged to autoSaved
      setAutoSaved(prev => [...prev, {
        filename: flagItem.filename,
        studentName: flagItem.detectedStudent?.name || 'Manual',
        regNo: flagItem.detectedStudent?.regNo || '',
        score: flagItem.scanResult.totalScore,
        maxScore: flagItem.scanResult.maxScore,
      }]);
      setFlagged(prev => prev.filter((_, i) => i !== reviewingIndex));
      setReviewingIndex(null);
      setSelectedStudent('');
      setOverrideReason('');

      toast({ title: '✅ Result Saved' });
    } catch (err: any) {
      toast({
        title: 'Save Failed',
        description: err.response?.data?.message || 'Could not save result.',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const toggleOverride = (flagIdx: number, qNum: number, opt: string) => {
    setFlagged(prev => {
      const updated = [...prev];
      const item = { ...updated[flagIdx] };
      const results = item.scanResult.results.map((r: any) => {
        if (r.questionNumber === qNum) {
          const isCorrect = opt === r.correctAnswer;
          return {
            ...r,
            detectedAnswer: opt,
            isCorrect,
            confidence: 'high',
            confidenceScore: 100,
            awardedMarks: isCorrect ? (r.questionMarks || 1) : 0,
          };
        }
        return r;
      });
      const newScore = results.reduce((acc: number, r: any) => acc + (r.awardedMarks || 0), 0);
      item.scanResult = { ...item.scanResult, results, totalScore: newScore };
      updated[flagIdx] = item;
      return updated;
    });
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent onInteractOutside={(e) => e.preventDefault()} className="sm:max-w-[850px] max-h-[90vh] border-border/50 bg-card shadow-2xl p-0 overflow-hidden gap-0 rounded-[2rem]">
        <DialogHeader className="p-8 pb-4">
          <div className="flex items-center gap-3 text-brand-500 mb-2">
            <ScanLine className="h-5 w-5" />
            <span className="text-[10px] font-black uppercase tracking-[0.4em]">Offline Scanner Results</span>
          </div>
          <DialogTitle className="text-3xl font-black uppercase italic tracking-tighter">
            JSON File <span className="text-brand-500">Upload</span>
          </DialogTitle>
          <DialogDescription className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60">
            {examTitle}
          </DialogDescription>
        </DialogHeader>

        <div className="p-8 pt-4 overflow-y-auto max-h-[65vh] custom-scrollbar">
          {/* ===== UPLOAD PHASE ===== */}
          {phase === 'upload' && (
            <div className="space-y-4">
              <input
                type="file"
                accept=".json,application/json"
                className="hidden"
                ref={fileInputRef}
                onChange={handleFileSelect}
              />

              <div
                className="border-2 border-dashed border-border hover:border-brand-500/50 transition-colors rounded-3xl p-10 flex flex-col items-center justify-center text-center cursor-pointer bg-muted/50"
                onClick={() => fileInputRef.current?.click()}
                onDrop={handleDrop}
                onDragOver={e => e.preventDefault()}
              >
                <UploadCloud className="w-12 h-12 text-brand-500 mb-4" />
                <h3 className="text-sm font-black uppercase tracking-widest">
                  Drop JSON from Offline Engine
                </h3>
                <p className="text-[10px] text-muted-foreground mt-2 uppercase font-bold">
                  Or click to browse — .JSON format
                </p>
              </div>

              {selectedFiles.length > 0 && (
                <>
                  <div className="flex items-center justify-between p-4 rounded-2xl bg-muted/50 border border-border">
                    <div className="flex items-center gap-3">
                      <ImagePlus className="h-5 w-5 text-brand-500" />
                      <span className="text-sm font-black uppercase tracking-widest">
                        JSON Selected: {selectedFiles[0].name}
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        onClick={() => setSelectedFiles([])}
                        className="text-xs font-black uppercase text-muted-foreground"
                      >
                        Clear
                      </Button>
                      <Button
                        onClick={startBulkScan}
                        className="bg-brand-500 hover:bg-brand-600 text-black text-xs font-black uppercase tracking-widest"
                      >
                        <ScanLine className="h-4 w-4 mr-2" />
                        Start Scanning
                      </Button>
                    </div>
                  </div>

                  {/* File list preview */}
                  <div className="grid grid-cols-3 gap-2 max-h-40 overflow-y-auto pr-2">
                    {selectedFiles.map((f, i) => (
                      <div key={i} className="flex items-center gap-2 p-2 rounded-xl bg-muted/50 border border-border/50">
                        <FileImage className="h-3 w-3 text-brand-500/50 shrink-0" />
                        <span className="text-[10px] font-bold truncate text-muted-foreground">{f.name}</span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          {/* ===== SCANNING PHASE ===== */}
          {phase === 'scanning' && (
            <div className="flex flex-col items-center justify-center py-16 space-y-2 max-w-sm mx-auto w-full px-8 bg-muted/20 rounded-xl border border-border/50 text-center">
              <p className="text-sm font-mono">{progressLabel}</p>
              
              <div className="text-base font-mono tracking-widest text-brand-500">
                {'█'.repeat(Math.round((progress / 100) * 20))}{'░'.repeat(20 - Math.round((progress / 100) * 20))}
              </div>
              
              <div className="text-sm font-mono text-muted-foreground">
                {progress}%
              </div>
            </div>
          )}

          {/* ===== RESULTS PHASE ===== */}
          {phase === 'results' && reviewingIndex === null && (
            <div className="space-y-6">
              {/* Summary Cards */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <div className="p-4 rounded-2xl border border-brand-500/20 bg-brand-500/5">
                  <div className="flex items-center gap-2 mb-2">
                    <CheckCircle2 className="h-4 w-4 text-brand-500" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-brand-500">Auto-Saved</span>
                  </div>
                  <span className="text-3xl font-black text-brand-500">{autoSaved.length}</span>
                </div>
                <div className="p-4 rounded-2xl border border-amber-500/20 bg-amber-500/5">
                  <div className="flex items-center gap-2 mb-2">
                    <AlertTriangle className="h-4 w-4 text-amber-500" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-amber-500">Needs Review</span>
                  </div>
                  <span className="text-3xl font-black text-amber-500">{flagged.filter(item=>!isBlocked(item)).length}</span>
                </div>
                <div className="p-4 rounded-2xl border border-red-500/20 bg-red-500/5">
                  <div className="flex items-center gap-2 mb-2">
                    <XCircle className="h-4 w-4 text-red-500" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-red-500">Failed</span>
                  </div>
                  <span className="text-3xl font-black text-red-500">{failed.length}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {[
                  ['Account restricted','account_restricted'],
                  ['Payment restricted','payment_restricted'],
                  ['History needs verification','restriction_unknown'],
                  ['Not enrolled','not_enrolled'],
                  ['OMR protected','omr_protected'],
                  ['Duplicate sheets','duplicate']
                ].map(([label,code])=><div key={code} className="rounded-xl border bg-card p-3"><p className="text-xs text-muted-foreground">{label}</p><p className="text-xl font-semibold tabular-nums">{flagged.filter(item=>item.flagType===code).length}</p></div>)}
              </div>
              {/* Auto-Saved List */}
              {autoSaved.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-brand-500 flex items-center gap-2">
                    <CheckCircle2 className="h-3 w-3" /> Successfully Saved
                  </h4>
                  <div className="max-h-40 overflow-y-auto space-y-1 pr-2 custom-scrollbar">
                    {autoSaved.map((item, i) => (
                      <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-brand-500/5 border border-brand-500/10">
                        <div className="flex items-center gap-3 min-w-0">
                          <CheckCircle2 className="h-4 w-4 text-brand-500 shrink-0" />
                          <div className="min-w-0">
                            <span className="text-xs font-bold block truncate">{item.filename || 'scan'}</span>
                            <p className="text-[10px] text-muted-foreground truncate">
                              {item.studentName}
                              {item.regNo ? ` · ${item.regNo}` : ''}
                            </p>
                          </div>
                        </div>
                        <span className="text-xs font-black text-brand-500 shrink-0 ml-3">{item.score}/{item.maxScore}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Flagged List */}
              {flagged.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-amber-500 flex items-center gap-2">
                    <AlertTriangle className="h-3 w-3" /> Needs Your Review
                  </h4>
                  <div className="space-y-1">
                    {flagged.map((item, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between p-3 rounded-xl bg-amber-500/5 border border-amber-500/10 cursor-pointer hover:bg-amber-500/10 transition-colors"
                        onClick={() => {
                          setReviewingIndex(i);
                          setOverrideReason('');
                          if (item.flagType !== 'duplicate' && item.detectedStudent?._id) {
                            setSelectedStudent(item.detectedStudent._id);
                          } else {
                            setSelectedStudent('');
                          }
                        }}
                      >
                        <div className="flex items-center gap-3">
                          <AlertTriangle className="h-4 w-4 text-amber-500" />
                          <div>
                            <span className="text-xs font-bold">{item.filename}</span>
                            <p className="text-xs text-muted-foreground">{item.reason}</p>{isBlocked(item)&&<p className="mt-1 text-xs font-semibold text-destructive">Not saved · {item.detectedStudent?.name} · Roll {item.detectedStudent?.regNo}</p>}
                          </div>
                        </div>
                        <ChevronRight className="h-4 w-4 text-amber-500" />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Failed List */}
              {failed.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-red-500 flex items-center gap-2">
                    <XCircle className="h-3 w-3" /> Failed
                  </h4>
                  <div className="max-h-32 overflow-y-auto space-y-1 pr-2 custom-scrollbar">
                    {failed.map((item, i) => (
                      <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-red-500/5 border border-red-500/10">
                        <div className="flex items-center gap-3">
                          <XCircle className="h-4 w-4 text-red-500" />
                          <div>
                            <span className="text-xs font-bold">{item.filename}</span>
                            <p className="text-[10px] text-red-400">{item.reason}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex justify-end pt-4 border-t border-border/50">
                <Button
                  variant="ghost"
                  onClick={reset}
                  className="text-xs font-black uppercase tracking-widest text-muted-foreground"
                >
                  Scan More Sheets
                </Button>
              </div>
            </div>
          )}

          {/* ===== FLAGGED REVIEW PANEL ===== */}
          {phase === 'results' && reviewingIndex !== null && flagged[reviewingIndex] && (() => {
            const item = flagged[reviewingIndex];
            if (isBlocked(item)) return <section className="space-y-4">
              <Button variant="ghost" onClick={()=>setReviewingIndex(null)}><ArrowLeft className="mr-2 h-4 w-4"/>Back to results</Button>
              <div className="rounded-xl border border-destructive/30 bg-card p-4 space-y-2">
                <h3 className="font-semibold text-destructive">{item.flagType==='restriction_unknown'?'Eligibility needs verification':'Result skipped'}</h3>
                <p className="font-medium">{item.detectedStudent?.name || 'Student'} · Roll {item.detectedStudent?.regNo || 'Unknown'}</p>
                <p className="text-sm text-muted-foreground">{item.filename}</p><p className="text-sm">{item.reason}</p>
                <p className="text-xs text-muted-foreground">No result was saved. Account and payment restrictions cannot be overridden. Correct any verified source record and rescan if necessary.</p>
              </div>
            </section>;
            const sr = item.scanResult;
            // Show only ambiguous questions
            const reviewQs = sr.results.filter((r: any) => r.confidence === 'low' || r.confidence === 'medium');
            const goodQs = sr.results.filter((r: any) => r.confidence === 'high');

            return (
              <div className="space-y-5">
                <Button
                  variant="ghost"
                  onClick={() => { setReviewingIndex(null); setSelectedStudent(''); setOverrideReason(''); }}
                  className="text-xs font-black uppercase tracking-widest text-muted-foreground -ml-2"
                >
                  <ArrowLeft className="h-4 w-4 mr-2" /> Back to Results
                </Button>

                <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-black uppercase tracking-widest text-amber-500">{item.filename}</h3>
                      <p className="text-[10px] text-muted-foreground mt-1">
                        {goodQs.length} questions OK • {reviewQs.length} need review
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="text-2xl font-black text-foreground">{sr.totalScore}</span>
                      <span className="text-sm text-muted-foreground">/{sr.maxScore}</span>
                    </div>
                  </div>
                </div>

                {item.flagType === 'omr_protected' && (
                  <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/30 space-y-3">
                    <div>
                      <h4 className="text-[10px] font-black uppercase tracking-widest text-red-500">
                        Offline OMR Protection Active
                      </h4>
                      <p className="text-xs text-muted-foreground mt-1">
                        This student blocked offline OMR for {item.examDate}. Online exams remain available.
                      </p>
                    </div>
                    {isAdmin ? (
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                          Admin override reason (required)
                        </label>
                        <Input
                          value={overrideReason}
                          onChange={(event) => setOverrideReason(event.target.value)}
                          maxLength={500}
                          placeholder="Example: Student attended with verified written consent"
                          className="bg-background border-red-500/30"
                        />
                        <p className="text-[10px] text-muted-foreground">
                          The exam, date, reason, time, and administrator will be stored in the audit history.
                        </p>
                      </div>
                    ) : (
                      <p className="text-xs font-bold text-red-500">
                        Only an administrator can override this protection. Ask an admin to review this sheet.
                      </p>
                    )}
                  </div>
                )}

                {/* Student Selection */}
                <div className="p-4 rounded-2xl bg-muted/50 border border-border space-y-3">
                  <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2 block">
                    {item.flagType === 'duplicate'
                      ? item.duplicateScope === 'upload'
                        ? `⚠️ DUPLICATE ROLL: ${item.duplicateCount} sheets share roll ${sr.detectedRegNumber} in this upload. All are held for review; none were auto-saved. Verify each sheet and select the correct student below:`
                        : `⚠️ DUPLICATE ROLL: Detected as ${item.detectedStudent?.name} (${item.detectedStudent?.regNo}) who is already graded. Search & Select the correct student below:`
                      : item.detectedStudent 
                        ? `Detected: ${item.detectedStudent.name} (${item.detectedStudent.regNo})` 
                        : 'Search by Roll / Select Student'}
                  </label>
                  <div className="flex gap-2">
                    <Input 
                      placeholder="Type Roll..." 
                      className="bg-background border-border w-32 h-10 text-xs"
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val.length >= 3) {
                          const found = students.find(s => 
                            s.regNo === val || 
                            s.omrRoll === val || 
                            s.studentId === val || 
                            s.sscRegistration === val
                          );
                          if (found) {
                            setSelectedStudent(found._id);
                          } else {
                            setSelectedStudent('');
                          }
                        } else {
                          setSelectedStudent('');
                        }
                      }}
                    />
                    <Select value={selectedStudent} onValueChange={setSelectedStudent}>
                      <SelectTrigger className="bg-background border-border h-10 flex-1">
                        <SelectValue placeholder="Or select from list..." />
                      </SelectTrigger>
                      <SelectContent className="bg-background border-border max-h-60">
                        {students.map((s: any) => (
                          <SelectItem key={s._id} value={s._id}>
                            <div className="flex items-center gap-2">
                              <User className="h-3 w-3 text-brand-500" />
                              <span className="text-xs font-bold">{s.user?.fullName || 'Unknown'} ({s.regNo || s.omrRoll || s.studentId})</span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Only show ambiguous questions */}
                {reviewQs.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="text-[10px] font-black uppercase tracking-widest text-amber-500">
                      Questions Needing Review ({reviewQs.length})
                    </h4>
                    <div className="max-h-[30vh] overflow-y-auto pr-2 custom-scrollbar space-y-2">
                      {reviewQs.map((r: any) => (
                        <div
                          key={r.questionNumber}
                          className="p-3 rounded-xl border border-amber-500/30 bg-amber-500/5 flex flex-col"
                        >
                          <div className="flex items-center gap-3">
                            <span className="text-xs font-black w-8 text-muted-foreground">Q.{r.questionNumber}</span>
                          </div>
                          <div className="flex flex-col gap-2 w-full mt-2">
                            {['A', 'B', 'C', 'D'].map((opt, idx) => {
                              const examQuestion = exam?.questions?.[r.questionNumber - 1];
                              const optionText = examQuestion?.options?.[idx] || '';
                              const optionImage = examQuestion?.optionImageUrls?.[idx] || '';

                              return (
                                <div key={opt} className="flex items-center gap-3 bg-background/50 p-2 rounded-lg border border-border/50">
                                  <button
                                    onClick={() => toggleOverride(reviewingIndex, r.questionNumber, opt)}
                                    className={`
                                      h-8 w-8 rounded-full border-2 text-[10px] font-black transition-colors shrink-0
                                      ${r.detectedAnswer === opt
                                        ? 'bg-brand-500 border-brand-500 text-black'
                                        : 'border-border/50 text-muted-foreground hover:border-brand-500/50'
                                      }
                                    `}
                                  >
                                    {opt}
                                  </button>
                                  {(optionText || optionImage) && (
                                    <div className="flex items-center gap-2">
                                      {optionImage && (
                                        <img src={optionImage} alt={`Option ${opt}`} className="h-8 object-contain rounded bg-white" />
                                      )}
                                      {optionText && (
                                        <span className="text-xs font-semibold text-foreground"><MathRenderer content={optionText} /></span>
                                      )}
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                          <span className="text-[10px] font-bold text-amber-500 mt-2 self-end">
                            {r.confidenceScore}%
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex justify-end gap-3 pt-4 border-t border-border/50">
                  <Button
                    onClick={() => handleConfirmFlagged(item)}
                    disabled={
                      isSaving
                      || (!selectedStudent && (!item.detectedStudent?._id || item.flagType === 'duplicate'))
                      || (item.flagType === 'omr_protected' && (!isAdmin || overrideReason.trim().length < 5))
                    }
                    className="bg-brand-500 hover:bg-brand-600 text-black text-xs font-black uppercase tracking-widest"
                  >
                    {isSaving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                    {item.flagType === 'omr_protected' ? 'Admin Override & Save' : 'Confirm & Save'}
                  </Button>
                </div>
              </div>
            );
          })()}
        </div>
      </DialogContent>
    </Dialog>
  );
}


