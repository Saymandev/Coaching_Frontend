'use client';

import { useState, useEffect } from 'react';
import Hls from 'hls.js';
import {
  PlayCircle,
  ChevronRight,
  ChevronLeft,
  Layers,
  Lock,
  Monitor,
  Minimize2,
  VolumeX,
  Volume2,
  Play,
  Pause,
  RotateCcw,
  Maximize,
  Menu,
  CheckCircle2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useCurriculum } from '@/hooks/api/use-courses';
import { Button } from '@/components/ui/button';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { Module, Lesson, Content } from '@/types/course';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { AssignmentSubmissionModal } from '../../assignment/components/assignment-submission-modal';
import { MessageSquare, FileText, ClipboardList, Share2, HelpCircle, Send, Paperclip, ImageIcon, FileIcon, ArrowUpCircle, Zap, Target, ShieldCheck, Loader2, X, Flame } from 'lucide-react';
import { useLearnerNexus } from '@/hooks/api/use-learner-nexus';
import { useDoubts } from '@/hooks/api/use-doubts';
import { useSocket } from '@/providers/socket-provider';
import { useQueryClient } from '@tanstack/react-query';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription
} from "@/components/ui/dialog";
import { useRef } from 'react';
import { useAuthStore } from '@/store/use-auth-store';
import { UploadService } from '@/services/upload-service';
import { playbackPosition } from '@/lib/learning-progress';

interface CoursePlayerProps {
  courseId: string;
  courseTitle: string;
  backUrl?: string;
}

export function CoursePlayer({ courseId, courseTitle, backUrl = '/courses' }: CoursePlayerProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { data: curriculum, isLoading } = useCurriculum(courseId);
  const [activeLesson, setActiveLessonState] = useState<Lesson | null>(null);
  const primaryVideo = activeLesson?.content?.find((c: any) => c.type === 'video');
  const streamContentId = primaryVideo?.streamId || primaryVideo?._id;

  const handleBack = () => {
    router.push(backUrl);
  };

  const setActiveLesson = (lesson: Lesson | null) => {
    savePlaybackRef.current();
    setActiveLessonState(lesson);
    if (lesson) {
      const params = new URLSearchParams(searchParams.toString());
      params.set('v', stringifyId(lesson._id));
      router.replace(`${pathname}?${params.toString()}`);
    }
  };

  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>({});
  const [isTheatreMode, setIsTheatreMode] = useState(false);
  const { user } = useAuthStore();
  const [isSecurityBreached, setIsSecurityBreached] = useState(false);
  const [securityReason, setSecurityReason] = useState('');
  const [userIp, setUserIp] = useState('FETCHING...');
  const [isMobile, setIsMobile] = useState(false);

  // Custom Player State
  const videoRef = useRef<HTMLVideoElement>(null);
  const hasResumed = useRef(false);
  const pendingResume = useRef<{ lessonId: string; time: number } | null>(null);
  const loadedLessonId = useRef('');
  const savePlaybackRef = useRef<(keepalive?: boolean) => void>(() => {});
  const stringifyId = (id: any) => {
    if (!id) return '';
    if (typeof id === 'string') return id;
    return id._id?.toString() || id.toString() || '';
  };
  const {
    doubts = [],
    assignments = [],
    resources = [],
    enrollment,
    finalizeLesson,
    updateActivity,
    createDoubt,
    isCreatingDoubt,
    submitAssignment,
    isSubmittingAssignment,
    isFinalizing,
    isLoading: isNexusLoading
  } = useLearnerNexus(courseId, activeLesson?._id);

  const [doubtTitle, setDoubtTitle] = useState('');
  const [doubtText, setDoubtText] = useState('');
  const [attachedFile, setAttachedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [selectedAssignment, setSelectedAssignment] = useState<any>(null);
  const [isSubmissionModalOpen, setIsSubmissionModalOpen] = useState(false);

  const [activeThread, setActiveThread] = useState<any>(null);
  const [replyText, setReplyText] = useState('');
  const [replyFile, setReplyFile] = useState<File | null>(null);
  const [isReplying, setIsReplying] = useState(false);
  const replyFileInputRef = useRef<HTMLInputElement>(null);

  const { upvoteDoubt, upvoteReply, resolveDoubt, replyDoubt } = useDoubts();
  const { socket } = useSocket();
  const queryClient = useQueryClient();

  const currentThread = doubts.find((d: any) => d._id === activeThread?._id) || activeThread;

  useEffect(() => {
    if (!socket || !currentThread?._id) return;

    const eventName = `doubt_sync_${currentThread._id}`;
    const handleSync = () => {
        queryClient.invalidateQueries({ queryKey: ['course-doubts', courseId] });
        queryClient.invalidateQueries({ queryKey: ['doubts'] });
    };

    socket.on(eventName, handleSync);
    return () => {
        socket.off(eventName, handleSync);
    };
  }, [socket, currentThread?._id, courseId, queryClient]);
  const handleDoubtSubmit = async () => {
    if (!doubtText.trim() || !activeLesson) return;

    let attachmentUrl = '';
    if (attachedFile) {
        try {
            setIsUploading(true);
            const res = await UploadService.uploadFile(attachedFile);
            attachmentUrl = res.url;
        } catch (error) {
            console.error('Upload failed', error);
            return;
        } finally {
            setIsUploading(false);
        }
    }

    createDoubt.mutate({
        title: doubtTitle || `Inquiry: ${activeLesson.title}`,
        description: doubtText,
        course: courseId,
        lesson: activeLesson._id,
        batch: enrollment?.batch?._id,
        attachmentUrl
    }, {
        onSuccess: () => {
            setDoubtText('');
            setDoubtTitle('');
            setAttachedFile(null);
        }
    });
  };

  const handleReplySubmit = async () => {
    if (!replyText.trim() || !activeThread) return;

    let attachmentUrl = '';
    if (replyFile) {
        try {
            setIsReplying(true);
            const res = await UploadService.uploadFile(replyFile);
            attachmentUrl = res.url;
        } catch (error) {
            console.error('Upload failed', error);
            return;
        } finally {
            setIsReplying(false);
        }
    }

    replyDoubt.mutate({
        id: activeThread._id,
        content: replyText,
        attachmentUrl
    }, {
        onSuccess: () => {
            setReplyText('');
            setReplyFile(null);
            // Refresh active thread from the updated doubts list
        }
    });
  };


  const isAdmin = user?.role === 'admin';
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [buffered, setBuffered] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [showControls, setShowControls] = useState(true);
  const [watermarkPos, setWatermarkPos] = useState({ top: '20%', left: '20%' });

  // Fetch IP for Watermark
  useEffect(() => {
    fetch('https://api.ipify.org?format=json')
      .then(res => res.json())
      .then(data => setUserIp(data.ip))
      .catch(() => setUserIp('PROTECTED'));
  }, []);

  // Iron-Matrix: DevTools Sentinel
  useEffect(() => {
    const threshold = 160;
    const checkDevTools = () => {
      const widthThreshold = window.outerWidth - window.innerWidth > threshold;
      const heightThreshold = window.outerHeight - window.innerHeight > threshold;
      if (widthThreshold || heightThreshold) {
        setIsSecurityBreached(true);
        setSecurityReason('INSPECTION_PROTOCOL_DETECTED');
        if (isPlaying) videoRef.current?.pause();
      }
    };

    // Debugger trap
    const devtoolsDetector = () => {
      const start = new Date().getTime();
      // eslint-disable-next-line no-debugger
      debugger;
      const end = new Date().getTime();
      if (end - start > 100) {
        setIsSecurityBreached(true);
        setSecurityReason('DEBUGGER_ACTIVE');
        if (isPlaying) videoRef.current?.pause();
      }
    };

    const interval = setInterval(() => {
        checkDevTools();
        devtoolsDetector();
    }, 2000);

    return () => clearInterval(interval);
  }, [isPlaying]);

  // Iron-Matrix: Focus-Lock Protocol
  useEffect(() => {
    const handleBlur = () => {
      if (isPlaying && videoRef.current) {
        videoRef.current.pause();
        setShowControls(true);
      }
    };
    window.addEventListener('blur', handleBlur);
    return () => window.removeEventListener('blur', handleBlur);
  }, [isPlaying]);

  // Iron-Matrix: Keyboard Lockdown
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Block F12, Ctrl+Shift+I, Ctrl+U, Ctrl+S
      if (
        e.key === 'F12' ||
        (e.ctrlKey && e.shiftKey && e.key === 'I') ||
        (e.ctrlKey && e.key === 'u') ||
        (e.ctrlKey && e.key === 's') ||
        e.key === 'PrintScreen'
      ) {
        e.preventDefault();
        setIsSecurityBreached(true);
        setSecurityReason('UNAUTHORIZED_INPUT_PROTOCOL');
        return false;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Dynamic Watermark Logic (Accelerated)
  useEffect(() => {
    const interval = setInterval(() => {
      setWatermarkPos({
        top: `${Math.random() * 85 + 5}%`,
        left: `${Math.random() * 85 + 5}%`
      });
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
        setIsPlaying(false);
      } else {
        videoRef.current.play()
          .then(() => setIsPlaying(true))
          .catch(() => setIsPlaying(false));
      }
    }
  };

  const [streamUrl, setStreamUrl] = useState<string | null>(null);

  // Secure Stream: Build authenticated proxy URL
  useEffect(() => {
    if (streamContentId) {
      const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
      if (token) {
        const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';
        setStreamUrl(`${baseUrl}/content/stream/${streamContentId}?token=${token}`);
      } else {
        setStreamUrl(null);
      }
    } else {
      setStreamUrl(null);
    }
  }, [streamContentId]);

  // Auto-play when lesson changes — wait for source to be loadable
  useEffect(() => {
    const video = videoRef.current;
    if (!activeLesson || !video || !streamUrl) return;

    let hls: Hls | null = null;
    let canPlayHandler: (() => void) | null = null;

    if (primaryVideo?.isHls && Hls.isSupported()) {
      hls = new Hls({
        maxBufferLength: 30,
        maxMaxBufferLength: 60,
      });
      hls.loadSource(streamUrl);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        video.play()
          .then(() => setIsPlaying(true))
          .catch(() => setIsPlaying(false));
      });
    } else if (primaryVideo?.isHls && video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = streamUrl;
      video.addEventListener('loadedmetadata', () => {
        video.play()
          .then(() => setIsPlaying(true))
          .catch(() => setIsPlaying(false));
      }, { once: true });
    } else {
      // Legacy Cloudinary fallback (mp4)
      video.load();

      canPlayHandler = () => {
        video.play()
          .then(() => setIsPlaying(true))
          .catch(() => setIsPlaying(false));
      };

      video.addEventListener('canplay', canPlayHandler, { once: true });
    }

    return () => {
      if (hls) {
        hls.destroy();
      }
      if (canPlayHandler) {
        video.removeEventListener('canplay', canPlayHandler);
      }
    };
  }, [activeLesson, streamUrl, primaryVideo?.isHls]);

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
      // Track buffered chunks
      if (videoRef.current.buffered.length > 0) {
        const lastBuffer = videoRef.current.buffered.end(videoRef.current.buffered.length - 1);
        setBuffered(lastBuffer);
      }
    }
  };

  const handleLoadedMetadata = () => {
    const video = videoRef.current;
    if (!video) return;
    setDuration(video.duration);
    const lessonId = stringifyId(activeLesson?._id);
    loadedLessonId.current = lessonId;
    const pending = pendingResume.current;
    const saved = pending && pending.lessonId === lessonId ? pending.time : playbackPosition(enrollment, lessonId);
    if (typeof saved === 'number' && Number.isFinite(saved) && saved >= 0) {
      const position = Number.isFinite(video.duration) ? Math.min(saved, video.duration) : saved;
      video.currentTime = position;
      setCurrentTime(position);
      pendingResume.current = null;
    }
  };

  const handleScrub = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = Number(e.target.value);
    setCurrentTime(time);
    if (videoRef.current) videoRef.current.currentTime = time;
  };

  const skip = (amount: number) => {
    if (videoRef.current) videoRef.current.currentTime += amount;
  };

  savePlaybackRef.current = (keepalive = false) => {
    if (activeLesson && enrollment && videoRef.current?.readyState && loadedLessonId.current === stringifyId(activeLesson._id)) {
      updateActivity.mutate({ lId: stringifyId(activeLesson._id), time: Math.floor(videoRef.current.currentTime), keepalive });
    }
  };
  useEffect(() => {
    const saveWhenHidden = () => { if (document.visibilityState === 'hidden') savePlaybackRef.current(); };
    const save = () => savePlaybackRef.current(true);
    document.addEventListener('visibilitychange', saveWhenHidden);
    window.addEventListener('pagehide', save);
    return () => {
      save();
      document.removeEventListener('visibilitychange', saveWhenHidden);
      window.removeEventListener('pagehide', save);
    };
  }, []);

  // Heartbeat: Synchronize Playback Offset with Institutional Matrix
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying && activeLesson && enrollment) {
      interval = setInterval(() => {
        savePlaybackRef.current();
      }, 20000); // 20-second heartbeat
    }
    return () => clearInterval(interval);
  }, [isPlaying, activeLesson, enrollment]);

  const handleNextLesson = () => {
    if (!curriculum || !activeLesson) return;

    // Auto-Finalize current protocol if not already completed
    const lessonId = stringifyId(activeLesson._id);
    const isCompleted = enrollment?.completedLessons?.some((id: any) => stringifyId(id) === lessonId);
    if (!isCompleted && !isAdmin) {
      finalizeLesson.mutate(activeLesson._id);
    }

    let found = false;
    let nextLessonCandidate: Lesson | null = null;
    let nextModuleIdCandidate: string | null = null;

    for (const module of curriculum) {
      for (let i = 0; i < module.lessons.length; i++) {
        if (module.lessons[i]._id === activeLesson._id) {
          if (i < module.lessons.length - 1) {
            nextLessonCandidate = module.lessons[i + 1];
          } else {
             // Move to next module's first lesson
            const nextModuleIndex = curriculum.indexOf(module) + 1;
            if (nextModuleIndex < curriculum.length) {
              nextLessonCandidate = curriculum[nextModuleIndex].lessons[0];
              nextModuleIdCandidate = curriculum[nextModuleIndex]._id;
            }
          }
          found = true;
          break;
        }
      }
      if (found) break;
    }

    if (nextLessonCandidate) {
      // Check if next lesson is locked
      if (isAdmin || isCompleted || enrollment?.completedLessons?.some((id: any) => stringifyId(id) === stringifyId(nextLessonCandidate?._id))) {
        setActiveLesson(nextLessonCandidate);
        if (nextModuleIdCandidate) {
          setExpandedModules(prev => ({ ...prev, [nextModuleIdCandidate!]: true }));
        }
      } else {
        // Next lesson is locked because current one was just finalized (or not)
        // Wait for mutation to succeed or just stay on current?
        // Usually, after finalize succeeds, the next one unlocks.
      }
    }
  };

  const handlePrevLesson = () => {
    if (!curriculum || !activeLesson) return;
    let found = false;
    for (const module of curriculum) {
      for (let i = 0; i < module.lessons.length; i++) {
        if (module.lessons[i]._id === activeLesson._id) {
          if (i > 0) {
            setActiveLesson(module.lessons[i - 1]);
            return;
          }
          found = true;
          break;
        }
      }
      if (found) {
        // Move to prev module's last lesson
        const prevModuleIndex = curriculum.indexOf(module) - 1;
        if (prevModuleIndex >= 0) {
          const prevModule = curriculum[prevModuleIndex];
          setActiveLesson(prevModule.lessons[prevModule.lessons.length - 1]);
          setExpandedModules(prev => ({ ...prev, [prevModule._id]: true }));
        }
        return;
      }
    }
  };

  const toggleFullscreen = () => {
    if (videoRef.current) {
      if (document.fullscreenElement) document.exitFullscreen();
      else videoRef.current.parentElement?.requestFullscreen();
    }
  };

  // Sync state to video element
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.volume = volume;
      videoRef.current.muted = isMuted;
      videoRef.current.playbackRate = playbackSpeed;
    }
  }, [volume, isMuted, playbackSpeed]);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    if (isMobile) setIsSidebarOpen(false);
  }, [isMobile]);

  // Auto-Resume: Synchronize with Institutional Persistent State
  useEffect(() => {
    if (hasResumed.current) return;

    if (Array.isArray(curriculum) && curriculum.length > 0 && enrollment) {
      const urlLessonId = searchParams.get('v');
      const lastLessonId = urlLessonId || stringifyId(enrollment?.lastWatchedLesson);
      const lastLessonTime = playbackPosition(enrollment, lastLessonId);

      if (lastLessonId) {
        // Search for the persistent lesson in the matrix
        for (const module of curriculum) {
          const found = module.lessons?.find((l: any) => stringifyId(l._id) === lastLessonId);
          if (found) {
            hasResumed.current = true;
            pendingResume.current = { lessonId: lastLessonId, time: lastLessonTime };
            setActiveLessonState(found); // Internal state only on resume
            setExpandedModules(prev => ({ ...prev, [stringifyId(module._id)]: true }));

            return;
          }
        }
      }
    }
  }, [curriculum, enrollment]); // Triggers on initial load

  // URL Synchronization: Watch for URL changes (Back/Forward navigation)
  useEffect(() => {
    if (!curriculum) return;
    const urlLessonId = searchParams.get('v');
    if (urlLessonId && stringifyId(activeLesson?._id) !== urlLessonId) {
      for (const module of curriculum) {
        const found = module.lessons?.find((l: any) => stringifyId(l._id) === urlLessonId);
        if (found) {
          savePlaybackRef.current();
          setActiveLessonState(found);
          setExpandedModules(prev => ({ ...prev, [stringifyId(module._id)]: true }));
          break;
        }
      }
    }
  }, [searchParams, curriculum]);

  // Initial Protocol Selection (Fallback) - Only if not resumed or loading
  useEffect(() => {
    if (isLoading || activeLesson || hasResumed.current) return;

    if (Array.isArray(curriculum) && curriculum.length > 0) {
      const firstModule = curriculum[0];
      if (firstModule.lessons?.length > 0) {
        // Final guard: check if we should still consider it "not resumed"
        // This is a safety net for when enrollment data hasn't arrived but isLoading is false
        if (!enrollment && !isNexusLoading) {
            setActiveLesson(firstModule.lessons[0]);
            setExpandedModules(prev => ({ ...prev, [stringifyId(firstModule._id)]: true }));
        }
      }
    }
  }, [curriculum, activeLesson, isLoading, enrollment, isNexusLoading]);

  const toggleModule = (id: string) => {
    const sId = stringifyId(id);
    setExpandedModules(prev => ({ ...prev, [sId]: !prev[sId] }));
  };

  const flattenedLessons = curriculum?.reduce((acc: any[], mod: any) => [...acc, ...mod.lessons], []) || [];

  const isLessonLocked = (lessonId: string) => {
    if (isAdmin) return false;
    const lessonIndex = flattenedLessons.findIndex((l: any) => stringifyId(l._id) === lessonId);
    if (lessonIndex <= 0) return false; // First lesson is never locked

    const prevLesson = flattenedLessons[lessonIndex - 1];
    const isPrevCompleted = enrollment?.completedLessons?.some((id: any) => stringifyId(id) === stringifyId(prevLesson._id));

    return !isPrevCompleted;
  };

  if (isLoading) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-background gap-4">
        <Loader2 className="h-12 w-12 text-brand-700 dark:text-brand-500 animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-[0.5em] text-brand-700 dark:text-brand-500/50">Loading course content...</p>
      </div>
    );
  }



  return (
    <div className="h-screen w-full overflow-hidden flex flex-col lg:flex-row bg-background relative">
       {/* Mobile Overlay */}
       <AnimatePresence>
         {isMobile && isSidebarOpen && (
           <motion.div
             initial={{ opacity: 0 }}
             animate={{ opacity: 1 }}
             exit={{ opacity: 0 }}
             onClick={() => setIsSidebarOpen(false)}
             className="absolute inset-0 bg-background/60 backdrop-blur-sm z-[60]"
           />
         )}
       </AnimatePresence>

      {/* Dynamic Navigation Sidebar */}
      <motion.aside
        initial={false}
        animate={{
          width: isMobile ? (isSidebarOpen ? '100%' : 0) : ((isSidebarOpen && !isTheatreMode) ? 350 : 0),
          opacity: (isSidebarOpen || !isMobile) ? 1 : 0,
          x: isMobile ? (isSidebarOpen ? 0 : -100) : 0
        }}
        className={cn(
          "border-r border-border dark:border-border/50 bg-background flex flex-col overflow-hidden transition-all duration-500",
          isMobile ? "fixed inset-0 z-[70]" : "h-full relative z-50"
        )}
      >
        <div className="p-4 md:p-6 border-b border-border dark:border-border/50 flex items-center justify-between bg-background/40 backdrop-blur-xl">
          <div className="flex flex-col gap-1">
             <div className="flex items-center gap-2 text-brand-700 dark:text-brand-500">
                <Layers className="h-3 w-3" />
                <span className="text-[8px] md:text-[9px] font-black uppercase tracking-[0.3em]">Course Index</span>
             </div>
             <h2 className="text-[10px] md:text-xs font-black uppercase truncate max-w-[200px] text-foreground/90 italic tracking-tighter">
                {courseTitle}
             </h2>
          </div>
          <Button variant="ghost" size="icon" onClick={() => setIsSidebarOpen(false)} className="h-8 w-8 rounded-full hover:bg-muted/50">
             <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto p-3 md:p-4 custom-scrollbar-emerald">
          <div className="space-y-2">
            {curriculum?.map((module: any, mIndex: number) => {
              const moduleId = stringifyId(module._id);
              const isExpanded = expandedModules[moduleId];
              return (
                <div key={moduleId} className="space-y-1">
                  <button
                    onClick={() => toggleModule(module._id)}
                    className={cn(
                      "w-full p-3 md:p-4 rounded-xl md:rounded-2xl flex items-center justify-between text-left transition-all",
                      isExpanded ? "bg-brand-500/5 border border-brand-500/10" : "hover:bg-muted/50"
                    )}
                  >
                    <div className="flex items-center gap-2 md:gap-3">
                      <div className="h-5 w-5 md:h-6 md:w-6 rounded-lg bg-muted/50 flex items-center justify-center text-[8px] md:text-[10px] font-black text-muted-foreground">
                        {mIndex + 1}
                      </div>
                      <span className="text-[10px] md:text-[11px] font-black uppercase tracking-wider text-foreground/80">{module.title}</span>
                    </div>
                    {isExpanded ? <ChevronLeft className="h-4 w-4 -rotate-90 text-brand-700 dark:text-brand-500" /> : <ChevronRight className="h-4 w-4 text-muted-foreground dark:text-muted-foreground/40" />}
                  </button>

                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden pl-3 md:pl-4 pr-1 space-y-1"
                      >
                          {module.lessons?.map((lesson: any) => {
                              const lessonId = stringifyId(lesson._id);
                             const isActive = stringifyId(activeLesson?._id) === lessonId;
                             const isLocked = isLessonLocked(lessonId);

                             return (
                               <button
                                 key={lessonId}
                                 disabled={isLocked}
                                 onClick={() => {
                                   if (!isLocked) {
                                     setActiveLesson(lesson);
                                     if (isMobile) setIsSidebarOpen(false);
                                   }
                                 }}
                                 className={cn(
                                   "w-full p-3 md:p-4 rounded-lg md:rounded-xl flex items-center justify-between text-left group transition-all relative",
                                   isActive ? "bg-muted border border-border" : "hover:bg-muted/30",
                                   isLocked && "opacity-40 cursor-not-allowed grayscale"
                                 )}
                               >
                                 <div className="flex items-center gap-2 md:gap-3">
                                   <div className={cn(
                                     "h-1.5 w-1.5 md:h-2 md:w-2 rounded-full border transition-all",
                                     isActive ? "bg-brand-500 border-brand-400 shadow-[0_0_10px_#10b981]" : "border-border",
                                     isLocked && "bg-muted/50 border-border dark:border-border/50"
                                   )} />
                                   <span className={cn(
                                     "text-[9px] md:text-[10px] font-bold uppercase tracking-[0.15em] transition-all",
                                     isActive ? "text-foreground" : "text-muted-foreground group-hover:text-muted-foreground"
                                   )}>
                                     {lesson.title}
                                   </span>
                                   {enrollment?.completedLessons?.some((id: any) => stringifyId(id) === lessonId) && (
                                     <CheckCircle2 className="h-2 w-2 md:h-2.5 md:w-2.5 text-brand-700 dark:text-brand-500/60" />
                                   )}
                                 </div>
                                 {isLocked ? (
                                   <Lock className="h-2.5 w-2.5 md:h-3 md:w-3 text-muted-foreground dark:text-muted-foreground/50" />
                                 ) : (
                                   <PlayCircle className={cn(
                                     "h-2.5 w-2.5 md:h-3 md:w-3 transition-all",
                                     isActive ? "text-brand-700 dark:text-brand-500 opacity-100" : "text-muted-foreground dark:text-muted-foreground/30 opacity-0 group-hover:opacity-100"
                                   )} />
                                 )}
                               </button>
                             );
                          })}
                          {(!module.lessons || module.lessons.length === 0) && (
                            <div className="p-4 text-center">
                              <p className="text-[8px] font-black uppercase tracking-widest text-muted-foreground dark:text-white/20 italic">No lessons found for this batch.</p>
                            </div>
                          )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </motion.aside>

      {/* Main Playback HUD */}
      <section className="flex-1 flex flex-col relative h-screen overflow-hidden bg-background">
         {/* Top Navigation Strip */}
         <header className="h-auto md:h-[80px] border-b border-border dark:border-border/50 flex flex-col md:flex-row items-center justify-between p-4 md:px-10 bg-background/40 backdrop-blur-xl z-10 shrink-0 gap-4">
           <div className="flex items-center justify-between w-full md:w-auto md:gap-6">
              <div className="flex items-center gap-3">
                {!isSidebarOpen && (
                  <Button variant="ghost" size="icon" onClick={() => setIsSidebarOpen(true)} className="h-9 w-9 md:h-10 md:w-10 bg-muted/50 hover:bg-brand-500/10 hover:text-brand-500 transition-all rounded-xl">
                    <Menu className="h-4 w-4" />
                  </Button>
                )}
                <div className="flex flex-col min-w-0">
                   <div className="flex items-center gap-2 overflow-hidden">
                      <span className="text-[7px] md:text-[10px] font-black uppercase text-brand-700 dark:text-brand-500/80 tracking-[0.2em] md:tracking-[0.4em] whitespace-nowrap">Lesson</span>
                      <span className="text-[6px] md:text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-brand-500/10 text-brand-700 dark:text-brand-500 border border-brand-500/20 uppercase tracking-widest whitespace-nowrap">Course player</span>
                   </div>
                   <h1 className="text-xs md:text-xl font-black uppercase italic tracking-tighter text-foreground truncate max-w-[140px] xs:max-w-[200px] md:max-w-md">
                     {activeLesson?.title || 'Loading lesson...'}
                   </h1>
                </div>
              </div>

              <div className="flex md:hidden items-center gap-2">
                 <Button
                  onClick={() => activeLesson && finalizeLesson.mutate(activeLesson._id)}
                  disabled={isFinalizing || (enrollment?.completedLessons?.includes(activeLesson?._id) && !isAdmin)}
                  size="icon"
                  className="h-9 w-9 rounded-xl bg-brand-500 text-black shadow-lg shadow-brand-500/20"
                >
                  {isFinalizing ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
                </Button>
              </div>
           </div>

           <div className="hidden md:flex items-center gap-3">
              <Button
                variant="ghost"
                onClick={handleBack}
                className="h-10 lg:h-12 px-4 lg:px-6 rounded-xl border border-border dark:border-border/50 hover:border-brand-500/30 text-[9px] lg:text-[10px] font-black uppercase tracking-widest gap-2 lg:gap-3 italic"
              >
                 <ChevronLeft className="h-3 w-3" /> <span className="hidden sm:inline">Back to courses</span>
              </Button>
              <Button
                onClick={() => activeLesson && finalizeLesson.mutate(activeLesson._id)}
                disabled={isFinalizing || (enrollment?.completedLessons?.includes(activeLesson?._id) && !isAdmin)}
                className="h-10 lg:h-12 px-6 lg:px-8 rounded-xl bg-brand-500 hover:bg-brand-600 text-black text-[9px] lg:text-[10px] font-black uppercase tracking-[0.2em] lg:tracking-[0.3em] gap-2 lg:gap-3 italic shadow-2xl shadow-brand-500/20 disabled:bg-brand-500/40"
              >
                 {isFinalizing ? <Loader2 className="h-4 w-4 animate-spin" /> : (
                   <>
                     <span className="hidden sm:inline">
                       {enrollment?.completedLessons?.includes(activeLesson?._id) ? "Finalized" : "Finalize"}
                     </span>
                     <CheckCircle2 className="h-4 w-4" />
                   </>
                 )}
              </Button>
           </div>
         </header>

          <div className="flex-1 flex flex-col overflow-y-auto custom-scrollbar-emerald pb-10">
            <div className={cn(
              "w-full transition-all duration-700 ease-in-out relative",
              isTheatreMode ? "h-auto max-h-[85vh]" : "max-w-6xl mx-auto px-0 md:px-4 lg:px-12 mt-0 md:mt-6"
            )}>
              <div
                onContextMenu={(e) => e.preventDefault()}
                className={cn(
                  "w-full aspect-video bg-black group relative overflow-hidden transition-all duration-700",
                  isTheatreMode ? "rounded-none" : "rounded-none md:rounded-[2.5rem] shadow-2xl border-b md:border border-border"
                )}
                style={{ userSelect: 'none', WebkitTouchCallout: 'none' } as any}
              >
                {/* Cinematic Frame Glow */}
                <div className="absolute inset-0 pointer-events-none z-10 border-[1px] border-brand-500/10 rounded-inherit" />
                <div className="absolute -inset-1 bg-brand-500/10 blur-2xl opacity-0 group-hover:opacity-10 transition-opacity pointer-events-none" />

                {/* Mode Toggles Overlay */}
                <div className="absolute top-6 right-6 z-20 flex gap-2 opacity-0 group-hover:opacity-100 transition-all transform translate-y-2 group-hover:translate-y-0">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => setIsTheatreMode(!isTheatreMode)}
                    className="h-9 bg-black/60 backdrop-blur-md border border-white/10 hover:bg-brand-500 hover:text-black text-white transition-all rounded-lg text-[9px] font-black uppercase tracking-widest italic flex items-center gap-2"
                  >
                    {isTheatreMode ? <Minimize2 className="h-3 w-3" /> : <Monitor className="h-3 w-3" />}
                    {isTheatreMode ? "Exit Cinema" : "Cinema Mode"}
                  </Button>
                </div>

                {streamContentId ? (
                  <div
                    onContextMenu={(e) => e.preventDefault()}
                    className="relative w-full h-full group/player overflow-hidden"
                  >
                    {/* Visual Camouflage (Moire Shield) Overlay */}
                    <div className="absolute inset-0 z-20 pointer-events-none opacity-[0.03] overflow-hidden">
                       <div className="w-full h-full bg-[repeating-linear-gradient(45deg,#000,#000_1px,transparent_1px,transparent_2px)] animate-pulse" />
                    </div>

                    {!streamUrl && (
                      <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-black gap-4">
                        <Loader2 className="h-10 w-10 text-brand-500 animate-spin" />
                        <p className="text-[9px] font-black uppercase tracking-[0.4em] text-brand-500/40">Loading video...</p>
                      </div>
                    )}

                    <video
                      ref={videoRef}
                      src={primaryVideo?.isHls ? undefined : (streamUrl || undefined)}
                      className={cn(
                        "w-full h-full object-contain transition-all duration-500",
                        isSecurityBreached ? "blur-3xl grayscale scale-110" : "",
                        !streamUrl ? "opacity-0" : "opacity-100"
                      )}
                      onTimeUpdate={handleTimeUpdate}
                      onLoadedMetadata={handleLoadedMetadata}
                      onEnded={handleNextLesson}
                      onPlay={() => {
                        if (isSecurityBreached) videoRef.current?.pause();
                        else setIsPlaying(true);
                      }}
                      onPause={() => { setIsPlaying(false); savePlaybackRef.current(); }}
                      onClick={togglePlay}
                      playsInline
                      preload="auto"
                      disablePictureInPicture
                      controlsList="nodownload"
                    />

                    {/* Security Protocol Warning Overlay */}
                    <AnimatePresence>
                      {isSecurityBreached && (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="absolute inset-0 z-[100] bg-black/90 backdrop-blur-2xl flex flex-col items-center justify-center p-12 text-center"
                        >
                           <div className="h-24 w-24 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center mb-8 animate-pulse">
                              <Lock className="h-10 w-10 text-red-500" />
                           </div>
                           <h3 className="text-xl font-black uppercase text-red-500 tracking-[0.5em] mb-4 italic">Security Violation</h3>
                           <p className="text-[10px] font-bold text-muted-foreground/50 uppercase tracking-widest mb-10 max-w-sm">
                             {securityReason === 'INSPECTION_PROTOCOL_DETECTED' ? 'Developer tools were detected.' : securityReason === 'DEBUGGER_ACTIVE' ? 'A debugger was detected.' : securityReason === 'UNAUTHORIZED_INPUT_PROTOCOL' ? 'A restricted keyboard or mouse action was detected.' : 'A restricted action was detected.'} Playback has been paused. Refresh the page to continue.
                           </p>
                           <Button
                             variant="secondary"
                             onClick={() => window.location.reload()}
                             className="bg-muted/50 border-border text-foreground rounded-xl px-10 hover:bg-red-500 hover:text-black transition-all text-[10px] font-black uppercase tracking-widest italic"
                           >
                              Refresh player
                           </Button>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Dynamic Identity Matrix Watermark */}
                    <motion.div
                      animate={{ top: watermarkPos.top, left: watermarkPos.left }}
                      transition={{ duration: 1, ease: "linear" }}
                      className="absolute pointer-events-none z-30 opacity-20 select-none whitespace-nowrap"
                    >
                      <div className="flex flex-col items-center">
                        <span className="text-[9px] font-black uppercase text-brand-500 tracking-[0.3em] bg-black/40 px-2 py-0.5 rounded-lg border border-brand-500/10 backdrop-blur-md">{user?.email}</span>
                        <div className="flex gap-2 items-center mt-0.5">
                           <span className="text-[7px] font-bold text-white/50 tracking-[0.2em] italic leading-none">{userIp}</span>
                           <div className="h-1 w-1 rounded-full bg-brand-500/40" />
                           <span className="text-[7px] font-bold text-white/50 tracking-[0.2em] italic leading-none">{new Date().toLocaleTimeString()}</span>
                        </div>
                      </div>
                    </motion.div>

                    {/* Custom Nexus Control Shell */}
                    <AnimatePresence>
                      {showControls && (
                        <motion.div
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 20 }}
                          className="absolute inset-x-0 bottom-0 z-40 p-4 sm:p-6 bg-gradient-to-t from-black via-black/60 to-transparent pt-16 sm:pt-20"
                        >
                          {/* Progress Scrubber Container */}
                          <div className="group/scrub mb-4 relative flex items-center h-4">
                            {/* Background Track */}
                            <div className="absolute inset-x-0 h-1.5 bg-muted rounded-full" />

                            {/* Buffered Track (Chunk Load Indicator) */}
                            <div
                              className="absolute h-1.5 bg-accent rounded-full transition-all duration-300"
                              style={{ width: `${duration ? (buffered / duration) * 100 : 0}%` }}
                            />

                            {/* Active Playback Track */}
                            <div
                              className="absolute h-1.5 bg-brand-500 rounded-full z-10 shadow-[0_0_10px_rgba(16,185,129,0.5)]"
                              style={{ width: `${duration ? (currentTime / duration) * 100 : 0}%` }}
                            />

                            {/* Transparent Interaction Range */}
                            <input
                              type="range"
                              min={0}
                              max={duration || 0}
                              value={currentTime}
                              onChange={handleScrub}
                              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
                            />

                            {/* Visual Handle (Thumb Indicator) */}
                            <div
                              className="absolute h-4 w-4 bg-white rounded-full border-2 border-brand-500 z-30 shadow-xl opacity-0 group-hover/scrub:opacity-100 transition-opacity pointer-events-none"
                              style={{ left: `calc(${duration ? (currentTime / duration) * 100 : 0}% - 8px)` }}
                            />
                          </div>

                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 sm:gap-6">
                              <button aria-label={isPlaying ? 'Pause lesson' : 'Play lesson'} onClick={togglePlay} className="flex h-10 w-10 sm:h-auto sm:w-auto items-center justify-center rounded-full bg-white/10 text-white hover:text-brand-500 transition-all">
                                {isPlaying ? <Pause className="h-6 w-6 fill-current" /> : <Play className="h-6 w-6 fill-current" />}
                              </button>
                              <div className="flex items-center gap-1 sm:gap-3">
                                <button aria-label="Rewind 10 seconds" onClick={() => skip(-10)} className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white/90 hover:text-white transition-all">
                                  <RotateCcw className="h-4 w-4" />
                                </button>
                                <button aria-label="Forward 10 seconds" onClick={() => skip(10)} className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white/90 hover:text-white transition-all">
                                  <ChevronRight className="h-5 w-5" />
                                </button>
                              </div>
                              <div className="hidden sm:flex items-center gap-3">
                                <button aria-label="Previous lesson" onClick={handlePrevLesson} className="text-white/50 hover:text-white transition-all p-1"><ChevronLeft className="h-5 w-5" /></button>
                                <button aria-label="Next lesson" onClick={handleNextLesson} className="text-white/50 hover:text-white transition-all p-1"><ChevronRight className="h-5 w-5" /></button>
                              </div>
                              <div className="hidden xs:flex items-center gap-2 sm:gap-4 ml-1">
                                <span className="text-[9px] md:text-[10px] font-black text-white/90 font-mono tracking-widest whitespace-nowrap">
                                  {Math.floor(currentTime / 60)}:{Math.floor(currentTime % 60).toString().padStart(2, '0')} <span className="text-white/20">/</span> {Math.floor(duration / 60)}:{Math.floor(duration % 60).toString().padStart(2, '0')}
                                </span>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 sm:gap-4">
                              <div className="flex items-center gap-2 group/volume relative">
                                <button onClick={() => setIsMuted(!isMuted)} className="text-white/70 hover:text-white transition-all">
                                  {isMuted || volume === 0 ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                                </button>
                                <input
                                  type="range"
                                  min={0}
                                  max={1}
                                  step={0.1}
                                  value={volume}
                                  onChange={(e) => setVolume(Number(e.target.value))}
                                  aria-label="Volume"
                                  className="w-12 sm:w-0 overflow-hidden sm:group-hover/volume:w-20 transition-all accent-brand-500 h-1"
                                />
                              </div>
                              <select
                                value={playbackSpeed}
                                onChange={(e) => setPlaybackSpeed(Number(e.target.value))}
                                aria-label="Playback speed"
                                className="hidden xs:block bg-transparent text-[9px] font-black text-white/70 hover:text-white outline-none cursor-pointer uppercase tracking-tighter"
                              >
                                {[0.5, 0.75, 1, 1.25, 1.5, 2].map(speed => (
                                  <option key={speed} value={speed} className="bg-[#050505] text-white">{speed}x Speed</option>
                                ))}
                              </select>
                              <button onClick={() => setIsTheatreMode(!isTheatreMode)} className="hidden md:block text-white/70 hover:text-brand-500 transition-all">
                                <Monitor className="h-4 w-4" />
                              </button>
                              <button onClick={toggleFullscreen} className="text-brand-500 hover:text-brand-400 transition-all p-1">
                                <Maximize className="h-5 w-5" />
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Visual Security Watermark Fixed */}
                    <div className="absolute top-10 left-10 pointer-events-none opacity-20 z-20 select-none">
                       <div className="flex items-center gap-2 mb-1">
                          <Lock className="h-2.5 w-2.5 text-brand-500" />
                          <span className="text-[7px] font-black text-brand-500 uppercase tracking-[0.5em] leading-none">Playback protection active</span>
                       </div>
                       <p className="text-[6px] font-bold text-muted-foreground/50 uppercase tracking-widest bg-background/40 px-2 py-0.5 rounded-full border border-border/50 backdrop-blur-sm"> Institutional Asset: {courseId} </p>
                    </div>
                  </div>
               ) : (
                 <div className="absolute inset-0 flex flex-col items-center justify-center gap-6 bg-[radial-gradient(circle_at_center,_#111_0%,_#000_100%)]">
                    <div className="h-24 w-24 rounded-full border border-dashed border-brand-500/20 flex items-center justify-center animate-[pulse_3s_infinite]">
                       <PlayCircle className="h-8 w-8 text-brand-500/40" />
                    </div>
                    <div className="text-center space-y-2">
                       <p className="text-[10px] font-black uppercase tracking-[0.5em] text-brand-500/60">No video available yet</p>
                       <p className="text-[9px] font-bold text-white/20 uppercase tracking-widest italic">Lesson ID: {activeLesson?._id || 'N/A'}</p>
                    </div>
                 </div>
               )}
              </div>
            </div>

         {/* Sub-Viewport Content Briefing - Tabbed Interface */}
         <div className="max-w-6xl mx-auto w-full p-4 lg:p-12">
            <Tabs defaultValue="overview" className="w-full">
               <TabsList className="w-full h-12 md:h-16 bg-muted/50 border border-border dark:border-border/50 p-1 rounded-xl md:rounded-2xl mb-6 md:mb-10 overflow-x-auto custom-scrollbar-emerald flex items-center justify-start lg:justify-center gap-1 md:gap-2 no-scrollbar">
                  <TabsTrigger value="overview" className="h-full px-4 md:px-8 rounded-lg md:rounded-xl text-[8px] md:text-[10px] font-black uppercase tracking-widest data-[state=active]:bg-brand-500 data-[state=active]:text-black transition-all gap-2 whitespace-nowrap">
                     <FileText className="h-3 w-3 md:h-4 md:w-4" /> Overview
                  </TabsTrigger>
                  <TabsTrigger value="doubts" className="h-full px-4 md:px-8 rounded-lg md:rounded-xl text-[8px] md:text-[10px] font-black uppercase tracking-widest data-[state=active]:bg-brand-500 data-[state=active]:text-black transition-all gap-2 whitespace-nowrap">
                     <MessageSquare className="h-3 w-3 md:h-4 md:w-4" /> Doubts <Badge className="hidden xs:flex bg-brand-500/20 text-brand-700 dark:text-brand-500 text-[8px] border-none ml-1">Live</Badge>
                  </TabsTrigger>
                  <TabsTrigger value="resources" className="h-full px-4 md:px-8 rounded-lg md:rounded-xl text-[8px] md:text-[10px] font-black uppercase tracking-widest data-[state=active]:bg-brand-500 data-[state=active]:text-black transition-all gap-2 whitespace-nowrap">
                     <Share2 className="h-3 w-3 md:h-4 md:w-4" /> Resources
                  </TabsTrigger>
                  <TabsTrigger value="tasks" className="h-full px-4 md:px-8 rounded-lg md:rounded-xl text-[8px] md:text-[10px] font-black uppercase tracking-widest data-[state=active]:bg-brand-500 data-[state=active]:text-black transition-all gap-2 whitespace-nowrap">
                     <ClipboardList className="h-3 w-3 md:h-4 md:w-4" /> Assignments
                  </TabsTrigger>
               </TabsList>

               <TabsContent value="overview" className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <div className="flex items-center gap-4">
                     <div className="h-px flex-1 bg-gradient-to-r from-transparent to-white/5" />
                     <span className="text-[10px] font-black uppercase tracking-[0.4em] text-brand-700 dark:text-brand-500/60 italic">Lesson description</span>
                     <div className="h-px flex-1 bg-gradient-to-l from-transparent to-white/5" />
                  </div>
                  <div className="p-8 lg:p-12 rounded-[2.5rem] bg-muted/50 border border-border dark:border-border/50 text-muted-foreground dark:text-muted-foreground/80 leading-relaxed font-medium text-sm lg:text-base">
                      {activeLesson?.description ? (
                         <div className="space-y-6">
                            <div className="prose dark:prose-invert max-w-none text-muted-foreground dark:text-muted-foreground/90">
                                {activeLesson.description}
                            </div>
                            <div className="pt-8 border-t border-border dark:border-border/50 space-y-4">
                                <span className="text-[10px] font-black uppercase tracking-widest text-brand-700 dark:text-brand-500/60">Lesson overview</span>
                                <div className="p-6 rounded-2xl bg-muted/30 border border-border dark:border-border/50">
                                   <p className="text-xs font-bold text-muted-foreground dark:text-muted-foreground/50 italic">This lesson is part of {courseTitle}.</p>
                                </div>
                            </div>
                         </div>
                      ) : (
                         <div className="text-center space-y-4 py-10">
                            <HelpCircle className="h-10 w-10 text-muted-foreground dark:text-muted-foreground/20 mx-auto" />
                            <p className="italic opacity-40 text-xs uppercase tracking-widest font-black">No lesson description available.</p>
                         </div>
                      )}
                  </div>
               </TabsContent>

               <TabsContent value="doubts" className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-6">
                  <div className="flex items-center justify-between">
                     <h4 className="text-sm font-black uppercase tracking-[0.2em] text-brand-700 dark:text-brand-500/80">Questions</h4>
                     <Badge variant="outline" className="border-border dark:border-border/50 text-muted-foreground dark:text-muted-foreground/60 text-[8px] tracking-widest">{doubts.length} CHANNELS OPEN</Badge>
                  </div>

                  <div className="space-y-4 max-h-[600px] overflow-y-auto custom-scrollbar-emerald pr-2">
                     {doubts.slice(0, 5).map((doubt: any) => (
                        <div key={doubt._id} className="p-6 rounded-[1.5rem] bg-muted/50 border border-border dark:border-border/50 hover:border-brand-500/10 transition-all space-y-4">
                           <div className="flex items-start justify-between">
                              <div className="flex items-center gap-3">
                                 <Avatar className="h-8 w-8 border border-border">
                                    <AvatarImage src={doubt.student?.avatarUrl} />
                                    <AvatarFallback className="bg-brand-500/10 text-brand-700 dark:text-brand-500 text-[10px] font-black">{doubt.student?.fullName?.[0] || 'U'}</AvatarFallback>
                                 </Avatar>
                                 <div>
                                    <div className="flex items-center gap-2">
                                       <p className="text-[10px] font-black uppercase tracking-wider text-foreground/90">{doubt.title}</p>
                                       {(doubt.student?.role === 'admin' || doubt.student?.role === 'teacher') && (
                                          <Badge className="bg-blue-500/10 text-blue-400 border-blue-500/20 text-[6px] font-black uppercase h-4 px-1.5 tracking-tighter">Verified Instructor</Badge>
                                       )}
                                    </div>
                                    <p className="text-[8px] text-muted-foreground uppercase font-bold tracking-widest mt-0.5">{doubt.student?.name || doubt.student?.fullName || 'Anonymous Learner'}</p>
                                 </div>
                              </div>
                              <Badge className={cn(
                                 "text-[7px] font-black uppercase tracking-tighter",
                                 doubt.status === 'open' ? "bg-brand-500/10 text-brand-700 dark:text-brand-500" : "bg-muted/50 text-muted-foreground"
                              )}>{doubt.status}</Badge>
                           </div>
                           <p className="text-[11px] text-muted-foreground dark:text-muted-foreground/80 leading-relaxed pl-11">{doubt.description}</p>

                           {doubt.attachmentUrl && (
                              <div className="pl-11 pt-2">
                                 <div
                                    onClick={() => window.open(doubt.attachmentUrl, '_blank')}
                                    className="relative h-20 w-32 rounded-xl overflow-hidden border border-border group/img cursor-pointer"
                                 >
                                    <img src={doubt.attachmentUrl} className="w-full h-full object-cover transition-transform group-hover/img:scale-110" />
                                    <div className="absolute inset-0 bg-background/40 flex items-center justify-center opacity-0 group-hover/img:opacity-100 transition-opacity">
                                       <ImageIcon className="h-4 w-4 text-foreground" />
                                    </div>
                                 </div>
                              </div>
                           )}

                           <div className="pl-11 flex items-center gap-4 text-[9px] font-bold text-brand-700 dark:text-brand-500/60 uppercase tracking-widest">
                              <button
                                onClick={() => setActiveThread(doubt)}
                                className="hover:text-brand-500 transition-colors flex items-center gap-1"
                              >
                                 <MessageSquare className="h-3 w-3" />
                                 Analyze Replies ({doubt.replies?.length || 0})
                              </button>
                              <div className="h-1 w-1 rounded-full bg-muted" />
                              <button
                                onClick={() => upvoteDoubt.mutate(doubt._id)}
                                className="hover:text-brand-500 transition-colors flex items-center gap-1"
                              >
                                 <ArrowUpCircle className="h-3 w-3" />
                                 Upvote ({doubt.upvotes || 0})
                              </button>
                           </div>
                        </div>
                     ))}

                     {doubts.length > 5 && (
                        <a href="/courses/doubts" className="block p-4 rounded-2xl bg-brand-500/5 border border-brand-500/10 text-center hover:bg-brand-500/10 transition-all group">
                           <span className="text-[10px] font-black uppercase tracking-[0.2em] text-brand-700 dark:text-brand-500 group-hover:tracking-[0.3em] transition-all">
                              View All {doubts.length} Doubts →
                           </span>
                        </a>
                     )}

                     {doubts.length === 0 && (
                        <div className="h-[400px] rounded-[2.5rem] bg-muted/50 border border-border dark:border-border/50 border-dashed flex flex-col items-center justify-center gap-6">
                           <div className="h-16 w-16 rounded-full bg-brand-500/5 flex items-center justify-center">
                              <MessageSquare className="h-6 w-6 text-brand-700 dark:text-brand-500/40" />
                           </div>
                           <div className="text-center space-y-2">
                              <p className="text-[10px] font-black uppercase tracking-[0.5em] text-brand-700 dark:text-brand-500/60">No questions yet</p>
                              <p className="text-[9px] font-bold text-muted-foreground dark:text-muted-foreground/50 uppercase tracking-widest italic leading-relaxed">No questions have been posted for this lesson.</p>
                           </div>
                        </div>
                     )}
                  </div>

                  <div className="pt-6 border-t border-border dark:border-border/50 space-y-4">
                      <Input
                         placeholder="Question title (optional)"
                         value={doubtTitle}
                         onChange={(e) => setDoubtTitle(e.target.value)}
                         className="h-12 bg-muted/50 border-border dark:border-border/50 rounded-xl text-[10px] uppercase font-black"
                      />

                      {attachedFile && (
                         <div className="flex items-center gap-3 p-3 rounded-xl bg-brand-500/5 border border-brand-500/10 animate-in fade-in slide-in-from-left-4">
                            <div className="h-10 w-10 rounded-lg bg-brand-500/10 flex items-center justify-center">
                               <FileIcon className="h-5 w-5 text-brand-700 dark:text-brand-500" />
                            </div>
                            <div className="flex-1 min-w-0">
                               <p className="text-[10px] font-black text-foreground truncate uppercase tracking-widest">{attachedFile.name}</p>
                               <p className="text-[8px] font-bold text-brand-700 dark:text-brand-500/60 uppercase">Ready to upload ({(attachedFile.size / 1024 / 1024).toFixed(2)} MB)</p>
                            </div>
                            <Button variant="ghost" size="icon" onClick={() => setAttachedFile(null)} className="h-8 w-8 rounded-full hover:bg-red-500/10 hover:text-red-500">
                               <X className="h-4 w-4" />
                            </Button>
                         </div>
                      )}

                      <div className="relative group">
                         <input
                            type="file"
                            ref={fileInputRef}
                            onChange={(e) => setAttachedFile(e.target.files?.[0] || null)}
                            className="hidden"
                            accept="image/*,.pdf,.zip"
                         />
                         <div className="absolute left-2 top-1/2 -translate-y-1/2 flex items-center gap-1 z-10">
                            <Button
                               onClick={() => fileInputRef.current?.click()}
                               variant="ghost"
                               size="icon"
                               className="h-12 w-12 rounded-xl text-muted-foreground dark:text-muted-foreground/40 hover:text-brand-500 hover:bg-brand-500/10 transition-all border border-transparent hover:border-brand-500/20"
                            >
                               <Paperclip className="h-5 w-5" />
                            </Button>
                         </div>
                         <Input
                            placeholder="Write your question..."
                            value={doubtText}
                            onChange={(e) => setDoubtText(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleDoubtSubmit()}
                            className="h-16 pl-14 pr-16 bg-white/[0.03] border-border rounded-2xl text-[10px] uppercase font-black tracking-widest focus:border-brand-500/40 transition-all italic"
                         />
                         <Button
                            onClick={handleDoubtSubmit}
                            disabled={isCreatingDoubt || isUploading || !doubtText.trim()}
                            size="icon"
                            className="absolute right-2 top-1/2 -translate-y-1/2 h-12 w-12 rounded-xl bg-brand-500 hover:bg-brand-600 text-black shadow-xl"
                         >
                            {isCreatingDoubt || isUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                         </Button>
                      </div>
                  </div>
               </TabsContent>

               <TabsContent value="resources" className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {resources.map((res: any) => (
                         <div key={res._id} className="group p-8 rounded-[2rem] bg-muted/50 border border-border dark:border-border/50 hover:border-brand-500/20 transition-all flex items-center justify-between">
                            <div className="flex items-center gap-5">
                               <div className="h-14 w-14 rounded-2xl bg-brand-500/5 group-hover:bg-brand-500/10 flex items-center justify-center transition-all">
                                  <FileText className="h-6 w-6 text-brand-700 dark:text-brand-500/40" />
                               </div>
                               <div>
                                  <p className="text-xs font-black uppercase tracking-widest text-foreground/80">{res.title}</p>
                                  <p className="text-[9px] text-muted-foreground uppercase font-bold tracking-wider mt-1">{res.description || 'Institutional Briefing'}</p>
                               </div>
                            </div>
                            <Button
                                onClick={() => res.fileUrl && window.open(res.fileUrl, '_blank')}
                                size="icon" variant="ghost" className="h-12 w-12 rounded-xl hover:bg-brand-500/10 hover:text-brand-500 transition-all"
                            >
                               <ChevronRight className="h-5 w-5" />
                            </Button>
                         </div>
                      ))}
                      {(resources.length === 0) && (
                         <div className="col-span-full py-20 text-center space-y-4">
                            <Lock className="h-10 w-10 text-muted-foreground dark:text-muted-foreground/20 mx-auto" />
                            <p className="italic opacity-20 text-[10px] uppercase tracking-[0.5em] font-black">No resources yet</p>
                         </div>
                      )}
                  </div>
               </TabsContent>

                <TabsContent value="tasks" className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <div className="space-y-4">
                      {assignments.map((assignment: any) => (
                         <div key={assignment._id} className="p-6 rounded-2xl bg-muted/50 border border-border dark:border-border/50 hover:border-brand-500/20 transition-all flex items-center justify-between group">
                            <div className="flex items-center gap-4">
                               <div className="h-12 w-12 rounded-xl bg-brand-500/5 flex items-center justify-center">
                                  <ClipboardList className="h-5 w-5 text-brand-700 dark:text-brand-500/60" />
                               </div>
                               <div>
                                  <p className="text-xs font-black uppercase tracking-widest text-foreground/90 truncate">{assignment.title}</p>
                                  <p className="text-[8px] font-bold text-muted-foreground uppercase tracking-[0.2em] mt-1">Due: {new Date(assignment.dueDate).toLocaleDateString()}</p>
                               </div>
                            </div>
                            {(() => {
                               const isExpired = new Date(assignment.dueDate) < new Date();
                               const submission = assignment.submission;
                               const isGraded = submission?.status === 'graded';

                               if (submission) {
                                 return (
                                   <div className="flex flex-col items-end gap-1">
                                      <Button
                                        disabled={isGraded}
                                        onClick={() => {
                                            setSelectedAssignment(assignment);
                                            setIsSubmissionModalOpen(true);
                                        }}
                                        className={cn(
                                          "h-10 px-6 rounded-lg text-[9px] font-black uppercase transition-all",
                                          isGraded
                                            ? "bg-brand-500 text-black border-none"
                                            : "bg-orange-500/10 text-orange-500 hover:bg-orange-500 hover:text-black border border-orange-500/20"
                                        )}
                                      >
                                        {isGraded ? `Score: ${submission.marksObtained}/${assignment.maxMarks}` : "Resubmit assignment"}
                                      </Button>
                                      {!isGraded && (
                                        <span className="text-[7px] font-bold text-orange-500/60 uppercase tracking-widest italic animate-pulse">Pending Evaluation</span>
                                      )}
                                      {isGraded && submission.teacherFeedback && (
                                        <span className="text-[7px] font-bold text-brand-700 dark:text-brand-500/60 uppercase tracking-widest italic truncate max-w-[150px]">Feedback Received</span>
                                      )}
                                   </div>
                                 );
                               }

                               if (isExpired) {
                                 return (
                                   <Button
                                     disabled
                                     className="h-10 px-6 rounded-lg bg-red-500/5 text-red-500/40 border border-red-500/10 text-[9px] font-black uppercase italic"
                                   >
                                     Submission deadline passed
                                   </Button>
                                 );
                               }

                               return (
                                 <Button
                                    onClick={() => {
                                        setSelectedAssignment(assignment);
                                        setIsSubmissionModalOpen(true);
                                    }}
                                    className="h-10 px-6 rounded-lg bg-brand-500/10 hover:bg-brand-500 text-brand-700 dark:text-brand-500 hover:text-black text-[9px] font-black uppercase transition-all"
                                 >
                                    Start Task
                                 </Button>
                               );
                             })()}
                         </div>
                      ))}
                      {assignments.length === 0 && (
                         <div className="flex flex-col items-center justify-center py-20 gap-6 grayscale opacity-40">
                            <ClipboardList className="h-12 w-12 text-foreground" />
                            <p className="text-[10px] font-black uppercase tracking-[0.5em]">No assignments for this lesson.</p>
                         </div>
                      )}
                  </div>
               </TabsContent>
            </Tabs>
         </div>
         </div>

       {/* Detailed Thread Dialog */}
       <Dialog open={!!activeThread} onOpenChange={(open) => !open && setActiveThread(null)}>
          <DialogContent className="sm:max-w-[600px] bg-background/90 backdrop-blur-3xl border-border p-0 overflow-hidden rounded-[2.5rem] max-h-[85vh] flex flex-col">
            <div className="p-8 space-y-6 overflow-y-auto flex-1 custom-scrollbar-emerald">
               <DialogHeader className="space-y-4 text-left">
                  <div className="flex items-center justify-between">
                     <Badge className={cn("text-[9px] font-black uppercase tracking-[0.2em] px-3 py-1 rounded-lg",
                       currentThread?.status === 'resolved' ? "bg-brand-500/20 text-brand-700 dark:text-brand-500" : "bg-blue-500/20 text-blue-500"
                     )}>
                        {currentThread?.status} SIGNAL
                     </Badge>
                     <span className="text-[9px] font-black text-muted-foreground dark:text-muted-foreground/40 uppercase tracking-widest">Hash ID {currentThread?._id?.slice(-8)}</span>
                  </div>
                  <DialogTitle className="text-2xl font-black uppercase italic tracking-tighter text-foreground leading-none underline decoration-brand-500/30 underline-offset-8 decoration-4">
                     {currentThread?.title}
                  </DialogTitle>
                  <div className="p-5 bg-muted/50 rounded-2xl border border-border dark:border-border/50 mt-4">
                     <p className="text-[11px] font-bold text-muted-foreground uppercase leading-relaxed tracking-wider italic">
                        {currentThread?.description}
                     </p>
                     {currentThread?.attachmentUrl && (
                        <div className="mt-4">
                           <img
                              src={currentThread.attachmentUrl}
                              onClick={() => window.open(currentThread.attachmentUrl, '_blank')}
                              className="h-32 w-auto rounded-xl border border-border cursor-pointer hover:scale-105 transition-transform"
                           />
                        </div>
                     )}
                  </div>
               </DialogHeader>

               <div className="space-y-6">
                  <div className="flex items-center gap-3">
                     <Zap className="h-4 w-4 text-brand-700 dark:text-brand-500" />
                     <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground dark:text-muted-foreground/50 italic">Replies</h4>
                     <div className="h-px flex-1 bg-gradient-to-r from-white/10 to-transparent" />
                  </div>

                  <div className="space-y-4">
                    {currentThread?.replies?.map((reply: any) => (
                      <div
                        key={reply._id}
                        className={cn(
                          "p-5 rounded-2xl border transition-all",
                          reply.isSolution
                            ? "bg-brand-500/5 border-brand-500/20 ring-1 ring-brand-500/20 shadow-[0_0_20px_rgba(16,185,129,0.1)]"
                            : "bg-muted/50 border-border dark:border-border/50"
                        )}
                      >
                        <div className="flex items-center justify-between mb-3">
                           <div className="flex items-center gap-3">
                              <Avatar className="h-8 w-8 border border-border">
                                 <AvatarImage src={reply.user?.avatarUrl} />
                                 <AvatarFallback className="bg-brand-500/10 text-brand-700 dark:text-brand-500 text-[10px] font-black">{reply.user?.fullName?.[0] || 'U'}</AvatarFallback>
                              </Avatar>
                              <div className="flex flex-col">
                                 <span className="text-[10px] font-black text-foreground uppercase tracking-wider">{reply.user?.fullName}</span>
                                 <span className="text-[8px] font-bold text-muted-foreground dark:text-muted-foreground/50 uppercase tracking-widest">{reply.user?.role}</span>
                              </div>
                           </div>

                           <div className="flex items-center gap-2">
                              {reply.isSolution && (
                                <Badge className="bg-brand-500 text-black text-[7px] font-black uppercase tracking-widest border-none">Accepted answer</Badge>
                              )}

                              {currentThread?.status !== 'resolved' && (user?.id === currentThread?.student?._id || user?.id === currentThread?.student || isAdmin) && (
                                <Button
                                 onClick={() => resolveDoubt.mutate({ doubtId: currentThread._id, replyId: reply._id })}
                                 size="sm"
                                 variant="ghost"
                                 className="h-7 text-[7px] font-black uppercase tracking-widest border border-brand-500/30 text-brand-700 dark:text-brand-500 hover:bg-brand-500 hover:text-black transition-all"
                                >
                                  Mark as answer
                                </Button>
                              )}

                              <button
                                 onClick={() => upvoteReply.mutate({ doubtId: currentThread._id, replyId: reply._id })}
                                 className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-muted/50 hover:bg-muted text-muted-foreground dark:text-muted-foreground/50 hover:text-brand-500 transition-all text-[8px] font-black uppercase"
                              >
                                 <ArrowUpCircle className="h-3 w-3" />
                                 {reply.upvotes || 0}
                              </button>
                           </div>
                        </div>
                        <p className="text-[10px] font-medium text-foreground/80 leading-relaxed tracking-wide italic">
                          {reply.content}
                        </p>
                        {reply.attachmentUrl && (
                           <div className="mt-3">
                              <img
                                 src={reply.attachmentUrl}
                                 onClick={() => window.open(reply.attachmentUrl, '_blank')}
                                 className="h-20 w-auto rounded-lg border border-border dark:border-border/50 cursor-pointer hover:opacity-80 transition-opacity"
                              />
                           </div>
                        )}
                      </div>
                    ))}

                    {(!currentThread?.replies || currentThread.replies.length === 0) && (
                      <div className="py-12 text-center space-y-3 opacity-20">
                         <Target className="h-10 w-10 mx-auto" />
                         <p className="text-[9px] font-black uppercase tracking-[0.2em]">No replies yet.</p>
                      </div>
                    )}
                  </div>
               </div>
            </div>

            {currentThread?.status !== 'resolved' ? (
              <div className="p-6 bg-background/40 backdrop-blur-xl border-t border-border dark:border-border/50 space-y-4">
                {replyFile && (
                   <div className="flex items-center gap-3 p-2 rounded-xl bg-brand-500/5 border border-brand-500/10">
                      <FileIcon className="h-4 w-4 text-brand-700 dark:text-brand-500" />
                      <span className="text-[8px] font-black text-muted-foreground truncate uppercase flex-1">{replyFile.name}</span>
                      <button onClick={() => setReplyFile(null)} className="text-muted-foreground dark:text-muted-foreground/50 hover:text-red-500 transition-colors">
                         <X className="h-3 w-3" />
                      </button>
                   </div>
                )}
                <div className="relative group">
                  <input
                    type="file"
                    ref={replyFileInputRef}
                    onChange={(e) => setReplyFile(e.target.files?.[0] || null)}
                    className="hidden"
                    accept="image/*,.pdf"
                  />
                  <div className="absolute left-2 top-1/2 -translate-y-1/2 z-10">
                     <Button
                       onClick={() => replyFileInputRef.current?.click()}
                       variant="ghost"
                       size="icon"
                       className="h-10 w-10 text-muted-foreground dark:text-muted-foreground/50 hover:text-brand-500"
                     >
                        <Paperclip className="h-4 w-4" />
                     </Button>
                  </div>
                  <Input
                     placeholder="Write a reply..."
                     className="h-14 bg-muted/50 border-border dark:border-border/50 rounded-2xl pl-12 pr-16 text-[10px] font-bold text-foreground placeholder:text-muted-foreground/40 focus:border-brand-500/50 transition-colors custom-scrollbar-emerald resize-none"
                     value={replyText}
                     onChange={(e) => setReplyText(e.target.value)}
                     onKeyDown={(e) => e.key === 'Enter' && handleReplySubmit()}
                  />
                  <Button
                    onClick={handleReplySubmit}
                    size="icon"
                    className="absolute right-2 top-2 h-10 w-10 bg-brand-500 hover:bg-brand-600 text-black rounded-xl shadow-xl shadow-brand-500/20"
                    disabled={replyDoubt.isPending || isReplying || !replyText.trim()}
                  >
                    {replyDoubt.isPending || isReplying ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                  </Button>
                </div>
              </div>
            ) : (
              <div className="p-8 bg-brand-500/5 border-t border-brand-500/10 flex items-center justify-center gap-4">
                 <ShieldCheck className="h-5 w-5 text-brand-700 dark:text-brand-500" />
                 <div className="flex flex-col">
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-brand-700 dark:text-brand-500">Question resolved</span>
                    <span className="text-[8px] font-bold text-muted-foreground dark:text-muted-foreground/50 uppercase tracking-widest">This question has been marked as resolved.</span>
                 </div>
              </div>
            )}
          </DialogContent>
       </Dialog>

         <AssignmentSubmissionModal
            assignment={selectedAssignment}
            isOpen={isSubmissionModalOpen}
            onClose={() => setIsSubmissionModalOpen(false)}
            onSubmit={(data) => {
                submitAssignment.mutate(data, {
                    onSuccess: () => setIsSubmissionModalOpen(false)
                });
            }}
            isSubmitting={isSubmittingAssignment}
         />

         <div className="absolute top-10 right-10 flex gap-2">
            {curriculum?.map((module: any, i: number) => {
               const isActive = module.lessons.some((l: any) => l._id === activeLesson?._id);
               return (
                  <div key={i} className="h-1 w-12 rounded-full bg-muted/50 overflow-hidden">
                     <div className={cn(
                       "h-full transition-all duration-1000",
                       isActive ? "bg-brand-500 w-full animate-pulse" : "w-0"
                     )} />
                  </div>
               );
            })}
         </div>
      </section>
    </div>
  );
}
