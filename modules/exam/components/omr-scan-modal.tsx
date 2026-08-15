'use client';

import { useState, useRef, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Camera, FileImage, Loader2, ScanLine, User, CheckCircle2, AlertCircle, UploadCloud, AlertTriangle, RefreshCcw } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import api from '@/lib/api-client';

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
  const [progressLabel, setProgressLabel] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  
  // Live Camera Viewfinder State
  const [isCameraActive, setIsCameraActive] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  
  // Smart Auto-Capture State
  const motionCanvasRef = useRef<HTMLCanvasElement>(null);
  const lastImageDataRef = useRef<ImageData | null>(null);
  const [autoCaptureProgress, setAutoCaptureProgress] = useState(0);
  const [isAutoCaptureEnabled, setIsAutoCaptureEnabled] = useState(true);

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

      setScanResult(result);
      
      // Auto-select student by OMR Roll or Registration Number
      if (result.detectedRegNumber && students.length > 0) {
        const matchedStudent = students.find((s: any) => 
          s.omrRoll === result.detectedRegNumber ||
          s.sscRegistration === result.detectedRegNumber || 
          s.hscRegistration === result.detectedRegNumber
        );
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
  const [isFlash, setIsFlash] = useState(false);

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
    if (!videoRef.current || !canvasRef.current) return;
    
    const video = videoRef.current;
    const canvas = canvasRef.current;
    
    // Prevent capturing if video hasn't loaded dimensions yet
    if (video.videoWidth === 0 || video.videoHeight === 0) {
      toast({ title: 'Camera starting...', description: 'Please wait a moment for the camera to initialize.', variant: 'default' });
      return;
    }

    // Flash effect
    setIsFlash(true);
    setTimeout(() => setIsFlash(false), 150);
    
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    // Draw the current video frame
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    
    // Pause the video visually to show what was captured
    video.pause();
    
    canvas.toBlob(async (blob) => {
      if (blob) {
        // We delay stopping the camera slightly so the user sees the frozen frame
        setTimeout(() => stopCamera(), 300);
        await processImageFile(blob);
      } else {
        toast({ title: 'Capture Failed', description: 'Could not process the camera frame.', variant: 'destructive' });
        video.play();
      }
    }, 'image/jpeg', 0.95);
  };

  // Motion Detection loop for Auto-Capture
  useEffect(() => {
    if (!isCameraActive || !isAutoCaptureEnabled || isScanning || isFlash) {
      setAutoCaptureProgress(0);
      lastImageDataRef.current = null;
      return;
    }

    let animationFrame: number;
    let steadyFrames = 0;
    const REQUIRED_STEADY_FRAMES = 12; // ~1.2 seconds at 10fps polling
    let lastTime = 0;

    const checkMotion = (timestamp: number) => {
      if (timestamp - lastTime < 100) { 
        animationFrame = requestAnimationFrame(checkMotion);
        return;
      }
      lastTime = timestamp;

      const video = videoRef.current;
      const canvas = motionCanvasRef.current;
      if (!video || !canvas || video.videoWidth === 0) {
        animationFrame = requestAnimationFrame(checkMotion);
        return;
      }

      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;

      // Draw a 64x64 frame for motion check
      ctx.drawImage(video, 0, 0, 64, 64);
      const currentData = ctx.getImageData(0, 0, 64, 64);

      if (lastImageDataRef.current) {
        let diff = 0;
        const prevData = lastImageDataRef.current.data;
        const currData = currentData.data;
        
        for (let i = 0; i < currData.length; i += 16) {
          diff += Math.abs(currData[i] - prevData[i]);
        }

        const motionThreshold = 9000;
        
        if (diff < motionThreshold) {
          steadyFrames++;
          const progress = Math.min((steadyFrames / REQUIRED_STEADY_FRAMES) * 100, 100);
          setAutoCaptureProgress(progress);
          
          if (steadyFrames >= REQUIRED_STEADY_FRAMES) {
            capturePhoto(); // Call capture
            return; // Exit loop
          }
        } else {
          steadyFrames = 0;
          setAutoCaptureProgress(0);
        }
      }

      lastImageDataRef.current = currentData;
      animationFrame = requestAnimationFrame(checkMotion);
    };

    animationFrame = requestAnimationFrame(checkMotion);

    return () => {
      cancelAnimationFrame(animationFrame);
      lastImageDataRef.current = null;
      setAutoCaptureProgress(0);
    };
  }, [isCameraActive, isAutoCaptureEnabled, isScanning, isFlash]);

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

    setIsSaving(true);
    try {
      const { data } = await api.post(`/result/bulk-offline`, {
        examId: examId, // Use the prop examId to guarantee we save to the correct screen
        results: [
          {
            studentId: selectedStudent,
            marksObtained: scanResult.totalScore,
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
      } else {
        toast({ title: '✅ Result Saved', description: 'OMR result saved successfully.' });
        onOpenChange(false);
      }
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
            OMR Auto <span className="text-brand-500">Scanner</span>
          </DialogTitle>
          <DialogDescription className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60">
            {examTitle}
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-hidden p-4 sm:p-8 pt-2 sm:pt-4 flex flex-col">
          {isCameraActive ? (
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
                className="absolute inset-0 w-full h-full object-cover"
              />
              <canvas ref={canvasRef} className="hidden" />
              <canvas ref={motionCanvasRef} width={64} height={64} className="hidden" />
              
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
                    <button 
                      type="button"
                      onClick={() => setIsAutoCaptureEnabled(!isAutoCaptureEnabled)}
                      className={`px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-widest backdrop-blur-md border transition-colors ${
                        isAutoCaptureEnabled 
                          ? autoCaptureProgress > 50 
                            ? 'bg-background/60 text-brand-400 border-brand-500/50' 
                            : 'bg-background/60 text-brand-500/50 border-border hover:border-brand-500/30'
                          : 'bg-background/40 text-muted-foreground/50 border-border/50 hover:border-border'
                      }`}
                    >
                      {isAutoCaptureEnabled 
                        ? autoCaptureProgress > 0 ? 'Hold Steady...' : 'Smart Scan Active (Tap to Disable)'
                        : 'Smart Scan Off (Tap to Enable)'
                      }
                    </button>
                 </div>
              </div>

              {/* Flash Effect */}
              {isFlash && (
                <div className="absolute inset-0 bg-white z-50 animate-in fade-in duration-75" />
              )}

              {/* Camera Controls */}
              <div className="absolute bottom-8 left-0 right-0 flex justify-center items-center gap-10 z-20">
                 <Button type="button" variant="outline" className="rounded-full bg-background/50 border-border text-foreground backdrop-blur-md" onClick={stopCamera}>
                   Cancel
                 </Button>
                 
                 <button 
                   type="button" 
                   onClick={capturePhoto}
                   className="relative w-16 h-16 rounded-full bg-transparent border-4 border-border p-1 flex items-center justify-center focus:outline-none overflow-hidden group"
                 >
                   {/* Progress Ring for Auto-Capture */}
                   {isAutoCaptureEnabled && autoCaptureProgress > 0 && (
                     <div 
                       className="absolute inset-0 border-4 border-brand-500 rounded-full transition-all duration-100" 
                       style={{ 
                         clipPath: `polygon(50% 50%, 50% 0, ${autoCaptureProgress < 25 ? '100% 0' : autoCaptureProgress < 50 ? '100% 100%' : autoCaptureProgress < 75 ? '0 100%' : '0 0'}, 0 0, 50% 0)`
                       }}
                     />
                   )}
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
                        const found = students.find(s => s.regNo === val || s.omrRoll === val || s.sscRegistration === val);
                        if (found) setSelectedStudent(found._id);
                      }
                    }}
                  />
                  <Select value={selectedStudent} onValueChange={setSelectedStudent}>
                    <SelectTrigger className="bg-background border-border h-10 flex-1">
                      <SelectValue placeholder="Select Student..." />
                    </SelectTrigger>
                    <SelectContent className="bg-background border-border max-h-60 overflow-y-auto custom-scrollbar">
                      {scanResult?.detectedRegNumber && !students.some((s: any) => s.omrRoll === scanResult.detectedRegNumber || s.sscRegistration === scanResult.detectedRegNumber || s.hscRegistration === scanResult.detectedRegNumber) && (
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
                <Button 
                  onClick={handleSave}
                  disabled={isSaving || !selectedStudent}
                  className="bg-brand-500 hover:bg-brand-600 text-black text-xs font-black uppercase tracking-widest w-full sm:w-auto"
                >
                  {isSaving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                  Confirm & Save
                </Button>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
