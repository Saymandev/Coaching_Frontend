'use client';

import { useState, useRef, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Camera, FileImage, Loader2, ScanLine, User, CheckCircle2, AlertCircle, UploadCloud, AlertTriangle, RefreshCcw } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import api from '@/lib/api-client';
import { useQuery } from '@tanstack/react-query';
import { assessCameraFrame } from './omr-camera-quality';

interface OmrScanModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  examId: string;
  examTitle: string;
}

export function OmrScanModal({ open, onOpenChange, examId, examTitle }: OmrScanModalProps) {
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<any | null>(null);
  const [students, setStudents] = useState<any[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<string>('');
  const [isSaving, setIsSaving] = useState(false);
  const eligibility = useQuery<{allowed:boolean;code:string;reason:string}>({
    queryKey:['offline-eligibility',examId,selectedStudent],
    queryFn:async({signal})=>(await api.get('/omr/eligibility',{params:{examId,studentId:selectedStudent},signal})).data,
    enabled:open && !!selectedStudent && !!scanResult, staleTime:0, retry:false,
  });
  const [progressLabel, setProgressLabel] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  
  // Live Camera Viewfinder State
  const [isCameraActive, setIsCameraActive] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  
  const [capture, setCapture] = useState<{ blob: Blob; url: string; issues: string[]; width: number; height: number } | null>(null);
  const capturingRef = useRef(false);
  const captureGeneration = useRef(0);
  useEffect(() => { captureGeneration.current++; return () => { captureGeneration.current++; streamRef.current?.getTracks().forEach(track => track.stop()); }; }, [open]);
  const openRef = useRef(open);
  openRef.current = open;
  useEffect(() => () => { if (capture) URL.revokeObjectURL(capture.url); }, [capture]);

  const { toast } = useToast();

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsCameraActive(false);
  };

  // Fetch students for dropdown
  useEffect(() => {
    if (open) {
      fetchStudents();
    } else {
      // Reset state when closed
      setScanResult(null);
      setSelectedStudent('');
      setIsScanning(false);
      setIsSaving(false);
      stopCamera();
    }
  }, [open]);

  const fetchStudents = async () => {
    try {
      const { data } = await api.get('/student?limit=10000');
      setStudents(Array.isArray(data) ? data : (data?.data || []));
    } catch (error) {
      console.error('Failed to fetch students', error);
    }
  };



  const processImageFile = async (file: File | Blob) => {
    setIsScanning(true);
    setScanResult(null);
    setProgressLabel('Processing image...');

    const formData = new FormData();
    formData.append('file', file, 'scan.jpg');

    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';
      const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : '';
      const response = await fetch(`${baseUrl}/omr/scan/stream?examId=${examId}`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      if (!response.ok) {
        const text = await response.text();
        throw new Error(text);
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error('No response stream');

      const decoder = new TextDecoder();
      let buffer = '';
      let result: any = null;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n\n');
        buffer = lines.pop() || '';

        for (const block of lines) {
          const eventMatch = block.match(/^event: (\w+)$/m);
          const dataMatch = block.match(/^data: (.+)$/m);
          if (!eventMatch || !dataMatch) continue;

          const event = eventMatch[1];
          const data = JSON.parse(dataMatch[1]);

          if (event === 'progress') {
            setProgressLabel(data.label);
          } else if (event === 'result') {
            result = data.data;
          } else if (event === 'error') {
            throw new Error(data.message);
          }
        }
      }

      if (!result) throw new Error('No scan result received');

      // --- CRITICAL SECURITY CHECK: Exam Mismatch Validation ---
      if (result.examId !== examId) {
        toast({
          variant: 'destructive',
          title: '⛔ Exam Mismatch Detected',
          description: `This OMR sheet belongs to "${result.examTitle || 'a different exam'}". You are currently in "${examTitle}". Please scan the correct sheet.`,
          duration: 10000,
        });
        setScanResult(null);
        return;
      }

      if (result.questionGridValid === false || !Array.isArray(result.results) || result.results.length === 0) {
        throw new Error('The sheet could not be aligned reliably. Retake the photo with all four corner markers and the entire answer grid visible.');
      }
      setScanResult(result);
      
      // Auto-select student by OMR Roll
      if (result.detectedRegNumber && students.length > 0) {
        const matchedStudent = students.find((s: any) => s.omrRoll === result.detectedRegNumber);
        if (matchedStudent) {
          setSelectedStudent(matchedStudent._id);
          toast({
            title: 'Student Auto-Detected',
            description: `Matched ID/Roll: ${result.detectedRegNumber} (${matchedStudent.user?.fullName || 'Student'})`,
          });
        } else {
          toast({
            variant: 'destructive',
            title: 'Student Not Found',
            description: `No student matches Roll/Reg No: ${result.detectedRegNumber}. Please select manually.`,
          });
        }
      } else {
        toast({ title: 'Success', description: 'OMR sheet scanned successfully.' });
      }
    } catch (error: any) {
      toast({ 
        title: 'Error', 
        description: error.message || 'Failed to scan OMR sheet.',
        variant: 'destructive'
      });
      console.error('OMR Scan error:', error);
    } finally {
      setIsScanning(false);
      setProgressLabel('');
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) await processImageFile(file);
  };

  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');


  const startCamera = async (mode = facingMode) => {
    stopCamera(); // stop existing stream if any
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: { ideal: mode }, width: { ideal: 1920 }, height: { ideal: 1080 } } 
      });
      streamRef.current = stream;
      setFacingMode(mode);
      setIsCameraActive(true);
    } catch (err) {
      console.error('Failed to access camera', err);
      toast({ 
        title: 'Camera Error', 
        description: 'Could not access the camera. Please ensure permissions are granted or use the file upload option.',
        variant: 'destructive'
      });
    }
  };

  const flipCamera = () => {
    startCamera(facingMode === 'environment' ? 'user' : 'environment');
  };

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current || capturingRef.current) return;
    const video = videoRef.current, canvas = canvasRef.current;
    if (!video.videoWidth || !video.videoHeight) {
      toast({ title: 'Camera starting', description: 'Wait for the camera image before taking a photo.' });
      return;
    }
    // Preserve native video resolution and the full frame, never the cropped preview.
    canvas.width = video.videoWidth; canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0);
    const probe = document.createElement('canvas');
    probe.width = Math.min(640, canvas.width);
    probe.height = Math.round(canvas.height * probe.width / canvas.width);
    const probeCtx = probe.getContext('2d', { willReadFrequently: true });
    if (!probeCtx) return;
    probeCtx.drawImage(canvas, 0, 0, probe.width, probe.height);
    const issues = assessCameraFrame(probeCtx.getImageData(0, 0, probe.width, probe.height).data, probe.width, probe.height).issues;
    if (Math.max(canvas.width, canvas.height) < 1600) issues.unshift('Low camera resolution. Move closer while keeping the entire sheet visible, or upload the original phone photo.');
    const width = canvas.width, height = canvas.height;
    capturingRef.current = true;
    const generation = captureGeneration.current;
    canvas.toBlob(blob => {
      capturingRef.current = false;
      if (!openRef.current || generation !== captureGeneration.current) return;
      if (!blob) { toast({ title: 'Capture failed', description: 'Please take the photo again.', variant: 'destructive' }); return; }
      setCapture({ blob, url: URL.createObjectURL(blob), issues, width, height });
      stopCamera();
    }, 'image/jpeg', 0.98);
  };
  const toggleOverride = (questionNumber: number, option: string) => {
    if (!scanResult) return;
    
    setScanResult((prev: any) => {
      const updatedResults = prev.results.map((r: any) => {
        if (r.questionNumber === questionNumber) {
          const isCorrect = option === r.correctAnswer;
          return {
            ...r,
            detectedAnswer: option,
            isCorrect,
            confidence: 'high', // Mark as high since teacher manually verified
            awardedMarks: isCorrect ? (r.questionMarks || 1) : 0, 
          };
        }
        return r;
      });

      // Recalculate total score
      const newScore = updatedResults.reduce((acc: number, r: any) => acc + (r.awardedMarks || 0), 0);

      return {
        ...prev,
        results: updatedResults,
        totalScore: newScore,
      };
    });
  };

  const handleSave = async () => {
    if (!selectedStudent || !scanResult) {
      toast({ 
        title: 'Validation Error', 
        description: 'Please select a student first.',
        variant: 'destructive'
      });
      return;
    }

    if (!eligibility.data?.allowed || eligibility.isFetching || eligibility.isError) return;
    setIsSaving(true);
    try {
      const { data } = await api.post(`/result/bulk-offline`, {
        examId: examId, // Use the prop examId to guarantee we save to the correct screen
        results: [
          {
            studentId: selectedStudent,
            marksObtained: scanResult.totalScore,
            detectedSetCode: scanResult.detectedSetCode || 'A',
            answers: scanResult.results
          }
        ]
      });

      // Check if the result was actually saved or skipped (duplicate)
      if (data.skipped && data.skipped.length > 0) {
        const reason = data.skipped[0]?.reason || 'Duplicate entry detected';
        toast({ 
          title: '⛔ Result Already Exists', 
          description: `This student already has a recorded result for this exam. ${reason}`,
          variant: 'destructive',
          duration: 6000,
        });
      } else if (data.processed?.length === 1) {
        toast({ title: '✅ Result Saved', description: 'OMR result saved successfully.' });
        onOpenChange(false);
      } else { toast({title:'Result not saved',variant:'destructive'}); }
    } catch (error: any) {
      toast({ 
        title: '⛔ Save Failed', 
        description: error.response?.data?.message || 'Failed to save result.',
        variant: 'destructive'
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent onInteractOutside={(e) => e.preventDefault()} className="max-w-[95vw] sm:max-w-[700px] max-h-[90vh] sm:max-h-[95vh] flex flex-col overflow-hidden border-border/50 bg-card shadow-2xl p-0 gap-0 rounded-2xl sm:rounded-[2rem]">
        <DialogHeader className="p-4 sm:p-8 pb-2 sm:pb-4 flex-shrink-0">
          <div className="flex items-center gap-3 text-brand-500 mb-2">
            <ScanLine className="h-5 w-5" />
            <span className="text-[10px] font-black uppercase tracking-[0.4em]">Optical Mark Recognition</span>
          </div>
          <DialogTitle className="text-xl sm:text-3xl font-black uppercase italic tracking-tighter">
            Online Scan <span className="text-brand-500">/ Camera</span>
          </DialogTitle>
          <DialogDescription className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60">
            {examTitle}
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-hidden p-4 sm:p-8 pt-2 sm:pt-4 flex flex-col">
          {capture ? (
            <div className="flex flex-col min-h-0 gap-3 overflow-y-auto">
              <h3 className="font-semibold">Check your OMR photo</h3>
              <p className="text-sm text-muted-foreground">Make sure all four black corner markers, the roll and every answer row are visible and sharp.</p>
              <img src={capture.url} alt="Captured OMR sheet for review" className="w-full max-h-[48vh] object-contain rounded-xl bg-black" />
              <p className="text-xs text-muted-foreground">{capture.width} × {capture.height} pixels · Check the bubbles before scanning</p>
              {capture.issues.length > 0 && <div role="alert" className="rounded-xl border border-amber-500 p-3 text-sm"><p className="font-semibold">Photo may need retaking</p>{capture.issues.map(issue => <p key={issue}>{issue}</p>)}</div>}
              <div className="flex gap-2"><Button variant="outline" onClick={() => { setCapture(null); void startCamera(); }}>Retake photo</Button><Button disabled={isScanning} onClick={() => { const blob = capture.blob; setCapture(null); void processImageFile(blob); }}>Scan this photo</Button></div>
            </div>
          ) : isCameraActive ? (
            <div className="relative rounded-3xl overflow-hidden bg-background aspect-[3/4] max-h-[60vh] w-full flex-shrink-0 flex flex-col items-center justify-center border-2 border-brand-500/50 mx-auto">
              <video 
                ref={(el) => {
                  videoRef.current = el;
                  if (el && streamRef.current && !el.srcObject) {
                    el.srcObject = streamRef.current;
                  }
                }}
                autoPlay 
                playsInline 
                className="absolute inset-0 w-full h-full object-contain"
              />
              <canvas ref={canvasRef} className="hidden" />
              
              {/* Alignment Guide Overlay */}
              <div className="absolute inset-0 pointer-events-none z-10 flex flex-col items-center justify-center">
                 <div className="w-[85%] h-[90%] border-2 border-brand-500/30 relative shadow-[0_0_0_9999px_rgba(0,0,0,0.6)]">
                    {/* Pulsing Corner Brackets */}
                    <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-brand-500 animate-pulse" />
                    <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-brand-500 animate-pulse" />
                    <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-brand-500 animate-pulse" />
                    <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-brand-500 animate-pulse" />
                 </div>
                 <div className="absolute top-8 text-center w-full flex justify-center flex-col items-center gap-2">
                    <p className="bg-background/60 px-4 py-2 rounded-full text-[10px] font-bold text-foreground uppercase tracking-widest backdrop-blur-md border border-border">
                      Align OMR sheet within the frame
                    </p>
                    <p className="bg-background/80 px-3 py-2 rounded-lg text-xs">Show all four corner markers. Tap the shutter when sharp.</p>
                 </div>
              </div>
              {/* Camera Controls */}
              <div className="absolute bottom-8 left-0 right-0 flex justify-center items-center gap-10 z-20">
                 <Button type="button" variant="outline" className="rounded-full bg-background/50 border-border text-foreground backdrop-blur-md" onClick={stopCamera}>
                   Cancel
                 </Button>
                 
                 <button 
                   type="button" 
                   aria-label="Take OMR photo" onClick={capturePhoto}
                   className="relative w-16 h-16 rounded-full bg-transparent border-4 border-border p-1 flex items-center justify-center focus:outline-none overflow-hidden group"
                 >
                   <div className="w-12 h-12 bg-white rounded-full shadow-lg group-hover:scale-95 transition-transform" />
                 </button>
                 
                 <Button type="button" variant="ghost" size="icon" className="w-[74px] h-[74px] rounded-full text-foreground hover:bg-muted" onClick={flipCamera}>
                   <RefreshCcw className="w-6 h-6" />
                 </Button>
              </div>
            </div>
          ) : !scanResult ? (
            <div className="flex flex-col sm:flex-row gap-4">
              <input 
                type="file" 
                accept="image/jpeg, image/png" 
                className="hidden" 
                ref={fileInputRef}
                onChange={handleFileUpload}
                disabled={isScanning}
              />

              {isScanning ? (
                <div className="w-full border-2 border-dashed border-brand-500/50 rounded-3xl p-12 flex flex-col items-center justify-center text-center bg-brand-500/[0.02]">
                  <Loader2 className="w-12 h-12 text-brand-500 animate-spin mb-4" />
                  <h3 className="text-sm font-black uppercase tracking-widest text-brand-500">Scanning Document...</h3>
                  <p className="text-[10px] text-muted-foreground mt-2 uppercase font-bold">{progressLabel || 'Analyzing image...'}</p>
                </div>
              ) : (
                <>
                  <div 
                    className="flex-1 border-2 border-dashed border-border hover:border-brand-500/50 hover:bg-brand-500/[0.02] transition-colors rounded-3xl p-10 flex flex-col items-center justify-center text-center cursor-pointer bg-muted/50"
                    onClick={() => startCamera()}
                  >
                    <Camera className="w-10 h-10 text-brand-500 mb-4" />
                    <h3 className="text-sm font-black uppercase tracking-widest">Take Photo</h3>
                    <p className="text-[10px] text-muted-foreground mt-2 uppercase font-bold">Use mobile camera</p>
                  </div>

                  <div 
                    className="flex-1 border-2 border-dashed border-border hover:border-blue-500/50 hover:bg-blue-500/[0.02] transition-colors rounded-3xl p-10 flex flex-col items-center justify-center text-center cursor-pointer bg-muted/50"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <FileImage className="w-10 h-10 text-blue-500 mb-4" />
                    <h3 className="text-sm font-black uppercase tracking-widest">Upload File</h3>
                    <p className="text-[10px] text-muted-foreground mt-2 uppercase font-bold">JPG or PNG format</p>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="flex flex-col h-full space-y-4 sm:space-y-6 overflow-hidden">
              {/* Review Header */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-2xl bg-brand-500/10 border border-brand-500/20">
                <div>
                  <h3 className="text-sm font-black uppercase tracking-widest text-brand-500">Scan Complete</h3>
                  <p className="text-xs text-muted-foreground font-medium mt-1">Detected Score: <span className="text-foreground font-bold">{scanResult.totalScore} / {scanResult.maxScore}</span></p>
                </div>
                
                <div className="w-full sm:w-[350px] flex gap-2">
                  <Input 
                    placeholder="Type Roll..." 
                    className="bg-background border-border w-28 h-10 text-xs"
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val.length >= 3) {
                        const found = students.find(s => s.omrRoll === val);
                        if (found) setSelectedStudent(found._id);
                      }
                    }}
                  />
                  <Select value={selectedStudent} onValueChange={setSelectedStudent}>
                    <SelectTrigger className="bg-background border-border h-10 flex-1">
                      <SelectValue placeholder="Select Student..." />
                    </SelectTrigger>
                    <SelectContent className="bg-background border-border max-h-60 overflow-y-auto custom-scrollbar">
                      {scanResult?.detectedRegNumber && !students.some((s: any) => s.omrRoll === scanResult.detectedRegNumber) && (
                        <div className="p-2 text-xs font-bold text-amber-500 bg-amber-500/10 mb-2 border-b border-amber-500/20 rounded-t-md">
                          Scanned Roll: {scanResult.detectedRegNumber} (Not Found)
                        </div>
                      )}
                      {students.map((s) => (
                        <SelectItem key={s._id} value={s._id}>
                          <div className="flex items-center gap-2">
                            <User className="h-3 w-3 text-brand-500" />
                            <span className="text-xs font-bold">{s.user?.fullName || 'Unknown'} ({s.regNo || s.studentId})</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Legend */}
              <div className="flex items-center gap-6 px-4 py-2 bg-background/20 rounded-lg text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-3 w-3 text-brand-500/50" />
                  <span>Confident Mark</span>
                </div>
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-3 w-3 text-amber-500" />
                  <span>Blank or Ambiguous Mark (Review Needed)</span>
                </div>
              </div>

              {selectedStudent && (eligibility.isFetching || eligibility.isError || eligibility.data?.allowed===false) && <div role="alert" className="rounded-xl border p-3 text-sm"><p className={eligibility.data?.allowed===false?'text-destructive':''}>{eligibility.isFetching?'Checking exam-time eligibility…':eligibility.isError?'Could not verify eligibility.':eligibility.data?.reason}</p>{!eligibility.isFetching&&(eligibility.isError||eligibility.data?.allowed===false)&&<Button variant="outline" size="sm" className="mt-2" onClick={()=>void eligibility.refetch()}>Recheck eligibility</Button>}</div>}
              {scanResult.requiresReview && <p role="alert" className="rounded-xl border border-amber-500 p-3 text-sm">
                This scan needs review. Check the student roll and flagged answers against the original sheet before saving.
              </p>}
              {/* Review Matrix */}
              <div className="flex-1 min-h-0 overflow-y-auto pr-2 custom-scrollbar">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-4">
                  {scanResult.results.map((r: any) => (
                    <div key={r.questionNumber} className={`p-3 rounded-xl border flex items-center justify-between ${
                      r.confidence === 'low' ? 'border-amber-500/50 bg-amber-500/5' : 
                      r.confidence === 'medium' ? 'border-yellow-500/30 bg-yellow-500/5' :
                      'border-border/50 bg-muted/50'
                    }`}>
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-black w-6 text-muted-foreground">{r.questionNumber}.</span>
                        <div className="flex gap-1.5">
                          {['A', 'B', 'C', 'D'].map((opt) => (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => toggleOverride(r.questionNumber, opt)}
                              className={`w-6 h-6 rounded-full text-[10px] font-bold transition-all ${
                                r.detectedAnswer === opt 
                                  ? 'bg-brand-500 text-black border-brand-500' 
                                  : 'border border-border text-muted-foreground hover:border-brand-500/50'
                              }`}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-1.5">
                        {r.confidenceScore !== undefined && (
                          <span className={`text-[9px] font-bold ${
                            r.confidence === 'high' ? 'text-brand-500/60' :
                            r.confidence === 'medium' ? 'text-yellow-500' : 'text-amber-500'
                          }`}>{r.confidenceScore}%</span>
                        )}
                        {r.confidence === 'low' ? (
                          <AlertTriangle className="h-4 w-4 text-amber-500" />
                        ) : r.confidence === 'medium' ? (
                          <AlertTriangle className="h-4 w-4 text-yellow-500/70" />
                        ) : (
                          <CheckCircle2 className="h-4 w-4 text-brand-500/50" />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex-shrink-0 flex flex-col sm:flex-row justify-end gap-2 sm:gap-3 pt-4 border-t border-border/50 bg-card pb-2 sm:pb-0">
                <Button 
                  variant="ghost" 
                  onClick={() => setScanResult(null)}
                  className="text-xs font-black uppercase tracking-widest text-muted-foreground w-full sm:w-auto"
                >
                  Scan Another
                </Button>
                {eligibility.data?.allowed===true && !eligibility.isError && <Button 
                  onClick={handleSave}
                  disabled={isSaving || !selectedStudent || eligibility.isFetching}
                  className="bg-brand-500 hover:bg-brand-600 text-black text-xs font-black uppercase tracking-widest w-full sm:w-auto"
                >
                  {isSaving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                  Confirm & Save
                </Button>}
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}





