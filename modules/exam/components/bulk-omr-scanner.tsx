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

interface BulkOmrScannerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  examId: string;
  examTitle: string;
}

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
  const [isSaving, setIsSaving] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const reset = () => {
    setPhase('upload');
    setSelectedFiles([]);
    setProgress(0);
    setAutoSaved([]);
    setFlagged([]);
    setFailed([]);
    setReviewingIndex(null);
    setSelectedStudent('');
  };

  const handleClose = (val: boolean) => {
    if (!val) reset();
    onOpenChange(val);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const images = files.filter(f => f.type.startsWith('image/'));
    setSelectedFiles(prev => [...prev, ...images]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files).filter(f => f.type.startsWith('image/'));
    setSelectedFiles(prev => [...prev, ...files]);
  }, []);

  const fetchStudents = async () => {
    try {
      const { data } = await api.get('/student?limit=10000');
      setStudents(Array.isArray(data) ? data : (data?.data || []));
    } catch (err) {
      console.error('Failed to fetch students', err);
    }
  };



  const startBulkScan = async () => {
    if (selectedFiles.length === 0) return;

    setPhase('scanning');
    setProgress(0);
    setProgressLabel('Compressing images for faster upload...');

    // Larger chunks to saturate the backend's 4 parallel Python workers
    const chunkSize = 8;
    const totalChunks = Math.ceil(selectedFiles.length / chunkSize);
    
    let allAutoSaved: any[] = [];
    let allFlagged: any[] = [];
    let allFailed: any[] = [];

    try {
      for (let i = 0; i < selectedFiles.length; i += chunkSize) {
        const currentChunkNumber = Math.floor(i / chunkSize) + 1;
        setProgressLabel(`Batch ${currentChunkNumber}/${totalChunks} — Compressing & uploading...`);
        
        const chunkFiles = selectedFiles.slice(i, i + chunkSize);
        
        const formData = new FormData();
        chunkFiles.forEach(file => formData.append('files', file));

        try {
          const { data } = await api.post(`/omr/scan/bulk?examId=${examId}`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
            timeout: 600000,
          });

          const result = data.data;
          allAutoSaved = [...allAutoSaved, ...(result.autoSaved || [])];
          allFlagged = [...allFlagged, ...(result.flagged || [])];
          allFailed = [...allFailed, ...(result.failed || [])];
        } catch (chunkErr: any) {
          // If a chunk fails (e.g., network timeout), mark its files as failed and continue
          chunkFiles.forEach((file, idx) => {
            allFailed.push({
              filename: file.name,
              index: i + idx,
              reason: chunkErr.response?.data?.message || 'Network error or timeout during upload.',
            });
          });
        }

        const progressPercent = Math.min(100, Math.round(((i + chunkSize) / selectedFiles.length) * 100));
        setProgress(progressPercent);
      }

      setAutoSaved(allAutoSaved);
      setFlagged(allFlagged);
      setFailed(allFailed);

      if (allFlagged.length > 0) {
        await fetchStudents();
      }

      setPhase('results');

      toast({
        title: 'Bulk Scan Complete',
        description: `✅ ${allAutoSaved.length} auto-saved, ⚠️ ${allFlagged.length} flagged, ❌ ${allFailed.length} failed`,
      });
    } catch (err: any) {
      toast({
        title: 'Bulk Scan Failed',
        description: err.message || 'A critical error occurred.',
        variant: 'destructive',
      });
      setPhase('upload');
    }
  };

  const handleConfirmFlagged = async (flagItem: any) => {
    const studentId = selectedStudent || flagItem.detectedStudent?._id;
    if (!studentId) {
      toast({ title: 'Select a student', variant: 'destructive' });
      return;
    }

    setIsSaving(true);
    try {
      await api.post('/omr/scan/confirm-flagged', {
        examId,
        studentId,
        totalScore: flagItem.scanResult.totalScore,
        answers: flagItem.scanResult.results.map((r: any) => ({
          questionNumber: r.questionNumber,
          detectedAnswer: r.detectedAnswer,
          correctAnswer: r.correctAnswer,
          isCorrect: r.isCorrect,
          marks: r.awardedMarks,
          confidence: r.confidence,
        })),
      });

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
      <DialogContent className="sm:max-w-[850px] max-h-[90vh] border-white/5 bg-[#0a0a0a] shadow-2xl p-0 overflow-hidden gap-0 rounded-[2rem]">
        <DialogHeader className="p-8 pb-4">
          <div className="flex items-center gap-3 text-emerald-500 mb-2">
            <ScanLine className="h-5 w-5" />
            <span className="text-[10px] font-black uppercase tracking-[0.4em]">Bulk OMR Processing Engine</span>
          </div>
          <DialogTitle className="text-3xl font-black uppercase italic tracking-tighter">
            Smart <span className="text-emerald-500">Batch Scanner</span>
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
                accept="image/jpeg,image/png"
                multiple
                className="hidden"
                ref={fileInputRef}
                onChange={handleFileSelect}
              />

              <div
                className="border-2 border-dashed border-white/10 hover:border-emerald-500/50 transition-colors rounded-3xl p-10 flex flex-col items-center justify-center text-center cursor-pointer bg-white/[0.02]"
                onClick={() => fileInputRef.current?.click()}
                onDrop={handleDrop}
                onDragOver={e => e.preventDefault()}
              >
                <UploadCloud className="w-12 h-12 text-emerald-500 mb-4" />
                <h3 className="text-sm font-black uppercase tracking-widest">
                  Drop OMR Images Here
                </h3>
                <p className="text-[10px] text-muted-foreground mt-2 uppercase font-bold">
                  Or click to browse — JPG/PNG — up to 200 sheets
                </p>
              </div>

              {selectedFiles.length > 0 && (
                <>
                  <div className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/10">
                    <div className="flex items-center gap-3">
                      <ImagePlus className="h-5 w-5 text-emerald-500" />
                      <span className="text-sm font-black uppercase tracking-widest">
                        {selectedFiles.length} Sheet{selectedFiles.length !== 1 ? 's' : ''} Selected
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
                        className="bg-emerald-500 hover:bg-emerald-600 text-black text-xs font-black uppercase tracking-widest"
                      >
                        <ScanLine className="h-4 w-4 mr-2" />
                        Start Scanning
                      </Button>
                    </div>
                  </div>

                  {/* File list preview */}
                  <div className="grid grid-cols-3 gap-2 max-h-40 overflow-y-auto pr-2">
                    {selectedFiles.map((f, i) => (
                      <div key={i} className="flex items-center gap-2 p-2 rounded-xl bg-white/[0.02] border border-white/5">
                        <FileImage className="h-3 w-3 text-emerald-500/50 shrink-0" />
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
            <div className="flex flex-col items-center justify-center py-16 space-y-6">
              <Loader2 className="w-16 h-16 text-emerald-500 animate-spin" />
              <h3 className="text-sm font-black uppercase tracking-widest text-emerald-500">
                Processing Sheets...
              </h3>
              <p className="text-[10px] text-muted-foreground uppercase font-bold">{progressLabel}</p>
              <div className="w-64 h-2 bg-white/10 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          {/* ===== RESULTS PHASE ===== */}
          {phase === 'results' && reviewingIndex === null && (
            <div className="space-y-6">
              {/* Summary Cards */}
              <div className="grid grid-cols-3 gap-3">
                <div className="p-4 rounded-2xl border border-emerald-500/20 bg-emerald-500/5">
                  <div className="flex items-center gap-2 mb-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-emerald-500">Auto-Saved</span>
                  </div>
                  <span className="text-3xl font-black text-emerald-500">{autoSaved.length}</span>
                </div>
                <div className="p-4 rounded-2xl border border-amber-500/20 bg-amber-500/5">
                  <div className="flex items-center gap-2 mb-2">
                    <AlertTriangle className="h-4 w-4 text-amber-500" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-amber-500">Needs Review</span>
                  </div>
                  <span className="text-3xl font-black text-amber-500">{flagged.length}</span>
                </div>
                <div className="p-4 rounded-2xl border border-red-500/20 bg-red-500/5">
                  <div className="flex items-center gap-2 mb-2">
                    <XCircle className="h-4 w-4 text-red-500" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-red-500">Failed</span>
                  </div>
                  <span className="text-3xl font-black text-red-500">{failed.length}</span>
                </div>
              </div>

              {/* Auto-Saved List */}
              {autoSaved.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-emerald-500 flex items-center gap-2">
                    <CheckCircle2 className="h-3 w-3" /> Successfully Saved
                  </h4>
                  <div className="max-h-40 overflow-y-auto space-y-1 pr-2 custom-scrollbar">
                    {autoSaved.map((item, i) => (
                      <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/10">
                        <div className="flex items-center gap-3">
                          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                          <span className="text-xs font-bold">{item.studentName}</span>
                          <span className="text-[10px] text-muted-foreground">{item.regNo}</span>
                        </div>
                        <span className="text-xs font-black text-emerald-500">{item.score}/{item.maxScore}</span>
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
                            <p className="text-[10px] text-muted-foreground">{item.reason}</p>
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

              <div className="flex justify-end pt-4 border-t border-white/5">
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
            const sr = item.scanResult;
            // Show only ambiguous questions
            const reviewQs = sr.results.filter((r: any) => r.confidence === 'low' || r.confidence === 'medium');
            const goodQs = sr.results.filter((r: any) => r.confidence === 'high');

            return (
              <div className="space-y-5">
                <Button
                  variant="ghost"
                  onClick={() => { setReviewingIndex(null); setSelectedStudent(''); }}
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
                      <span className="text-2xl font-black text-white">{sr.totalScore}</span>
                      <span className="text-sm text-muted-foreground">/{sr.maxScore}</span>
                    </div>
                  </div>
                </div>

                {/* Student Selection */}
                <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3">
                  <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2 block">
                    {item.flagType === 'duplicate'
                      ? `⚠️ DUPLICATE ROLL: Detected as ${item.detectedStudent?.name} (${item.detectedStudent?.regNo}) who is already graded. Search & Select the correct student below:`
                      : item.detectedStudent 
                        ? `Detected: ${item.detectedStudent.name} (${item.detectedStudent.regNo})` 
                        : 'Search by Roll / Select Student'}
                  </label>
                  <div className="flex gap-2">
                    <Input 
                      placeholder="Type Roll..." 
                      className="bg-black border-white/10 w-32 h-10 text-xs"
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
                      <SelectTrigger className="bg-black border-white/10 h-10 flex-1">
                        <SelectValue placeholder="Or select from list..." />
                      </SelectTrigger>
                      <SelectContent className="bg-black border-white/10 max-h-60">
                        {students.map((s: any) => (
                          <SelectItem key={s._id} value={s._id}>
                            <div className="flex items-center gap-2">
                              <User className="h-3 w-3 text-emerald-500" />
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
                          className="p-3 rounded-xl border border-amber-500/30 bg-amber-500/5 flex items-center justify-between"
                        >
                          <div className="flex items-center gap-3">
                            <span className="text-xs font-black w-8 text-muted-foreground">Q.{r.questionNumber}</span>
                            <div className="flex gap-1.5">
                              {['A', 'B', 'C', 'D'].map((opt) => (
                                <button
                                  key={opt}
                                  type="button"
                                  onClick={() => toggleOverride(reviewingIndex, r.questionNumber, opt)}
                                  className={`w-7 h-7 rounded-full text-[10px] font-bold transition-all ${
                                    r.detectedAnswer === opt
                                      ? 'bg-emerald-500 text-black border-emerald-500'
                                      : 'border border-white/20 text-muted-foreground hover:border-emerald-500/50'
                                  }`}
                                >
                                  {opt}
                                </button>
                              ))}
                            </div>
                          </div>
                          <span className="text-[10px] font-bold text-amber-500">
                            {r.confidenceScore}%
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex justify-end gap-3 pt-4 border-t border-white/5">
                  <Button
                    onClick={() => handleConfirmFlagged(item)}
                    disabled={isSaving || (!selectedStudent && (!item.detectedStudent?._id || item.flagType === 'duplicate'))}
                    className="bg-emerald-500 hover:bg-emerald-600 text-black text-xs font-black uppercase tracking-widest"
                  >
                    {isSaving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                    Confirm & Save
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
