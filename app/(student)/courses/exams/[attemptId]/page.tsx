'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';

import { useExams } from '@/hooks/api/use-exams';

import {
  ShieldAlert,
  Timer,
  ChevronLeft,
  ChevronRight,
  Binary,
  Zap,
  Target,
  Terminal,
  Flag,
  Network,
  Activity,
  WifiOff,
  CloudCheck,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { MathRenderer } from '@/components/ui/math-renderer';
import { draftMatchesRecovery } from '@/lib/exam-device-recovery';
import { ExamWriteCoordinator, isSubmittedAttemptError } from '@/lib/exam-write-coordinator';
import { ExamService } from '@/services/exam-service';
import { parseExamSubmissionReceipt } from '@/lib/exam-submission-receipt';

type LocalExamDraft = {
  answers: Record<string, string>;
  flaggedQuestions: string[];
  savedAt: number;
  deviceRecoveredAt?: string;
};

const getDraftStorageKey = (attemptId: string) =>
  `exam-attempt-draft:${attemptId}`;

const readLocalDraft = (
  attemptId: string,
): LocalExamDraft | null => {
  try {
    const rawDraft = window.localStorage.getItem(
      getDraftStorageKey(attemptId),
    );

    if (!rawDraft) return null;

    const draft = JSON.parse(rawDraft) as LocalExamDraft;

    return draft && typeof draft === 'object'
      ? draft
      : null;
  } catch {
    return null;
  }
};

export default function ExamCockpitPage() {
  const { attemptId } = useParams();
  const router = useRouter();

  const {
    submitExam,
    autosave,
    reportViolation,
    useAttemptQuery,
  } = useExams();

  // ------------------------------------------------------------
  // 1. Core State
  // ------------------------------------------------------------

  const {
    data: attempt,
    isLoading,
  } = useAttemptQuery(attemptId as string);

  const [currentQuestionIndex, setCurrentQuestionIndex] =
    useState(0);

  const [answers, setAnswers] = useState<
    Record<string, string>
  >({});

  const [flaggedQuestions, setFlaggedQuestions] =
    useState<string[]>([]);

  const [timeLeft, setTimeLeft] = useState<number | null>(
    null,
  );

  const [syncStatus, setSyncStatus] = useState<
    'saved' | 'saving' | 'offline' | 'expired'
  >('saved');

  const [isOnline, setIsOnline] = useState(true);

  const [hasSavedDraft, setHasSavedDraft] = useState(false);

  const hasHydratedAttempt = useRef(false);
  const writes = useRef(new ExamWriteCoordinator());
  const [submissionState, setSubmissionState] = useState<'idle' | 'submitting' | 'submitted' | 'uncertain'>('idle');
  const autosaveWrite = autosave.mutateAsync;
  const [receiptMessage, setReceiptMessage] = useState('');
  const [receiptChecking, setReceiptChecking] = useState(false);
  const receiptPending = useRef(false);
  const checkSubmissionReceipt = useCallback(async () => {
    if (receiptPending.current) return;
    receiptPending.current = true;
    const coordinator = writes.current;
    setReceiptChecking(true);
    try {
      const receipt = parseExamSubmissionReceipt(await ExamService.getSubmissionReceipt(attemptId as string), attemptId as string);
      if (writes.current !== coordinator) return;
      if (receipt.status === 'accepted') {
        writes.current.close();
        setSubmissionState('submitted');
        try { window.localStorage.removeItem(getDraftStorageKey(attemptId as string)); } catch { /* receipt remains authoritative */ }
        router.replace(`/courses/exams/result/${receipt.resultId}`);
      } else {
        setReceiptMessage('The server has not recorded a result yet. Your draft is kept. Check again before taking another action.');
      }
    } catch {
      if (writes.current === coordinator) setReceiptMessage('Could not verify submission status. Your draft is kept. Reconnect and check again.');
    } finally {
      if (writes.current === coordinator) { receiptPending.current = false; setReceiptChecking(false); }
    }
  }, [attemptId, router]);

  const stopSubmittedAttempt = useCallback((coordinator: ExamWriteCoordinator) => {
    if (writes.current !== coordinator || !coordinator.stopForSubmitted()) return;
    setSubmissionState('submitted');
    setReceiptMessage('The server reports that this attempt is already submitted. Checking your result…');
    if (document.fullscreenElement) void document.exitFullscreen?.().catch(() => {});
    // Keep local answers until an accepted receipt proves the result exists.
    void checkSubmissionReceipt();
  }, [checkSubmissionReceipt]);

  useEffect(() => {
    // Recreate on effect setup for Strict Mode, and stop late queued callbacks
    // from touching this attempt after unmount.
    const coordinator = new ExamWriteCoordinator();
    writes.current = coordinator;
    attemptExpiresAtRef.current = null;
    hasHydratedAttempt.current = false;
    receiptPending.current = false;
    setSubmissionState('idle');
    setReceiptMessage('');
    setReceiptChecking(false);
    return () => coordinator.close();
  }, [attemptId]);

  const attemptExpiresAtRef = useRef<number | null>(null);

  const [mobileOmrTab, setMobileOmrTab] =
    useState<'omr' | 'pdf'>('omr');

  const [showSubmitReview, setShowSubmitReview] =
    useState(false);

  // ------------------------------------------------------------
  // 2. Synchronization & Hydration
  // ------------------------------------------------------------

  useEffect(() => {
    if (!attempt) return;
    // A refetch can discover completion after initial hydration.
    if (attempt.isCompleted) {
      stopSubmittedAttempt(writes.current);
      return;
    }
    if (hasHydratedAttempt.current) return;
    hasHydratedAttempt.current = true;

    const serverAnswers = Object.entries(
      attempt.answers || {},
    ).reduce<Record<string, string>>(
      (next, [key, value]) => {
        next[key] = String(value);
        return next;
      },
      {},
    );

    const storedDraft = readLocalDraft(
      attemptId as string,
    );
    // Never restore answers left by an earlier device lease.
    const localDraft = draftMatchesRecovery(storedDraft, attempt.deviceRecoveredAt) ? storedDraft : null;

    setHasSavedDraft(Boolean(localDraft));

    // Local draft is newer than server data during reconnect.
    setAnswers({
      ...serverAnswers,
      ...(localDraft?.answers || {}),
    });

    setFlaggedQuestions(
      localDraft?.flaggedQuestions ||
        attempt.flaggedQuestions ||
        [],
    );

    setIsOnline(navigator.onLine);

    setSyncStatus(
      navigator.onLine ? 'saved' : 'offline',
    );

    // ----------------------------------------------------------
    // SERVER-AUTHORITATIVE TIMER
    // ----------------------------------------------------------

    const expiresAtMs = attempt.expiresAt
      ? new Date(attempt.expiresAt).getTime()
      : new Date(attempt.startTime).getTime() +
        (attempt.exam?.durationMinutes || 0) * 60000;

    attemptExpiresAtRef.current = expiresAtMs;

    setTimeLeft(
      Math.max(
        0,
        Math.floor(
          (expiresAtMs - Date.now()) / 1000,
        ),
      ),
    );
  }, [attempt, attemptId, stopSubmittedAttempt]);



  // ------------------------------------------------------------
  // 3. Proctoring & Security HUD
  // ------------------------------------------------------------

  const [showViolationWarning, setShowViolationWarning] =
    useState(false);

  const [violationCount, setViolationCount] =
    useState(0);

  const [isFullscreenReady, setIsFullscreenReady] =
    useState(false);

  const MAX_VIOLATIONS = 3;

  useEffect(() => {
    if (attempt) {
      setViolationCount(attempt.violations || 0);
    }
  }, [attempt]);

  const fullscreenEnterTime = useRef<number>(0);

  const triggerViolation = useCallback(() => {
    if (
      !writes.current.active ||
      !attempt ||
      attempt.isCompleted ||
      !isFullscreenReady ||
      submitExam.isPending
    ) {
      return;
    }

    // Give browser a short grace period after entering fullscreen.
    if (
      Date.now() -
        fullscreenEnterTime.current <
      2000
    ) {
      return;
    }

    setViolationCount((prev) => {
      const newCount = prev + 1;

      if (newCount < MAX_VIOLATIONS) {
        setShowViolationWarning(true);
      }

      return newCount;
    });

    const coordinator = writes.current;
    reportViolation.mutate(
      {
        attemptId: attemptId as string,
        payload: {
          answers,
        },
      },
      {
        onSuccess: (data) => {
          if (writes.current !== coordinator || !coordinator.active) return;
          if (
            data.terminated &&
            data.resultId
          ) {
            writes.current.close();
            setSubmissionState('submitted');
            if (document.fullscreenElement) {
              document
                .exitFullscreen?.()
                .catch(() => {});
            }

            router.push(
              `/courses/exams/result/${data.resultId}`,
            );
          }
        },
        onError: (error) => {
          if (isSubmittedAttemptError(error)) stopSubmittedAttempt(coordinator);
        },
      },
    );
  }, [
    attempt,
    attemptId,
    stopSubmittedAttempt,
    reportViolation,
    isFullscreenReady,
    router,
    answers,
    submitExam.isPending,
  ]);

  useEffect(() => {
    if (submissionState !== 'idle' || attempt?.isCompleted) return;
    const handleVisibilityChange = () => {
      if (
        document.hidden &&
        attempt &&
        !attempt.isCompleted
      ) {
        triggerViolation();
      }
    };

    const handleBlur = () => {
      if (
        attempt &&
        !attempt.isCompleted
      ) {
        triggerViolation();
      }
    };

    const preventCopy = (e: Event) => {
      e.preventDefault();
    };

    const preventContextMenu = (e: Event) => {
      e.preventDefault();
    };

    const preventKeyboardShortcuts = (
      e: KeyboardEvent,
    ) => {
      if (
        (
          e.ctrlKey &&
          ['c', 'v', 'a', 'u', 'p'].includes(
            e.key.toLowerCase(),
          )
        ) ||
        (
          e.ctrlKey &&
          e.shiftKey &&
          e.key.toLowerCase() === 'i'
        ) ||
        e.key === 'F12'
      ) {
        e.preventDefault();
      }
    };

    const handleFullscreenChange = () => {
      if (
        writes.current.active &&
        !document.fullscreenElement &&
        attempt &&
        !attempt.isCompleted
      ) {
        triggerViolation();

        document.documentElement
          .requestFullscreen?.()
          .catch(() => {});
      }
    };

    window.addEventListener(
      'visibilitychange',
      handleVisibilityChange,
    );

    window.addEventListener(
      'blur',
      handleBlur,
    );

    document.addEventListener(
      'copy',
      preventCopy,
    );

    document.addEventListener(
      'cut',
      preventCopy,
    );

    document.addEventListener(
      'paste',
      preventCopy,
    );

    document.addEventListener(
      'contextmenu',
      preventContextMenu,
    );

    document.addEventListener(
      'keydown',
      preventKeyboardShortcuts,
    );

    document.addEventListener(
      'fullscreenchange',
      handleFullscreenChange,
    );

    return () => {
      window.removeEventListener(
        'visibilitychange',
        handleVisibilityChange,
      );

      window.removeEventListener(
        'blur',
        handleBlur,
      );

      document.removeEventListener(
        'copy',
        preventCopy,
      );

      document.removeEventListener(
        'cut',
        preventCopy,
      );

      document.removeEventListener(
        'paste',
        preventCopy,
      );

      document.removeEventListener(
        'contextmenu',
        preventContextMenu,
      );

      document.removeEventListener(
        'keydown',
        preventKeyboardShortcuts,
      );

      document.removeEventListener(
        'fullscreenchange',
        handleFullscreenChange,
      );

      if (document.fullscreenElement) {
        document
          .exitFullscreen?.()
          .catch(() => {});
      }
    };
  }, [
    attemptId,
    attempt,
    triggerViolation,
    isFullscreenReady,
    submissionState,
  ]);

  // ------------------------------------------------------------
  // 4. Local-first autosave
  // ------------------------------------------------------------

  const persistDraft = useCallback(
    (
      nextAnswers = answers,
      nextFlags = flaggedQuestions,
    ) => {
      if (!writes.current.active) return;
      try {
        window.localStorage.setItem(
          getDraftStorageKey(
            attemptId as string,
          ),
          JSON.stringify({
            answers: nextAnswers,
            flaggedQuestions: nextFlags,
            savedAt: Date.now(),
            deviceRecoveredAt: attempt?.deviceRecoveredAt,
          } satisfies LocalExamDraft),
        );
      } catch {
        // Local storage may be unavailable.
      }
    },
    [
      answers,
      attemptId,
      flaggedQuestions,
      attempt?.deviceRecoveredAt,
    ],
  );

  const syncAttempt = useCallback(() => {
    if (!attempt || attempt.isCompleted || !writes.current.active) {
      return;
    }

    persistDraft();

    if (!navigator.onLine) {
      setIsOnline(false);
      setSyncStatus('offline');
      return;
    }

    setIsOnline(true);
    setSyncStatus('saving');

    const coordinator = writes.current;
    const pending = coordinator.save(() => autosaveWrite({
        attemptId: attemptId as string,
        payload: {
          answers,
          flaggedQuestions,
        },
      }));
    if (!pending) return;
    pending.then(() => {
          if (!coordinator.active) return;
          const latestDraft = readLocalDraft(attemptId as string);
          // A save acknowledgement covers only its snapshot, not answers edited
          // while the request was travelling to the server.
          if (latestDraft && (JSON.stringify(latestDraft.answers) !== JSON.stringify(answers)
            || JSON.stringify(latestDraft.flaggedQuestions) !== JSON.stringify(flaggedQuestions))) return;
          window.localStorage.removeItem(
            getDraftStorageKey(
              attemptId as string,
            ),
          );

          setSyncStatus('saved');
        }, (error) => {
          if (writes.current !== coordinator) return;
          if (isSubmittedAttemptError(error)) { stopSubmittedAttempt(coordinator); return; }
          if (!coordinator.active) return;
          setSyncStatus('offline');
        });
  }, [
    answers,
    attempt,
    attemptId,
    autosaveWrite,
    stopSubmittedAttempt,
    flaggedQuestions,
    persistDraft,
  ]);

  useEffect(() => {
    if (!attempt || attempt.isCompleted || submissionState !== 'idle') {
      return;
    }

    persistDraft();

    const saveTimer = window.setTimeout(
      syncAttempt,
      1200,
    );

    return () => {
      window.clearTimeout(saveTimer);
    };
  }, [
    answers,
    attempt,
    flaggedQuestions,
    persistDraft,
    syncAttempt,
    submissionState,
  ]);

  useEffect(() => {
    if (submissionState !== 'idle') return;
    const goOffline = () => {
      setIsOnline(false);
      setSyncStatus('offline');
      persistDraft();
    };

    const goOnline = () => {
      setIsOnline(true);
      syncAttempt();
    };

    const saveBeforeExit = () => {
      persistDraft();
    };

    window.addEventListener(
      'offline',
      goOffline,
    );

    window.addEventListener(
      'online',
      goOnline,
    );

    window.addEventListener(
      'pagehide',
      saveBeforeExit,
    );

    const interval = window.setInterval(
      syncAttempt,
      45000,
    );

    return () => {
      window.removeEventListener(
        'offline',
        goOffline,
      );

      window.removeEventListener(
        'online',
        goOnline,
      );

      window.removeEventListener(
        'pagehide',
        saveBeforeExit,
      );

      window.clearInterval(interval);
    };
  }, [
    persistDraft,
    syncAttempt,
    submissionState,
  ]);

  // ------------------------------------------------------------
  // 5. Action Handlers
  // ------------------------------------------------------------

  const handleSelectAnswer = (
    questionId: string,
    value: string,
  ) => {
    if (!writes.current.active) return;
    setAnswers((prev) => ({
      ...prev,
      [questionId]: value,
    }));
  };

  const toggleFlag = (
    questionId: string,
  ) => {
    if (!writes.current.active) return;
    setFlaggedQuestions((prev) =>
      prev.includes(questionId)
        ? prev.filter(
            (id) => id !== questionId,
          )
        : [...prev, questionId],
    );
  };

  const handleFinalSubmission =
    useCallback(async () => {
      if (!attempt || !writes.current.active) return;

      if (!navigator.onLine) {
        persistDraft();

        setIsOnline(false);

        setSyncStatus(
          timeLeft === 0
            ? 'expired'
            : 'offline',
        );

        return;
      }

      // Persist the final snapshot before locking draft writers.
      persistDraft();
      const coordinator = writes.current;
      const ready = coordinator.beginSubmit();
      if (!ready) return;
      setSubmissionState('submitting');
      await ready;
      if (writes.current !== coordinator || !coordinator.submitting) return;

      const submissionAnswers =
        Object.entries(answers).map(
          ([id, val]) => ({
            questionId: id,
            selectedValue: val,
          }),
        );

      submitExam.mutate(
        {
          examId: (attempt.exam as any)._id,
          attemptId: attemptId as string,
          answers: submissionAnswers,
        },
        {
          onSuccess: (data) => {
            coordinator.close();
            setSubmissionState('submitted');
            window.localStorage.removeItem(
              getDraftStorageKey(
                attemptId as string,
              ),
            );

            if (document.fullscreenElement) {
              document
                .exitFullscreen?.()
                .catch(() => {});
            }

            router.push(
              `/courses/exams/result/${data._id}`,
            );
          },

          onError: (error: any) => {
            if (isSubmittedAttemptError(error)) { stopSubmittedAttempt(coordinator); return; }
            const message =
              error?.response?.data?.message;

            if (
              message ===
                'Exam time has expired' ||
              message ===
                'This attempt has already been submitted'
            ) {
              coordinator.close();
              setSubmissionState('submitted');
              if (document.fullscreenElement) {
                document
                  .exitFullscreen?.()
                  .catch(() => {});
              }

              void checkSubmissionReceipt();
            } else {
              if (!error?.response || error.response.status >= 500) {
                coordinator.uncertain();
                setSubmissionState('uncertain');
              } else {
                coordinator.resume();
                setSubmissionState('idle');
              }
              setSyncStatus(
                timeLeft === 0
                  ? 'expired'
                  : 'offline',
              );
            }
          },
        },
      );
    }, [
      answers,
      attempt,
      attemptId,
      persistDraft,
      router,
      submitExam,
      timeLeft,
      checkSubmissionReceipt,
      stopSubmittedAttempt,
    ]);

  const handleFinalSubmissionRef =
    useRef(handleFinalSubmission);

  useEffect(() => {
    handleFinalSubmissionRef.current =
      handleFinalSubmission;
  }, [handleFinalSubmission]);

  // ------------------------------------------------------------
  // 6. Tactical Timer Controller
  // ------------------------------------------------------------

  useEffect(() => {
    if (
      !attempt ||
      attempt.isCompleted ||
      submissionState !== 'idle' ||
      attemptExpiresAtRef.current === null
    ) {
      return;
    }

    let timerId: number | null = null;

    const updateTimer = () => {
      const expiresAt =
        attemptExpiresAtRef.current;

      if (expiresAt === null) {
        return;
      }

      const remainingSeconds = Math.max(
        0,
        Math.floor(
          (expiresAt - Date.now()) / 1000,
        ),
      );

      setTimeLeft(remainingSeconds);

      if (remainingSeconds === 0) {
        if (navigator.onLine) {
          handleFinalSubmissionRef.current();
        } else {
          persistDraft();
          setSyncStatus('expired');
          setIsOnline(false);
        }

        if (timerId !== null) {
          window.clearInterval(timerId);
        }
      }
    };

    updateTimer();

    timerId = window.setInterval(
      updateTimer,
      1000,
    );

    return () => {
      if (timerId !== null) {
        window.clearInterval(timerId);
      }
    };
  }, [attempt, persistDraft, submissionState]);

  // ------------------------------------------------------------
  // Loading
  // ------------------------------------------------------------

  if (isLoading) {
    return (
      <div className="h-screen bg-background flex flex-col items-center justify-center space-y-4">
        <Binary className="h-12 w-12 text-red-700 dark:text-red-500 animate-pulse" />

        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground dark:text-muted-foreground/50">
          Loading your exam...
        </p>
      </div>
    );
  }

  // ------------------------------------------------------------
  // Exam Not Found
  // ------------------------------------------------------------

  if (!attempt || !attempt.exam) {
    return (
      <div className="h-screen bg-background flex flex-col items-center justify-center space-y-4 text-center p-8">
        <ShieldAlert className="h-12 w-12 text-red-700 dark:text-red-500" />

        <h2 className="text-2xl font-black uppercase italic tracking-tighter text-foreground">
          Exam Not Found
        </h2>

        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground dark:text-muted-foreground/50 max-w-xs">
          The requested exam could not be loaded.
          Please verify your access.
        </p>

        <Button
          onClick={() =>
            router.push('/dashboard')
          }
          variant="outline"
          className="mt-4 border-border text-foreground font-black uppercase tracking-widest text-[9px]"
        >
          Return to Dashboard
        </Button>
      </div>
    );
  }

  if (submissionState === 'submitted' || submissionState === 'uncertain' || attempt.isCompleted) {
    return <main className="min-h-[70vh] flex items-center justify-center p-6">
      <section className="w-full max-w-md space-y-4 rounded-xl border bg-card p-6 text-center">
        <CloudCheck className="mx-auto h-10 w-10 text-muted-foreground"/>
        <h1 className="text-xl font-semibold">{submissionState === 'uncertain' ? 'Check submission status' : 'Exam attempt closed'}</h1>
        <p role="status" className="text-sm text-muted-foreground">{receiptMessage || 'Checking your submission. Your local draft is retained until a result is confirmed.'}</p>
        <Button disabled={receiptChecking} onClick={()=>void checkSubmissionReceipt()}>{receiptChecking?'Checking…':'Check result status'}</Button>
        <p className="text-xs text-muted-foreground">If a result is not recorded, contact the exam administrator. Do not start another attempt without approval.</p>
      </section>
    </main>;
  }

  const currentQuestion =
    attempt.exam.questions[
      currentQuestionIndex
    ];

  const answeredCount =
    Object.keys(answers).length;

  const unansweredCount = Math.max(
    0,
    attempt.exam.questions.length -
      answeredCount,
  );

  const progress =
    attempt.exam.questions.length > 0
      ? (answeredCount /
          attempt.exam.questions.length) *
        100
      : 0;

  const formatTime = (
    seconds: number,
  ) => {
    const mins = Math.floor(
      seconds / 60,
    );

    const secs = seconds % 60;

    return `${String(mins).padStart(
      2,
      '0',
    )}:${String(secs).padStart(2, '0')}`;
  };

  // ------------------------------------------------------------
  // Fullscreen Gate
  // ------------------------------------------------------------

  if (
    !isFullscreenReady &&
    !attempt.isCompleted
  ) {
    return (
      <div className="h-screen bg-background flex flex-col items-center justify-center text-center p-8">
        <div className="space-y-8 max-w-md">
          <div className="mx-auto w-20 h-20 rounded-full bg-red-500/10 border-2 border-red-500/30 flex items-center justify-center animate-pulse">
            <ShieldAlert className="h-10 w-10 text-red-700 dark:text-red-500" />
          </div>

          <div className="space-y-3">
            <h2 className="text-3xl font-black uppercase italic tracking-tighter text-foreground">
              Exam Rules
            </h2>

            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground dark:text-muted-foreground/50 leading-relaxed">
              This exam requires fullscreen mode for
              integrity monitoring. Copy, paste, and
              keyboard shortcuts will be disabled.
              Tab switching will trigger violation
              warnings.
            </p>
          </div>

          <div className="space-y-3 text-left bg-muted/40 dark:bg-white/[0.03] border border-border rounded-2xl p-6">
            <div className="flex items-center gap-3 text-[9px] font-black uppercase tracking-widest text-red-700 dark:text-red-400">
              <span className="w-2 h-2 rounded-full bg-red-500" />
              Fullscreen Mode Required
            </div>

            <div className="flex items-center gap-3 text-[9px] font-black uppercase tracking-widest text-amber-700 dark:text-amber-400">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              3-Strike Policy Active
            </div>

            <div className="flex items-center gap-3 text-[9px] font-black uppercase tracking-widest text-brand-700 dark:text-brand-400">
              <span className="w-2 h-2 rounded-full bg-brand-500" />
              Saved answers will resume after a refresh
            </div>
          </div>

          <button
            onClick={() => {
              fullscreenEnterTime.current =
                Date.now();

              document.documentElement
                .requestFullscreen?.()
                .then(() => {
                  setIsFullscreenReady(true);
                })
                .catch(() => {
                  // Mobile/unsupported browser.
                  setIsFullscreenReady(true);
                });
            }}
            className="w-full py-4 px-8 rounded-2xl bg-red-600 hover:bg-red-700 text-white text-[11px] font-black uppercase tracking-[0.3em] transition-all shadow-2xl shadow-red-500/20 hover:shadow-red-500/40"
          >
            ⚡{' '}
            {hasSavedDraft
              ? 'Resume Saved Exam'
              : 'Start Exam'}
          </button>

          <p className="text-[8px] font-bold text-muted-foreground dark:text-white/20 uppercase tracking-widest">
            Time: {attempt.exam.durationMinutes}{' '}
            Minutes • Questions:{' '}
            {attempt.exam.questions.length}
          </p>
        </div>
      </div>
    );
  }

  // ------------------------------------------------------------
  // Main Exam Interface
  // ------------------------------------------------------------

  return (
    <div
      className="h-screen bg-background text-foreground selection:bg-red-500/30 overflow-hidden flex flex-col font-sans select-none"
      style={{
        userSelect: 'none',
        WebkitUserSelect: 'none',
      }}
    >
      {/* ====================================================== */}
      {/* Violation Warning Modal */}
      {/* ====================================================== */}

      <AnimatePresence>
        {showViolationWarning && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-background/90 backdrop-blur-xl z-[200] flex items-center justify-center p-8"
          >
            <motion.div
              initial={{
                scale: 0.8,
                y: 20,
              }}
              animate={{
                scale: 1,
                y: 0,
              }}
              className="max-w-md w-full p-10 rounded-[3rem] border-2 border-red-500/50 bg-card shadow-[0_0_60px_rgba(220,38,38,0.3)] text-center space-y-6"
            >
              <div className="h-16 w-16 rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center justify-center mx-auto">
                <ShieldAlert className="h-8 w-8 text-red-700 dark:text-red-500 animate-pulse" />
              </div>

              <h2 className="text-3xl font-black uppercase italic tracking-tighter text-red-700 dark:text-red-500">
                Security Alert
              </h2>

              <p className="text-sm font-bold text-muted-foreground leading-relaxed">
                Unauthorized tab switch or screen exit
                detected. This incident has been reported.
                Your exam will be{' '}
                <span className="text-red-700 dark:text-red-500 font-black">
                  automatically submitted
                </span>{' '}
                after {MAX_VIOLATIONS} violations.
              </p>

              <div className="flex items-center justify-center gap-3 p-4 rounded-2xl bg-red-500/5 border border-red-500/10">
                <span className="text-[10px] font-black uppercase tracking-widest text-red-700 dark:text-red-500/60">
                  Violations:
                </span>

                <div className="flex gap-1.5">
                  {Array.from({
                    length: MAX_VIOLATIONS,
                  }).map((_, i) => (
                    <div
                      key={i}
                      className={cn(
                        'h-3 w-8 rounded-full transition-all',
                        i < violationCount
                          ? 'bg-red-500 shadow-[0_0_10px_rgba(220,38,38,0.5)]'
                          : 'bg-muted',
                      )}
                    />
                  ))}
                </div>

                <span className="text-xs font-black text-red-700 dark:text-red-500">
                  {violationCount}/
                  {MAX_VIOLATIONS}
                </span>
              </div>

              <Button
                onClick={() =>
                  setShowViolationWarning(false)
                }
                className="w-full h-14 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-black uppercase tracking-[0.3em] text-xs shadow-2xl"
              >
                I Understand
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ====================================================== */}
      {/* Submit Review Modal */}
      {/* ====================================================== */}

      <AnimatePresence>
        {showSubmitReview && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center bg-background/85 backdrop-blur-md p-3 sm:p-6"
          >
            <motion.div
              initial={{
                y: 30,
                opacity: 0,
              }}
              animate={{
                y: 0,
                opacity: 1,
              }}
              exit={{
                y: 30,
                opacity: 0,
              }}
              className="w-full max-w-md rounded-3xl border border-border bg-card p-5 sm:p-7 shadow-2xl space-y-5"
            >
              <div className="space-y-1">
                <h2 className="text-xl font-black tracking-tight">
                  Review before submitting
                </h2>

                <p className="text-sm text-muted-foreground">
                  Once submitted, you cannot change
                  your answers.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-center">
                  <p className="text-lg font-black text-emerald-700 dark:text-emerald-500">
                    {answeredCount}
                  </p>

                  <p className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground">
                    Answered
                  </p>
                </div>

                <div className="rounded-xl border border-amber-500/20 bg-amber-500/10 p-3 text-center">
                  <p className="text-lg font-black text-amber-700 dark:text-amber-500">
                    {unansweredCount}
                  </p>

                  <p className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground">
                    Unanswered
                  </p>
                </div>

                <div className="rounded-xl border border-orange-500/20 bg-orange-500/10 p-3 text-center">
                  <p className="text-lg font-black text-orange-700 dark:text-orange-500">
                    {flaggedQuestions.length}
                  </p>

                  <p className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground">
                    Flagged
                  </p>
                </div>
              </div>

              {unansweredCount > 0 && (
                <p className="rounded-xl bg-amber-500/10 px-3 py-2 text-xs text-amber-600 dark:text-amber-400">
                  You still have unanswered questions.
                  You can return and answer them first.
                </p>
              )}

              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() =>
                    setShowSubmitReview(false)
                  }
                  className="flex-1 h-11 rounded-xl"
                >
                  Continue exam
                </Button>

                <Button
                  onClick={() => {
                    setShowSubmitReview(false);
                    handleFinalSubmission();
                  }}
                  disabled={
                    submissionState !== 'idle' || submitExam.isPending
                  }
                  className="flex-1 h-11 rounded-xl bg-red-600 hover:bg-red-700"
                >
                  Submit now
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ====================================================== */}
      {/* Offline / Expired Banner */}
      {/* ====================================================== */}

      {(submissionState === 'uncertain' || submissionState === 'submitted') && (
        <div role="alert" className="shrink-0 bg-amber-500/15 px-4 py-3 text-center text-sm text-amber-700 dark:text-amber-400">
          {receiptMessage || (submissionState === 'submitted' ? 'Loading your confirmed result…' : 'Submission confirmation was lost. Your draft is kept on this device. Check the server status before continuing.')}
          <Button variant="outline" size="sm" className="ml-3" disabled={receiptChecking} onClick={() => void checkSubmissionReceipt()}>{receiptChecking ? 'Checking…' : 'Check submission status'}</Button>
        </div>
      )}

      {(!isOnline ||
        syncStatus === 'expired') && (
        <div
          className={cn(
            'shrink-0 px-4 py-2 text-center text-xs font-semibold',
            syncStatus === 'expired'
              ? 'bg-red-500/15 text-red-700 dark:text-red-400'
              : 'bg-amber-500/15 text-amber-700 dark:text-amber-400',
          )}
        >
          {syncStatus === 'expired'
            ? 'Time has expired. Your answers are saved on this device; reconnect to submit them for review.'
            : 'You are offline. Keep this page open—your answers are saved on this device and will sync when the connection returns.'}
        </div>
      )}

      {/* ====================================================== */}
      {/* STICKY TOP BAR */}
      {/* ====================================================== */}

      <header className="sticky top-0 z-[100] shrink-0 h-16 md:h-20 border-b border-border dark:border-border/50 bg-background/95 backdrop-blur-xl px-3 md:px-8 flex items-center justify-between">
        {/* Left */}
        <div className="flex items-center gap-2 md:gap-6 min-w-0">
          <div className="flex items-center gap-2 md:gap-3">
            <div className="h-8 w-8 md:h-10 md:w-10 rounded-lg md:rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center shrink-0">
              <Terminal className="h-4 w-4 md:h-5 md:w-5 text-red-700 dark:text-red-500" />
            </div>

            <div className="min-w-0">
              <h1 className="text-sm md:text-xl font-black uppercase italic tracking-tighter leading-none truncate max-w-[120px] xs:max-w-[180px] md:max-w-md">
                {attempt.exam.title}
              </h1>

              <div className="flex items-center gap-2 mt-0.5 md:mt-1">
                <Badge
                  variant="outline"
                  className="text-[6px] md:text-[7px] font-black tracking-widest border-red-500/20 text-red-700 dark:text-red-500 uppercase h-3.5 md:h-4 px-1"
                >
                  Active
                </Badge>

                {attempt.isPracticeAttempt && (
                  <Badge
                    variant="outline"
                    className="text-[6px] md:text-[7px] font-black tracking-widest border-blue-500/20 text-blue-700 dark:text-blue-500 bg-blue-500/10 uppercase h-3.5 md:h-4 px-1"
                  >
                    PRACTICE MODE
                  </Badge>
                )}

                <div
                  className={cn(
                    'flex items-center gap-1 text-[6px] md:text-[7px] font-black uppercase tracking-widest',
                    syncStatus === 'saved'
                      ? 'text-emerald-700 dark:text-emerald-500'
                      : syncStatus === 'saving'
                        ? 'text-brand-700 dark:text-brand-500 animate-pulse'
                        : 'text-amber-700 dark:text-amber-500',
                  )}
                >
                  {syncStatus === 'saved' ? (
                    <CloudCheck className="h-2 w-2 md:h-3 md:w-3" />
                  ) : syncStatus === 'saving' ? (
                    <Network className="h-2 w-2 md:h-3 md:w-3" />
                  ) : (
                    <WifiOff className="h-2 w-2 md:h-3 md:w-3" />
                  )}

                  <span className="hidden xs:inline">
                    {syncStatus === 'saved'
                      ? 'Saved'
                      : syncStatus === 'saving'
                        ? 'Saving'
                        : syncStatus === 'expired'
                          ? 'Time expired — reconnect'
                          : 'Offline — saved on device'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right */}
        <div className="flex items-center gap-3 md:gap-8">
          <div className="flex flex-col items-end">
            <span className="hidden xs:block text-[7px] md:text-[8px] font-black uppercase tracking-[0.3em] text-muted-foreground mb-0.5 md:mb-1">
              Time Remaining
            </span>

            <div
              className={cn(
                'flex items-center gap-1.5 md:gap-3 px-2 md:px-4 py-1.5 md:py-2 rounded-lg md:rounded-xl border transition-all',
                timeLeft !== null &&
                  timeLeft < 300 &&
                  timeLeft > 0
                  ? 'bg-red-500/10 border-red-500/40 text-red-700 dark:text-red-500 animate-pulse'
                  : 'bg-muted/50 border-border text-foreground',
              )}
            >
              <Timer className="h-3 w-3 md:h-4 md:w-4" />

              <span className="text-sm md:text-xl font-black tabular-nums tracking-tighter">
                {formatTime(timeLeft || 0)}
              </span>
            </div>
          </div>

          <Button
            onClick={() =>
              setShowSubmitReview(true)
            }
            disabled={submissionState !== 'idle' || submitExam.isPending}
            className="h-9 md:h-12 px-3 md:px-8 bg-red-600 hover:bg-red-700 text-white font-black uppercase tracking-[0.1em] md:tracking-[0.2em] rounded-lg md:rounded-xl text-[9px] md:text-xs shadow-2xl shadow-red-600/20"
          >
            {submitExam.isPending
              ? 'SUBMITTING...'
              : 'Submit'}
          </Button>
        </div>
      </header>

      {/* ====================================================== */}
      {/* MAIN EXAM AREA */}
      {/* ====================================================== */}

      <main className="flex-1 min-h-0 flex flex-col md:flex-row overflow-hidden">
        {/* ==================================================== */}
        {/* PDF + OMR MODE */}
        {/* ==================================================== */}

        {attempt.exam.examMode ===
        'pdf_omr' ? (
          <>
            {/* Mobile Tabs */}
            <div className="md:hidden flex border-b border-border dark:border-border/50 bg-background shrink-0">
              <button
                onClick={() =>
                  setMobileOmrTab('omr')
                }
                className={cn(
                  'flex-1 py-3 text-[9px] font-black uppercase tracking-[0.3em] transition-all flex items-center justify-center gap-2',
                  mobileOmrTab === 'omr'
                    ? 'text-red-700 dark:text-red-500 border-b-2 border-red-500 bg-red-500/5'
                    : 'text-muted-foreground dark:text-muted-foreground/50 border-b-2 border-transparent',
                )}
              >
                <Binary className="h-3 w-3" />
                OMR Sheet
              </button>

              <button
                onClick={() =>
                  setMobileOmrTab('pdf')
                }
                className={cn(
                  'flex-1 py-3 text-[9px] font-black uppercase tracking-[0.3em] transition-all flex items-center justify-center gap-2',
                  mobileOmrTab === 'pdf'
                    ? 'text-red-700 dark:text-red-500 border-b-2 border-red-500 bg-red-500/5'
                    : 'text-muted-foreground dark:text-muted-foreground/50 border-b-2 border-transparent',
                )}
              >
                <Target className="h-3 w-3" />
                Question Paper
              </button>
            </div>

            {/* PDF Viewer */}
            <div
              className={cn(
                'flex-1 min-h-0 overflow-y-auto relative border-r border-border dark:border-border/50 bg-muted/50 flex flex-col custom-scrollbar',
                mobileOmrTab !== 'pdf'
                  ? 'hidden md:flex'
                  : 'flex',
              )}
            >
              {attempt.exam.pdfUrl ? (
                <iframe
                  src={`${attempt.exam.pdfUrl}#toolbar=0`}
                  className="w-full h-full border-none flex-1 min-h-[100vh] md:min-h-0"
                  title="Exam Paper"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-muted-foreground dark:text-white/20 space-y-4 flex-1">
                  <Binary className="h-12 w-12 opacity-50" />

                  <span className="font-black uppercase tracking-widest text-xs">
                    Awaiting PDF Document
                  </span>
                </div>
              )}
            </div>

            {/* Digital OMR */}
            <aside
              className={cn(
                'w-full md:w-[400px] bg-background p-2 md:p-8 overflow-y-auto custom-scrollbar flex-col gap-4 md:gap-8 flex-1 md:flex-none min-h-0',
                mobileOmrTab !== 'omr'
                  ? 'hidden md:flex'
                  : 'flex',
              )}
            >
              <div className="space-y-4 md:space-y-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 md:gap-3">
                    <Binary className="h-3.5 w-3.5 md:h-4 md:w-4 text-red-700 dark:text-red-500" />

                    <h3 className="text-[9px] md:text-[10px] font-black uppercase tracking-[0.3em] md:tracking-[0.4em] text-muted-foreground">
                      OMR Sheet
                    </h3>
                  </div>

                  <span className="text-[9px] md:text-[10px] font-black uppercase tracking-[0.3em] md:tracking-[0.4em] text-muted-foreground dark:text-muted-foreground/50">
                    {Math.round(progress)}%
                  </span>
                </div>

                <div className="h-1 w-full bg-muted/50 rounded-full overflow-hidden md:hidden">
                  <div
                    className="h-full bg-gradient-to-r from-red-600 to-red-400 transition-all duration-500"
                    style={{
                      width: `${progress}%`,
                    }}
                  />
                </div>

                <div className="space-y-2 md:space-y-4">
                  {attempt.exam.questions.map(
                    (q: any, idx: number) => (
                      <div
                        key={q._id}
                        className={cn(
                          'p-1.5 md:p-4 rounded-xl md:rounded-2xl border transition-all',
                          answers[q._id]
                            ? 'border-red-500/30 bg-red-500/5 shadow-[0_0_20px_rgba(220,38,38,0.05)]'
                            : 'border-border dark:border-border/50 bg-muted/50',
                        )}
                      >
                        <div className="flex items-center justify-between gap-1.5 md:gap-4">
                          <span className="w-4 md:w-6 text-left text-[9px] md:text-[11px] font-black text-muted-foreground dark:text-muted-foreground/50 tracking-wider">
                            {String(
                              idx + 1,
                            ).padStart(
                              2,
                              '0',
                            )}
                            .
                          </span>

                          <div className="flex gap-1.5 md:gap-3 flex-1">
                            {q.options?.length >
                            0 ? (
                              q.options.map(
                                (
                                  option: string,
                                  optIdx: number,
                                ) => {
                                  const label =
                                    String.fromCharCode(
                                      65 +
                                        optIdx,
                                    );

                                  const actualOptionValue =
                                    option.trim()
                                      ? option
                                      : label;

                                  const isSelected =
                                    answers[
                                      q._id
                                    ] ===
                                    actualOptionValue;

                                  return (
                                    <button
                                      key={
                                        optIdx
                                      }
                                      onClick={() =>
                                        handleSelectAnswer(
                                          q._id,
                                          actualOptionValue,
                                        )
                                      }
                                      className={cn(
                                        'h-7 w-7 md:h-10 md:w-10 rounded-full border-2 flex items-center justify-center font-black text-[9px] md:text-xs transition-all active:scale-95',
                                        isSelected
                                          ? 'bg-red-600 border-red-600 text-white shadow-[0_0_15px_rgba(220,38,38,0.5)] scale-110'
                                          : 'border-border text-muted-foreground hover:border-foreground/30 hover:bg-muted/50',
                                      )}
                                    >
                                      {label}
                                    </button>
                                  );
                                },
                              )
                            ) : (
                              <input
                                type="text"
                                value={
                                  answers[
                                    q._id
                                  ] || ''
                                }
                                onChange={(e) =>
                                  handleSelectAnswer(
                                    q._id,
                                    e.target.value,
                                  )
                                }
                                placeholder="Type answer..."
                                className="flex-1 min-w-0 bg-muted/50 border border-border rounded-lg px-3 py-2 text-xs text-foreground"
                              />
                            )}
                          </div>

                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() =>
                              toggleFlag(
                                q._id,
                              )
                            }
                            className={cn(
                              'h-7 w-7 md:h-8 md:w-8 rounded-lg shrink-0',
                              flaggedQuestions.includes(
                                q._id,
                              )
                                ? 'text-orange-700 dark:text-orange-500 bg-orange-500/10'
                                : 'text-muted-foreground hover:text-foreground',
                            )}
                          >
                            <Flag
                              className={cn(
                                'h-3 w-3',
                                flaggedQuestions.includes(
                                  q._id,
                                ) &&
                                  'fill-current',
                              )}
                            />
                          </Button>
                        </div>
                      </div>
                    ),
                  )}
                </div>
              </div>

              {/* Mobile PDF Button */}
              {attempt.exam.pdfUrl && (
                <div className="md:hidden sticky bottom-0 pt-3 pb-1 bg-gradient-to-t from-background via-background to-transparent">
                  <button
                    onClick={() =>
                      setMobileOmrTab('pdf')
                    }
                    className="w-full py-3 rounded-xl bg-muted/50 border border-border text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground flex items-center justify-center gap-2 active:scale-[0.98] transition-all"
                  >
                    <Target className="h-3.5 w-3.5" />
                    View Question Paper
                  </button>
                </div>
              )}
            </aside>
          </>
        ) : (
          <>
            {/* ================================================= */}
            {/* STANDARD EXAM MODE */}
            {/* ================================================= */}

            {/* LEFT QUESTION PANEL */}

            <div className="flex-1 min-h-0 overflow-y-auto px-2 py-4 xs:px-4 xs:py-6 md:p-12 custom-scrollbar relative">
              <div className="max-w-4xl mx-auto space-y-6 md:space-y-12">
                {/* Progress */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] font-black uppercase tracking-[0.4em] text-muted-foreground dark:text-muted-foreground/50">
                      Question{' '}
                      {currentQuestionIndex + 1}{' '}
                      of{' '}
                      {attempt.exam.questions.length}
                    </span>

                    <span className="text-[9px] font-black uppercase tracking-[0.4em] text-muted-foreground dark:text-muted-foreground/50">
                      {Math.round(progress)}%
                      Completed
                    </span>
                  </div>

                  <div className="h-1.5 w-full bg-muted/50 rounded-full overflow-hidden">
                    <motion.div
                      initial={{
                        width: 0,
                      }}
                      animate={{
                        width: `${progress}%`,
                      }}
                      className="h-full bg-gradient-to-r from-red-600 to-red-400 shadow-[0_0_15px_rgba(220,38,38,0.5)]"
                    />
                  </div>
                </div>

                {/* Question */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={
                      currentQuestionIndex
                    }
                    initial={{
                      opacity: 0,
                      x: 20,
                    }}
                    animate={{
                      opacity: 1,
                      x: 0,
                    }}
                    exit={{
                      opacity: 0,
                      x: -20,
                    }}
                    className="space-y-10"
                  >
                    <div className="space-y-4">
                      <div className="flex items-center gap-4">
                        <div className="h-7 w-7 md:h-8 md:w-8 rounded-lg bg-muted/50 border border-border flex items-center justify-center text-[9px] md:text-[10px] font-black text-muted-foreground dark:text-muted-foreground/50">
                          Q
                          {currentQuestionIndex +
                            1}
                        </div>

                        <Badge className="bg-red-500/10 text-red-700 dark:text-red-500 text-[7px] md:text-[8px] font-black uppercase tracking-widest border-none">
                          {
                            currentQuestion?.marks
                          }{' '}
                          Marks Point
                        </Badge>
                      </div>

                      <h2 className="text-base xs:text-lg md:text-2xl font-black tracking-tight text-foreground leading-relaxed underline decoration-red-500/20 underline-offset-[8px] md:underline-offset-[12px] decoration-2 md:decoration-4">
                        <MathRenderer
                          content={
                            currentQuestion?.questionText ||
                            ''
                          }
                        />

                        {currentQuestion?.questionImageUrl && (
                          <div className="mt-4 border border-border rounded-xl overflow-hidden bg-background/50 p-2">
                            <img
                              src={
                                currentQuestion.questionImageUrl
                              }
                              alt="Question Illustration"
                              className="max-w-full max-h-[300px] object-contain mx-auto"
                            />
                          </div>
                        )}
                      </h2>
                    </div>

                    {/* Answers */}
                    <div className="grid gap-4">
                      {(currentQuestion?.type ===
                        'mcq' ||
                        currentQuestion?.type ===
                          'true_false') &&
                        currentQuestion?.options?.map(
                          (
                            option: string,
                            idx: number,
                          ) => (
                            <div
                              key={`${currentQuestion._id}-${idx}`}
                              onClick={() =>
                                handleSelectAnswer(
                                  currentQuestion._id,
                                  option,
                                )
                              }
                              className={cn(
                                'group relative p-3 xs:p-4 md:p-6 rounded-2xl md:rounded-[2rem] border transition-all cursor-pointer overflow-hidden',
                                answers[
                                  currentQuestion
                                    ._id
                                ] === option
                                  ? 'bg-red-600/10 border-red-600/50 shadow-2xl shadow-red-600/10'
                                  : 'bg-muted/50 border-border dark:border-border/50 hover:bg-white/[0.08] hover:border-border',
                              )}
                            >
                              <div className="flex items-center gap-3 md:gap-6 relative z-10">
                                <div
                                  className={cn(
                                    'h-6 w-6 md:h-10 md:w-10 rounded-full border-2 flex items-center justify-center font-black text-[9px] md:text-xs transition-all shrink-0',
                                    answers[
                                      currentQuestion
                                        ._id
                                    ] ===
                                      option
                                      ? 'bg-red-600 border-red-600 text-white shadow-[0_0_15px_rgba(220,38,38,0.5)]'
                                      : 'border-border text-muted-foreground group-hover:border-foreground/30',
                                  )}
                                >
                                  {String.fromCharCode(
                                    65 + idx,
                                  )}
                                </div>

                                <div
                                  className={cn(
                                    'flex items-center gap-3',
                                    answers[
                                      currentQuestion
                                        ._id
                                    ] ===
                                      option
                                      ? 'text-foreground'
                                      : 'text-muted-foreground group-hover:text-foreground/80',
                                  )}
                                >
                                  {currentQuestion
                                    .optionImageUrls?.[
                                    idx
                                  ] && (
                                    <img
                                      src={
                                        currentQuestion
                                          .optionImageUrls[
                                          idx
                                        ]
                                      }
                                      alt={`Option ${String.fromCharCode(
                                        65 +
                                          idx,
                                      )}`}
                                      className="max-h-12 md:max-h-16 object-contain rounded-md bg-white"
                                    />
                                  )}

                                  <span className="text-xs md:text-base font-semibold transition-all leading-relaxed">
                                    <MathRenderer
                                      content={
                                        option
                                      }
                                    />
                                  </span>
                                </div>
                              </div>

                              {answers[
                                currentQuestion
                                  ._id
                              ] === option && (
                                <motion.div
                                  layoutId="activeGlow"
                                  className="absolute inset-0 bg-gradient-to-r from-red-600/5 to-transparent pointer-events-none"
                                />
                              )}
                            </div>
                          ),
                        )}

                      {/* Subjective */}
                      {(currentQuestion?.type ===
                        'short_answer' ||
                        currentQuestion?.type ===
                          'essay') && (
                        <div className="space-y-4">
                          <textarea
                            value={
                              answers[
                                currentQuestion
                                  ._id
                              ] || ''
                            }
                            onChange={(e) =>
                              handleSelectAnswer(
                                currentQuestion._id,
                                e.target.value,
                              )
                            }
                            placeholder="Type your answer..."
                            className="w-full min-h-[300px] bg-muted/50 border border-border dark:border-border/50 rounded-[2.5rem] p-8 text-foreground font-bold text-sm tracking-wide focus:outline-none focus:border-red-500/40 focus:bg-white/[0.04] transition-all custom-scrollbar placeholder:text-muted-foreground dark:placeholder:text-white/10"
                          />

                          <div className="flex items-center gap-3 px-4">
                            <Terminal className="h-3 w-3 text-red-700 dark:text-red-500/40" />

                            <span className="text-[8px] font-black uppercase tracking-widest text-muted-foreground dark:text-white/20">
                              Status: Character count{' '}
                              {answers[
                                currentQuestion
                                  ._id
                              ]?.length || 0}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  </motion.div>
                </AnimatePresence>

                {/* Navigation */}
                <div className="flex items-center justify-between pt-8 md:pt-12 border-t border-border dark:border-border/50">
                  <Button
                    variant="ghost"
                    onClick={() =>
                      setCurrentQuestionIndex(
                        (prev) =>
                          Math.max(
                            0,
                            prev - 1,
                          ),
                      )
                    }
                    disabled={
                      currentQuestionIndex === 0
                    }
                    className="h-12 md:h-14 px-4 md:px-8 rounded-xl md:rounded-2xl text-muted-foreground dark:text-muted-foreground/50 hover:text-foreground font-black uppercase tracking-widest text-[8px] md:text-[10px]"
                  >
                    <ChevronLeft className="mr-1 md:mr-2 h-3 w-3 md:h-4 md:w-4" />
                    <span className="hidden xs:inline">
                      Back
                    </span>
                  </Button>

                  <div className="flex items-center gap-2 md:gap-4">
                    <Button
                      variant="outline"
                      onClick={() =>
                        toggleFlag(
                          currentQuestion?._id,
                        )
                      }
                      className={cn(
                        'h-12 w-12 md:h-14 md:w-14 rounded-xl md:rounded-2xl border-border transition-all',
                        currentQuestion &&
                          flaggedQuestions.includes(
                            currentQuestion._id,
                          )
                          ? 'bg-orange-500/20 border-orange-500/50 text-orange-700 dark:text-orange-500 shadow-xl shadow-orange-500/10'
                          : 'bg-muted/50 text-muted-foreground dark:text-muted-foreground/50 hover:text-foreground',
                      )}
                    >
                      <Flag
                        className={cn(
                          'h-4 w-4 md:h-5 md:w-5',
                          currentQuestion &&
                            flaggedQuestions.includes(
                              currentQuestion._id,
                            ) &&
                            'fill-current',
                        )}
                      />
                    </Button>

                    <Button
                      onClick={() =>
                        setCurrentQuestionIndex(
                          (prev) =>
                            Math.min(
                              attempt.exam
                                .questions
                                .length - 1,
                              prev + 1,
                            ),
                        )
                      }
                      disabled={
                        currentQuestionIndex ===
                        attempt.exam.questions
                          .length -
                          1
                      }
                      className="h-12 md:h-14 px-6 md:px-12 bg-white hover:bg-white/90 text-black font-black uppercase tracking-[0.1em] md:tracking-[0.2em] rounded-xl md:rounded-2xl text-[8px] md:text-[10px] shadow-2xl"
                    >
                      <span>Next</span>
                      <ChevronRight className="ml-1 md:ml-2 h-3 w-3 md:h-4 md:w-4" />
                    </Button>
                  </div>
                </div>

                {/* Mobile Question Navigator */}
                <div className="lg:hidden pt-8 border-t border-border dark:border-border/50 space-y-6 pb-8">
                  <div className="flex items-center gap-3">
                    <Zap className="h-4 w-4 text-red-700 dark:text-red-500" />

                    <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground">
                      Question Navigator
                    </h3>
                  </div>

                  <div className="grid grid-cols-5 xs:grid-cols-6 sm:grid-cols-8 gap-2">
                    {attempt.exam.questions.map(
                      (
                        q: any,
                        idx: number,
                      ) => (
                        <div
                          key={q._id}
                          onClick={() =>
                            setCurrentQuestionIndex(
                              idx,
                            )
                          }
                          className={cn(
                            'h-10 w-full rounded-xl border flex items-center justify-center cursor-pointer transition-all relative overflow-hidden',
                            currentQuestionIndex ===
                              idx
                              ? 'border-red-500 shadow-[0_0_15px_rgba(220,38,38,0.2)]'
                              : 'border-border dark:border-border/50',
                            answers[q._id]
                              ? 'bg-red-500/10'
                              : 'bg-muted/50',
                            flaggedQuestions.includes(
                              q._id,
                            ) &&
                              'border-orange-500/50 bg-orange-500/10',
                          )}
                        >
                          <span
                            className={cn(
                              'text-[9px] font-black uppercase tracking-widest',
                              currentQuestionIndex ===
                                idx
                                ? 'text-red-700 dark:text-red-500'
                                : answers[q._id]
                                  ? 'text-muted-foreground'
                                  : 'text-muted-foreground dark:text-muted-foreground/30',
                            )}
                          >
                            {String(
                              idx + 1,
                            ).padStart(
                              2,
                              '0',
                            )}
                          </span>

                          {answers[q._id] &&
                            !flaggedQuestions.includes(
                              q._id,
                            ) && (
                              <div className="absolute top-1 right-1 h-1.5 w-1.5 bg-red-500 rounded-full" />
                            )}

                          {flaggedQuestions.includes(
                            q._id,
                          ) && (
                            <div className="absolute top-1 right-1 h-1.5 w-1.5 bg-orange-500 rounded-full" />
                          )}
                        </div>
                      ),
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* ================================================= */}
            {/* DESKTOP RIGHT NAVIGATOR */}
            {/* ================================================= */}

            <aside className="hidden lg:flex w-96 border-l border-border dark:border-border/50 bg-background p-8 flex-col gap-8 min-h-0 overflow-y-auto custom-scrollbar">
              <div className="space-y-6">
                <div className="flex items-center gap-3">
                  <Zap className="h-4 w-4 text-red-700 dark:text-red-500" />

                  <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground">
                    Question Navigator
                  </h3>
                </div>

                <div className="grid grid-cols-5 gap-3">
                  {attempt.exam.questions.map(
                    (
                      q: any,
                      idx: number,
                    ) => (
                      <div
                        key={q._id}
                        onClick={() =>
                          setCurrentQuestionIndex(
                            idx,
                          )
                        }
                        className={cn(
                          'h-12 w-full rounded-xl border flex items-center justify-center cursor-pointer transition-all relative overflow-hidden',
                          currentQuestionIndex ===
                            idx
                            ? 'border-red-500 shadow-[0_0_15px_rgba(220,38,38,0.2)]'
                            : 'border-border dark:border-border/50',
                          answers[q._id]
                            ? 'bg-red-500/10'
                            : 'bg-muted/50',
                          flaggedQuestions.includes(
                            q._id,
                          ) &&
                            'border-orange-500/50 bg-orange-500/10',
                        )}
                      >
                        <span
                          className={cn(
                            'text-[9px] font-black uppercase tracking-widest',
                            currentQuestionIndex ===
                              idx
                              ? 'text-red-700 dark:text-red-500'
                              : answers[q._id]
                                ? 'text-muted-foreground'
                                : 'text-muted-foreground dark:text-muted-foreground/30',
                          )}
                        >
                          {String(
                            idx + 1,
                          ).padStart(
                            2,
                            '0',
                          )}
                        </span>

                        {answers[q._id] &&
                          !flaggedQuestions.includes(
                            q._id,
                          ) && (
                            <div className="absolute top-0 right-0 h-1.5 w-1.5 bg-red-500 rounded-full translate-x-1/2 -translate-y-1/2" />
                          )}

                        {flaggedQuestions.includes(
                          q._id,
                        ) && (
                          <div className="absolute top-0 right-0 h-1.5 w-1.5 bg-orange-500 rounded-full translate-x-1/2 -translate-y-1/2" />
                        )}
                      </div>
                    ),
                  )}
                </div>
              </div>

              <div className="mt-auto space-y-4">
                <div className="p-6 rounded-2xl bg-muted/50 border border-border dark:border-border/50 space-y-4">
                  <div className="flex items-center gap-2">
                    <ShieldAlert className="h-4 w-4 text-red-700 dark:text-red-500" />

                    <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">
                      Exam Rules & Warnings
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-[8px] font-bold uppercase tracking-widest text-muted-foreground">
                      Violations
                    </span>

                    <span className="text-[10px] font-black text-red-700 dark:text-red-500">
                      {violationCount}/3
                    </span>
                  </div>

                  <div className="h-1 w-full bg-muted/50 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-red-500 transition-all duration-500"
                      style={{
                        width: `${Math.min(
                          100,
                          (violationCount / 3) *
                            100,
                        )}%`,
                      }}
                    />
                  </div>
                </div>

                <div className="p-6 rounded-2xl bg-muted/50 border border-border dark:border-border/50 flex items-center gap-4">
                  <Activity className="h-5 w-5 text-blue-700 dark:text-blue-500" />

                  <div>
                    <span className="text-[8px] font-black uppercase tracking-widest text-muted-foreground block">
                      System Status
                    </span>

                    <span className="text-[10px] font-black uppercase tracking-widest text-foreground">
                      All Systems Normal
                    </span>
                  </div>
                </div>
              </div>
            </aside>
          </>
        )}
      </main>
    </div>
  );
}
