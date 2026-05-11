'use client';

import { useState, useRef, useCallback } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { 
  Loader2, ScanLine, CheckCircle2, AlertTriangle, UploadCloud, 
  FileImage, XCircle, FolderOpen, Zap, BarChart3 
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import api from '@/lib/api-client';

interface BulkScanModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  examId: string;
  examTitle: string;
}

type BulkState = 'idle' | 'processing' | 'complete';

interface SuccessResult {
  filename: string;
  studentName: string;
  regNo: string;
  score: number;
  maxScore: number;
  setCode: string;
}

interface FailedResult {
  filename: string;
  reason: string;
  scanResult?: any;
  detectedStudent?: { _id: string; name: string; regNo: string };
}

export function BulkScanModal({ open, onOpenChange, examId, examTitle }: BulkScanModalProps) {
  const [state, setState] = useState<BulkState>('idle');
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [progress, setProgress] = useState(0);
  const [successResults, setSuccessResults] = useState<SuccessResult[]>([]);
  const [failedResults, setFailedResults] = useState<FailedResult[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const resetState = () => {
    setState('idle');
    setSelectedFiles([]);
    setProgress(0);
    setSuccessResults([]);
    setFailedResults([]);
  };

  const handleFiles = (files: FileList | File[]) => {
    const imageFiles = Array.from(files).filter(f => f.type.startsWith('image/'));
    if (imageFiles.length === 0) {
      toast({ variant: 'destructive', title: 'Invalid Files', description: 'Please select image files (JPG, PNG).' });
      return;
    }
    setSelectedFiles(prev => [...prev, ...imageFiles]);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files) {
      handleFiles(e.dataTransfer.files);
    }
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const removeFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const startBulkScan = async () => {
    if (selectedFiles.length === 0) return;

    setState('processing');
    setProgress(0);

    const formData = new FormData();
    selectedFiles.forEach(file => {
      formData.append('files', file);
    });

    try {
      // Simulate progress while waiting
      const progressInterval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return prev;
          }
          return prev + Math.random() * 15;
        });
      }, 500);

      const { data } = await api.post(`/omr/scan/bulk?examId=${examId}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 600000, // 10 min timeout for AI vision processing
      });

      clearInterval(progressInterval);
      setProgress(100);

      const result = data.data;
      setSuccessResults(result.autoSaved || []);
      setFailedResults([...(result.flagged || []), ...(result.failed || [])]);
      setState('complete');

      toast({
        title: 'Bulk Scan Complete',
        description: `${result.autoSavedCount || 0} saved, ${(result.flaggedCount || 0) + (result.failedCount || 0)} need review.`,
      });
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Bulk Scan Failed',
        description: error.response?.data?.message || 'An error occurred during processing.',
      });
      setState('idle');
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) resetState(); onOpenChange(v); }}>
      <DialogContent className="sm:max-w-[800px] border-white/5 bg-[#0a0a0a] shadow-2xl p-0 overflow-hidden gap-0 rounded-[2rem]">
        <DialogHeader className="p-8 pb-4">
          <div className="flex items-center gap-3 text-emerald-500 mb-2">
            <Zap className="h-5 w-5" />
            <span className="text-[10px] font-black uppercase tracking-[0.4em]">High-Speed Batch Processing</span>
          </div>
          <DialogTitle className="text-3xl font-black uppercase italic tracking-tighter">
            Bulk OMR <span className="text-emerald-500">Scanner</span>
          </DialogTitle>
          <DialogDescription className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60">
            {examTitle} • Canon DR-C240 Optimized
          </DialogDescription>
        </DialogHeader>

        <div className="p-8 pt-4">
          {state === 'idle' && (
            <div className="space-y-6">
              {/* Drop Zone */}
              <div 
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onClick={() => fileInputRef.current?.click()}
                className={`
                  relative border-2 border-dashed rounded-3xl p-12 text-center cursor-pointer transition-all duration-300
                  ${isDragOver 
                    ? 'border-emerald-500 bg-emerald-500/5 scale-[1.02]' 
                    : 'border-white/10 bg-white/[0.02] hover:border-emerald-500/50 hover:bg-white/[0.04]'
                  }
                `}
              >
                <input 
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => e.target.files && handleFiles(e.target.files)}
                />
                <FolderOpen className={`w-12 h-12 mx-auto mb-4 transition-colors ${isDragOver ? 'text-emerald-500' : 'text-muted-foreground'}`} />
                <h3 className="text-sm font-black uppercase tracking-widest mb-2">
                  {isDragOver ? 'Drop Files Here' : 'Select Scanned Images'}
                </h3>
                <p className="text-[10px] text-muted-foreground font-bold uppercase">
                  Drag & Drop or Click to Browse • JPG / PNG • Up to 200 files
                </p>
              </div>

              {/* Selected Files List */}
              {selectedFiles.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-black uppercase tracking-widest text-muted-foreground">
                      {selectedFiles.length} {selectedFiles.length === 1 ? 'File' : 'Files'} Selected
                    </h4>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => setSelectedFiles([])}
                      className="text-[10px] font-bold text-red-500 hover:text-red-400"
                    >
                      Clear All
                    </Button>
                  </div>

                  <div className="max-h-40 overflow-y-auto space-y-1 pr-2 custom-scrollbar">
                    {selectedFiles.map((file, i) => (
                      <div key={i} className="flex items-center justify-between p-2 rounded-lg bg-white/[0.03] border border-white/5">
                        <div className="flex items-center gap-2">
                          <FileImage className="h-3 w-3 text-emerald-500/50" />
                          <span className="text-[11px] font-medium truncate max-w-[300px]">{file.name}</span>
                          <span className="text-[9px] text-muted-foreground">{(file.size / 1024).toFixed(0)} KB</span>
                        </div>
                        <button onClick={(e) => { e.stopPropagation(); removeFile(i); }} className="text-red-500/50 hover:text-red-500">
                          <XCircle className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>

                  <Button 
                    onClick={startBulkScan}
                    className="w-full bg-emerald-500 hover:bg-emerald-600 text-black font-black uppercase tracking-widest h-12 rounded-2xl text-sm"
                  >
                    <ScanLine className="mr-2 h-4 w-4" />
                    Start Bulk Scan ({selectedFiles.length} {selectedFiles.length === 1 ? 'Sheet' : 'Sheets'})
                  </Button>
                </div>
              )}
            </div>
          )}

          {state === 'processing' && (
            <div className="flex flex-col items-center justify-center py-16 space-y-8">
              <div className="relative">
                <div className="w-24 h-24 border-4 border-emerald-500/20 rounded-full animate-pulse" />
                <Loader2 className="absolute inset-0 m-auto w-10 h-10 text-emerald-500 animate-spin" />
              </div>
              <div className="text-center space-y-2">
                <h3 className="text-lg font-black uppercase tracking-widest">Processing {selectedFiles.length} Sheets...</h3>
                <p className="text-[11px] text-muted-foreground font-bold">AI Vision Reading Bubbles • Detecting Registration Numbers • Scoring Answers</p>
              </div>
              {/* Progress Bar */}
              <div className="w-full max-w-md">
                <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-emerald-500 to-emerald-400 rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(progress, 100)}%` }}
                  />
                </div>
                <p className="text-[10px] text-muted-foreground font-bold text-center mt-2">{Math.round(progress)}%</p>
              </div>
            </div>
          )}

          {state === 'complete' && (
            <div className="space-y-6">
              {/* Summary Dashboard */}
              <div className="grid grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/5 text-center">
                  <BarChart3 className="h-5 w-5 text-blue-400 mx-auto mb-2" />
                  <p className="text-2xl font-black">{successResults.length + failedResults.length}</p>
                  <p className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground mt-1">Total Processed</p>
                </div>
                <div className="p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/20 text-center">
                  <CheckCircle2 className="h-5 w-5 text-emerald-500 mx-auto mb-2" />
                  <p className="text-2xl font-black text-emerald-500">{successResults.length}</p>
                  <p className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground mt-1">Auto-Saved</p>
                </div>
                <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/20 text-center">
                  <AlertTriangle className="h-5 w-5 text-amber-500 mx-auto mb-2" />
                  <p className="text-2xl font-black text-amber-500">{failedResults.length}</p>
                  <p className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground mt-1">Need Review</p>
                </div>
              </div>

              {/* Success Results */}
              {successResults.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-emerald-500 flex items-center gap-2">
                    <CheckCircle2 className="h-3 w-3" />
                    Successfully Saved Results
                  </h4>
                  <div className="max-h-40 overflow-y-auto pr-2 custom-scrollbar space-y-1">
                    {successResults.map((r, i) => (
                      <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/10">
                        <div className="flex items-center gap-3">
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                          <div>
                            <p className="text-xs font-bold">{r.studentName}</p>
                            <p className="text-[9px] text-muted-foreground">Reg: {r.regNo} • Set {r.setCode}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-black text-emerald-500">{r.score}/{r.maxScore}</p>
                          <p className="text-[9px] text-muted-foreground">{r.filename}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Failed Results */}
              {failedResults.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-amber-500 flex items-center gap-2">
                    <AlertTriangle className="h-3 w-3" />
                    Requires Manual Review
                  </h4>
                  <div className="max-h-40 overflow-y-auto pr-2 custom-scrollbar space-y-1">
                    {failedResults.map((r, i) => (
                      <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-amber-500/5 border border-amber-500/10">
                        <div className="flex items-center gap-3">
                          <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
                          <div>
                            <p className="text-xs font-bold">{r.filename}</p>
                            <p className="text-[9px] text-amber-500/80 max-w-[350px] truncate">{r.reason}</p>
                          </div>
                        </div>
                        {r.detectedStudent && (
                          <div className="text-right">
                            <p className="text-[10px] font-bold">{r.detectedStudent.name}</p>
                            <p className="text-[9px] text-muted-foreground">Reg: {r.detectedStudent.regNo}</p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex justify-end gap-3 pt-4 border-t border-white/5">
                <Button 
                  variant="ghost" 
                  onClick={resetState}
                  className="text-xs font-black uppercase tracking-widest text-muted-foreground"
                >
                  Scan More
                </Button>
                <Button 
                  onClick={() => { resetState(); onOpenChange(false); }}
                  className="bg-emerald-500 hover:bg-emerald-600 text-black text-xs font-black uppercase tracking-widest rounded-xl px-6"
                >
                  Done
                </Button>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
