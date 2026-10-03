'use client';

import { useState, useEffect } from 'react';
import { Course, Module, Lesson, Content } from '@/types/course';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { 
  Plus, 
  Trash2, 
  ChevronDown, 
  ChevronUp, 
  Video, 
  Layers,
  Layout,
  Save,
  Loader2,
  GripVertical,
  UploadCloud,
  Eye
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useCourses, useCurriculum } from '@/hooks/api/use-courses';
import { useBatches } from '@/hooks/api/use-batches';
import { UploadService } from '@/services/upload-service';
import { useToast } from '@/hooks/use-toast';

interface CurriculumBuilderProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  course: Course | null;
}

const getVideoDuration = (file: File): Promise<number> => {
  return new Promise((resolve) => {
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.onloadedmetadata = () => {
      URL.revokeObjectURL(video.src);
      resolve(Math.round(video.duration));
    };
    video.onerror = () => {
      URL.revokeObjectURL(video.src);
      resolve(0);
    };
    video.src = URL.createObjectURL(file);
  });
};

export function CurriculumBuilder({ open, onOpenChange, course }: CurriculumBuilderProps) {
  const [localModules, setLocalModules] = useState<Module[]>([]);
  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>({});
  const [uploadingLessons, setUploadingLessons] = useState<Record<string, boolean>>({});
  const { updateCurriculum } = useCourses();
  const { toast } = useToast();
  
  // Lazy-load the normalized curriculum matrix
  const { data: remoteCurriculum, isLoading: isFetchingCurriculum } = useCurriculum(open ? course?._id : undefined);
  const { batches } = useBatches(open && course ? { courseId: course._id } : undefined);

  useEffect(() => {
    if (remoteCurriculum) {
      setLocalModules(JSON.parse(JSON.stringify(remoteCurriculum)));
      // Expand the first module by default if not already interacted with
      if (remoteCurriculum[0] && Object.keys(expandedModules).length === 0) {
        setExpandedModules({ [remoteCurriculum[0]._id || '0']: true });
      }
    }
  }, [remoteCurriculum, open]);

  const toggleModule = (id: string) => {
    setExpandedModules(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const addModule = () => {
    const newModule: any = { // Temp any for UI state
      title: 'New Educational Module',
      order: localModules.length,
      lessons: []
    };
    setLocalModules([...localModules, newModule]);
    setExpandedModules(prev => ({ ...prev, [localModules.length]: true }));
  };

  const removeModule = (index: number) => {
    setLocalModules(localModules.filter((_, i) => i !== index));
  };

  const updateModuleTitle = (index: number, title: string) => {
    const newModules = [...localModules];
    newModules[index].title = title;
    setLocalModules(newModules);
  };

  const addLesson = (moduleIndex: number) => {
    const newLesson: any = {
      title: 'New Lesson Protocol',
      description: '',
      order: localModules[moduleIndex].lessons.length,
      allowedBatches: [],
      isPreview: false,
      content: [
        { title: 'Primary Asset', type: 'video', url: '', duration: 0, order: 0 }
      ]
    };
    const newModules = [...localModules];
    newModules[moduleIndex].lessons.push(newLesson);
    setLocalModules(newModules);
  };

  const removeLesson = (moduleIndex: number, lessonIndex: number) => {
    const newModules = [...localModules];
    newModules[moduleIndex].lessons = newModules[moduleIndex].lessons.filter((_, i) => i !== lessonIndex);
    setLocalModules(newModules);
  };

  const updateLesson = (moduleIndex: number, lessonIndex: number, data: Partial<Lesson>) => {
    const newModules = [...localModules];
    const lesson = newModules[moduleIndex].lessons[lessonIndex];
    
    // Create updates back into the nested structure
    newModules[moduleIndex].lessons[lessonIndex] = {
      ...lesson,
      ...data
    } as Lesson;
    setLocalModules(newModules);
  };

  const updateLessonContent = (moduleIndex: number, lessonIndex: number, data: Partial<Content>) => {
    const newModules = [...localModules];
    const lesson = newModules[moduleIndex].lessons[lessonIndex];
    
    // Ensure content array exists
    if (!lesson.content) lesson.content = [];
    if (lesson.content.length === 0) {
      lesson.content.push({ title: 'Primary Asset', type: 'video', url: '', duration: 0, order: 0 });
    }

    // Update the primary video content
    lesson.content[0] = { ...lesson.content[0], ...data };
    setLocalModules(newModules);
  };

  const handleFileUpload = async (moduleIndex: number, lessonIndex: number, file: File) => {
    const uploadKey = `${moduleIndex}-${lessonIndex}`;
    setUploadingLessons(prev => ({ ...prev, [uploadKey]: true }));

    try {
      // Calculate duration dynamically on the client side since Bunny Stream
      // does not return duration synchronously upon upload.
      const localDuration = await getVideoDuration(file);
      
      const response = await UploadService.uploadFile(file);
      updateLessonContent(moduleIndex, lessonIndex, { 
        url: response.url,
        duration: response.duration || localDuration 
      });
      toast({
        title: "Asset Synchronized",
        description: "Multimedia file successfully integrated into the cloud matrix.",
      });
    } catch (error) {
       toast({
        title: "Synchronization Interrupted",
        description: "Failed to upload curriculum asset.",
        variant: "destructive"
      });
    } finally {
      setUploadingLessons(prev => ({ ...prev, [uploadKey]: false }));
    }
  };

  const handleSave = () => {
    if (!course) return;
    updateCurriculum.mutate({ 
      id: course._id, 
      modules: localModules
    }, {
      onSuccess: () => onOpenChange(false)
    });
  };

  const lessonCount = localModules.reduce((total, module) => total + (module.lessons?.length || 0), 0);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100%-1rem)] sm:w-full max-w-5xl h-[92dvh] sm:h-[90vh] bg-background border-border/50 rounded-[1.5rem] sm:rounded-[3rem] p-0 flex flex-col overflow-hidden shadow-2xl shadow-brand-500/10">
        <DialogHeader className="p-4 sm:p-5 lg:px-6 lg:py-5 border-b border-border/50 relative bg-background/40 backdrop-blur-3xl z-20">
          <div className="flex flex-col gap-4 sm:flex-row sm:justify-between sm:items-center">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-brand-500/80 animate-pulse">
                <Layers className="h-3 w-3" />
                <span className="text-[9px] font-black uppercase tracking-[0.5em] mb-0.5">Academic Matrix Synchronizer</span>
              </div>
              <DialogTitle className="text-3xl sm:text-4xl font-black uppercase italic tracking-tighter leading-none">
                Curriculum <span className="bg-gradient-to-r from-brand-400 to-brand-600 bg-clip-text text-transparent">Matrix</span>
              </DialogTitle>
              <DialogDescription className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/40 mt-1">
                Structural Hub: {course?.title}
              </DialogDescription>
            </div>
            <div className="flex items-center gap-3">
               {isFetchingCurriculum && <Loader2 className="h-4 w-4 animate-spin text-brand-500" />}
               <Button 
                  onClick={addModule}
                  className="w-full sm:w-auto h-11 px-5 sm:px-6 rounded-xl bg-brand-500/5 hover:bg-brand-500/10 border border-brand-500/20 text-[9px] sm:text-[10px] font-black uppercase tracking-widest transition-all gap-3 text-brand-500 shadow-lg shadow-brand-500/5"
                >
                  <Plus className="h-4 w-4" /> Integrate Module
                </Button>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-2 text-[9px] font-black uppercase tracking-widest text-muted-foreground">
            <span className="rounded-full border border-border bg-muted/40 px-3 py-1.5">{localModules.length} modules</span>
            <span className="rounded-full border border-border bg-muted/40 px-3 py-1.5">{lessonCount} lessons</span>
            <span className="rounded-full border border-brand-500/20 bg-brand-500/5 px-3 py-1.5 text-brand-500">Changes save only when you press Save</span>
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-10 space-y-4 sm:space-y-6 custom-scrollbar-emerald relative z-10">
          <AnimatePresence mode="popLayout">
            {isFetchingCurriculum ? (
               <div className="space-y-6">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="h-24 rounded-[2.5rem] bg-muted/50 border border-border/50 animate-pulse" />
                  ))}
               </div>
            ) : localModules.length === 0 ? (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="h-64 rounded-[2rem] border-2 border-dashed border-border/50 flex flex-col items-center justify-center space-y-4 bg-muted/30"
              >
                <Layout className="h-12 w-12 text-muted-foreground/20" />
                <p className="text-xs font-black uppercase tracking-widest text-muted-foreground/40 italic">Course Matrix is Current Empty</p>
                <Button 
                  onClick={addModule}
                  variant="ghost"
                  className="text-brand-500 text-[10px] font-black uppercase tracking-widest hover:bg-brand-500/10"
                >
                  Initialize First Module
                </Button>
              </motion.div>
            ) : (
              localModules.map((module, mIndex) => {
                const isExpanded = expandedModules[module._id || mIndex] ?? false;
                return (
                  <motion.div 
                    layout
                    key={module._id || `module-${mIndex}`}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className={cn(
                      "rounded-[1.5rem] sm:rounded-[2.5rem] border transition-all overflow-hidden",
                      isExpanded ? "bg-white/[0.04] border-brand-500/30 shadow-2xl shadow-brand-500/5" : "bg-muted/30 border-border"
                    )}
                  >
                    {/* Module Header */}
                    <div className="p-4 sm:p-6 flex items-center justify-between gap-3 sm:gap-4">
                      <div className="flex items-center gap-3 sm:gap-4 flex-1 min-w-0">
                        <div className="hidden sm:flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand-500/10 text-[9px] font-black text-brand-500">{mIndex + 1}</div>
                        <GripVertical className="hidden sm:block h-4 w-4 text-muted-foreground/30 cursor-grab active:cursor-grabbing" />
                        <Input 
                          value={module.title}
                          onChange={(e) => updateModuleTitle(mIndex, e.target.value)}
                          className="min-w-0 bg-transparent border-none text-sm sm:text-lg font-black uppercase italic p-0 h-auto focus-visible:ring-0 placeholder:text-muted-foreground/20 w-full"
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="hidden sm:inline text-[10px] font-bold text-muted-foreground uppercase mr-2">
                          {(module.lessons || []).length} LESSONS
                        </span>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => removeModule(mIndex)}
                          className="h-10 w-10 text-muted-foreground hover:text-red-500 hover:bg-red-500/10 rounded-xl"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => toggleModule(module._id || mIndex.toString())}
                          className="h-10 w-10 rounded-xl"
                        >
                          {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                        </Button>
                      </div>
                    </div>

                    {/* Lessons Section */}
                    {isExpanded && (
                      <motion.div 
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="px-4 sm:px-6 pb-4 sm:pb-6 space-y-3 sm:space-y-4"
                      >
                        <div className="space-y-3">
                          {(module.lessons || []).map((lesson: any, lIndex: number) => {
                            const primaryContent = (lesson.content || []).find((c: any) => c.type === 'video') || {};
                            const uploadKey = `${mIndex}-${lIndex}`;
                            const isUploading = uploadingLessons[uploadKey];

                            return (
                              <motion.div 
                                layout
                                key={lesson._id || `lesson-${mIndex}-${lIndex}`}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="p-4 sm:p-5 rounded-2xl bg-background border border-border flex flex-col gap-3 sm:gap-4 group hover:border-brand-500/20 transition-all shadow-lg hover:shadow-brand-500/5"
                              >
                                <div className="flex items-center justify-between gap-4">
                                  <div className="flex items-center gap-4 flex-1">
                                     <div className="h-8 w-8 rounded-lg bg-muted/50 flex items-center justify-center shrink-0">
                                        <span className="text-[10px] font-black">{lIndex + 1}</span>
                                     </div>
                                     <input 
                                        value={lesson.title}
                                        onChange={(e) => updateLesson(mIndex, lIndex, { title: e.target.value })}
                                        className="bg-transparent border-none text-xs font-bold uppercase tracking-widest p-0 h-auto focus-visible:outline-none w-full text-foreground"
                                     />
                                  </div>
                                    <Button 
                                      variant="ghost" 
                                      size="icon" 
                                      onClick={() => removeLesson(mIndex, lIndex)}
                                      className="h-8 w-8 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-all text-muted-foreground hover:text-red-500 hover:bg-red-500/10"
                                    >
                                      <Trash2 className="h-3 w-3" />
                                    </Button>
                                  </div>

                                  <div className="space-y-4">
                                     <Textarea 
                                        placeholder="What will students learn in this lesson? (optional)"
                                        value={lesson.description || ''}
                                        onChange={(e) => updateLesson(mIndex, lIndex, { description: e.target.value })}
                                        className="bg-muted border-border text-[9px] font-bold uppercase tracking-widest min-h-[80px] rounded-xl focus-visible:ring-brand-500/30 placeholder:text-white/10"
                                     />
                                  </div>
                                
                                <label className="flex cursor-pointer items-center justify-between rounded-xl border border-brand-500/20 bg-brand-500/5 px-4 py-3 text-xs font-bold text-foreground">
                                  <span className="flex items-center gap-2"><Eye className="h-4 w-4 text-brand-500" />Free Preview</span>
                                  <input
                                    type="checkbox"
                                    checked={Boolean(lesson.isPreview)}
                                    onChange={(event) => updateLesson(mIndex, lIndex, { isPreview: event.target.checked })}
                                    className="h-4 w-4 accent-emerald-500"
                                  />
                                </label>
                                <p className="-mt-2 text-[9px] font-medium text-muted-foreground">Anyone can play this lesson&apos;s video from the public course page.</p>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                  <div className="relative group/input">
                                    <Video className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-brand-500/50" />
                                    <input 
                                      placeholder="Paste video link or use Upload"
                                      value={primaryContent.url || ''}
                                      onChange={(e) => updateLessonContent(mIndex, lIndex, { url: e.target.value })}
                                      className="w-full bg-white/[0.08] border border-white/15 rounded-xl h-11 pl-10 pr-12 text-[10px] font-black tracking-widest outline-none focus:border-brand-500/50 transition-all text-foreground placeholder:text-white/20"
                                    />
                                    <div className="absolute right-2 top-1/2 -translate-y-1/2">
                                       <label className="cursor-pointer">
                                          <input 
                                             type="file" 
                                             className="hidden" 
                                             accept="video/*"
                                             onChange={(e) => {
                                                const file = e.target.files?.[0];
                                                if (file) handleFileUpload(mIndex, lIndex, file);
                                             }}
                                             disabled={isUploading}
                                          />
                                          {isUploading ? (
                                            <Loader2 className="h-4 w-4 animate-spin text-brand-500" />
                                          ) : (
                                            <UploadCloud className="h-4 w-5 text-muted-foreground hover:text-brand-500 transition-colors" />
                                          )}
                                       </label>
                                    </div>
                                  </div>
                                  <div className="relative">
                                    <input 
                                      type="number"
                                      placeholder="Duration (seconds)"
                                      value={primaryContent.duration || ''}
                                      onChange={(e) => updateLessonContent(mIndex, lIndex, { duration: Number(e.target.value) })}
                                      className="w-full bg-white/[0.08] border border-white/15 rounded-xl h-11 px-6 text-[10px] font-black tracking-widest focus:border-brand-500/50 transition-all outline-none text-foreground placeholder:text-white/20"
                                    />
                                  </div>
                                </div>

                                {batches && batches.length > 0 && (
                                  <div className="space-y-2 pt-2 border-t border-border/50">
                                    <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Hide From Specific Batches (Optional)</p>
                                    <div className="flex flex-wrap gap-2">
                                      {batches.map((batch: any) => {
                                        const isSelected = (lesson.allowedBatches || []).some((id: any) => String(id) === String(batch._id));
                                        return (
                                          <button
                                            key={batch._id}
                                            onClick={() => {
                                              const current = lesson.allowedBatches || [];
                                              const next = isSelected 
                                                ? current.filter((id: any) => String(id) !== String(batch._id))
                                                : [...current, batch._id];
                                              updateLesson(mIndex, lIndex, { allowedBatches: next });
                                            }}
                                            className={cn(
                                              "px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all border",
                                              isSelected 
                                                ? "bg-brand-500/20 border-brand-500 text-brand-500 shadow-sm shadow-brand-500/20" 
                                                : "bg-muted/30 border-transparent text-muted-foreground hover:bg-muted/50"
                                            )}
                                          >
                                            {batch.name}
                                          </button>
                                        );
                                      })}
                                    </div>
                                    <p className="text-[8px] uppercase tracking-widest text-muted-foreground/60 italic">If none selected, available to all batches in course.</p>
                                  </div>
                                )}
                              </motion.div>
                            );
                          })}
                        </div>

                        <Button 
                          onClick={() => addLesson(mIndex)}
                          variant="ghost"
                          className="w-full h-12 rounded-2xl border-2 border-dashed border-border hover:border-brand-500/30 hover:bg-brand-500/5 text-[9px] font-black uppercase tracking-[0.18em] sm:tracking-[0.3em] gap-3"
                        >
                          <Plus className="h-3 w-3 text-brand-500" /> Integrate Lesson Protocol
                        </Button>
                      </motion.div>
                    )}
                  </motion.div>
                );
              })
            )}
          </AnimatePresence>
        </div>

        <DialogFooter className="p-3 sm:p-4 lg:px-6 lg:py-4 border-t border-border bg-background/50 backdrop-blur-xl relative z-20 flex-col-reverse sm:flex-row gap-2 sm:gap-0">
          <Button 
            onClick={() => onOpenChange(false)}
            variant="ghost"
            className="w-full sm:w-auto h-11 sm:h-12 px-6 sm:px-8 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-muted/50"
          >
            Abort Synch
          </Button>
          <Button 
            onClick={handleSave}
            disabled={updateCurriculum.isPending || isFetchingCurriculum}
            className="w-full sm:w-auto h-11 sm:h-12 px-6 sm:px-10 rounded-2xl bg-brand-500 hover:bg-brand-600 text-black text-[9px] sm:text-[10px] font-black uppercase tracking-[0.18em] sm:tracking-[0.3em] shadow-2xl shadow-brand-500/20 gap-3 sm:gap-4"
          >
            {updateCurriculum.isPending ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <>
                <Save className="h-4 w-4" /> Execute Matrix Sync
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

