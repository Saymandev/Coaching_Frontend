'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ChevronLeft, ChevronRight, Clock, List, Loader2, X } from 'lucide-react';
import { MathRenderer } from '@/components/ui/math-renderer';
import { practiceError, practiceService } from '@/services/practice-service';
import type { PracticeAttempt, PracticeQuestion } from '@/types/practice';

type Draft = { answers: Record<string, number>; revision: number };
const buttonClass = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border px-4 text-sm font-semibold disabled:opacity-40';
const draftKey = (id: string) => `self-practice:${id}`;

function QuestionContent({ question }: { question: PracticeQuestion }) {
  return <div className="min-w-0 space-y-3 overflow-x-auto"><div className="break-words text-base sm:text-lg"><MathRenderer content={question.questionText} /></div>{question.questionImageUrl && <img src={question.questionImageUrl} alt="Question diagram" className="max-h-80 max-w-full rounded-lg object-contain" />}</div>;
}

export default function SelfPracticePage() {
  const { attemptId } = useParams<{ attemptId: string }>();
  const [attempt, setAttempt] = useState<PracticeAttempt | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [activeQuestion, setActiveQuestion] = useState(0);
  const [remaining, setRemaining] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saveStatus, setSaveStatus] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [reload, setReload] = useState(0);
  const draft = useRef<Draft>({ answers: {}, revision: 0 });
  const deadline = useRef(0);
  const current = useRef<PracticeAttempt | null>(null);
  const queue = useRef<Promise<void>>(Promise.resolve());
  const savedRevision = useRef(-1);
  const submittingRef = useRef(false);
  const loadedId = useRef('');
  const nextAutoSubmit = useRef(0);
  const questionList = useRef<HTMLDialogElement>(null);
  const questionPanel = useRef<HTMLElement>(null);

  const persist = useCallback(() => {
    try { localStorage.setItem(draftKey(attemptId), JSON.stringify(draft.current)); } catch { /* Server autosave still works without local storage. */ }
  }, [attemptId]);

  const save = useCallback(() => {
    const id = attemptId;
    const snapshot = { ...draft.current, answers: { ...draft.current.answers } };
    queue.current = queue.current.then(async () => {
      if (loadedId.current !== id || submittingRef.current || current.current?.submittedAt || performance.now() >= deadline.current || snapshot.revision <= savedRevision.current) return;
      if (!navigator.onLine) { setSaveStatus('Offline — answers saved on this device. Reconnect before time ends.'); return; }
      setSaveStatus('Saving…');
      try {
        await practiceService.save(id, snapshot.answers, snapshot.revision);
        if (loadedId.current !== id) return;
        savedRevision.current = snapshot.revision;
        setSaveStatus('Answers saved');
      } catch { if (loadedId.current === id) setSaveStatus('Not synced yet — retrying. Keep this page open.'); }
    });
  }, [attemptId]);

  useEffect(() => {
    let active = true;
    setLoading(true); setError(''); setAttempt(null); current.current = null; loadedId.current = '';
    setActiveQuestion(0); setSaveStatus(''); nextAutoSubmit.current = 0;
    practiceService.get(attemptId).then((data) => {
      if (!active) return;
      current.current = data; loadedId.current = attemptId; setAttempt(data);
      let next: Draft = { answers: data.answers, revision: Math.max(0, data.revision) };
      if (!data.submittedAt) {
        try {
          const local = JSON.parse(localStorage.getItem(draftKey(attemptId)) || 'null') as Draft | null;
          if (local && Number.isSafeInteger(local.revision) && local.revision > data.revision && local.answers && typeof local.answers === 'object' && !Array.isArray(local.answers)) {
            const byId = new Map(data.questions.map((q) => [q.id, q]));
            const valid = Object.entries(local.answers).every(([id, index]) => Number.isInteger(index) && index >= 0 && index < (byId.get(id)?.options.length || 0));
            if (valid) next = local;
          }
        } catch { /* Ignore an unreadable local draft. */ }
      } else { try { localStorage.removeItem(draftKey(attemptId)); } catch {} }
      draft.current = next; savedRevision.current = data.revision; setAnswers(next.answers);
      deadline.current = performance.now() + Math.max(0, new Date(data.expiresAt).getTime() - new Date(data.serverNow).getTime());
      setRemaining(Math.max(0, Math.ceil((deadline.current - performance.now()) / 1000)));
      if (!data.submittedAt && next.revision > data.revision) save();
    }).catch((err: unknown) => { if (active) setError(practiceError(err)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; loadedId.current = ''; };
  }, [attemptId, reload, save]);

  const submit = useCallback(async () => {
    if (!current.current || current.current.submittedAt || submittingRef.current) return;
    submittingRef.current = true; setSubmitting(true); setError(''); setConfirming(false); persist();
    try {
      // Let a save already in flight complete before submitting the final draft.
      await queue.current;
      const data = await practiceService.submit(attemptId, draft.current.answers, draft.current.revision);
      if (loadedId.current !== attemptId) return;
      current.current = data; setAttempt(data); setAnswers(data.answers);
      try { localStorage.removeItem(draftKey(attemptId)); } catch {}
      setSaveStatus('');
    } catch (err) { setError(practiceError(err)); }
    finally { submittingRef.current = false; setSubmitting(false); }
  }, [attemptId, persist]);

  useEffect(() => {
    if (!attempt || attempt.submittedAt) return;
    const tick = () => {
      const seconds = Math.max(0, Math.ceil((deadline.current - performance.now()) / 1000));
      setRemaining(seconds);
      if (!seconds && navigator.onLine && performance.now() >= nextAutoSubmit.current) {
        nextAutoSubmit.current = performance.now() + 10000;
        void submit();
      }
    };
    const timer = setInterval(tick, 1000);
    const retry = setInterval(save, 5000);
    const online = () => { if (performance.now() >= deadline.current) void submit(); else save(); };
    window.addEventListener('online', online);
    tick();
    return () => { clearInterval(timer); clearInterval(retry); window.removeEventListener('online', online); };
  }, [attempt, save, submit]);

  useEffect(() => {
    if (!attempt || attempt.submittedAt) return;
    const beforeUnload = (event: BeforeUnloadEvent) => { persist(); event.preventDefault(); event.returnValue = ''; };
    window.addEventListener('beforeunload', beforeUnload);
    return () => window.removeEventListener('beforeunload', beforeUnload);
  }, [attempt, persist]);

  function choose(id: string, index?: number) {
    if (!current.current || current.current.submittedAt || submittingRef.current || performance.now() >= deadline.current) return;
    const next = { ...draft.current.answers };
    if (index === undefined) delete next[id]; else next[id] = index;
    draft.current = { answers: next, revision: Math.max(draft.current.revision + 1, Date.now()) };
    setAnswers(next); persist(); save();
  }

  function navigateToQuestion(index: number) {
    setActiveQuestion(index);
    questionList.current?.close();
    requestAnimationFrame(() => {
      questionPanel.current?.focus({ preventScroll: true });
      questionPanel.current?.scrollIntoView({ block: 'start' });
    });
  }

  if (loading) return <div className="flex min-h-60 items-center justify-center gap-2"><Loader2 className="animate-spin" /> Loading practice…</div>;
  if (!attempt) return <div className="space-y-4"><p role="alert" className="text-red-700 dark:text-red-500">{error}</p><button className={buttonClass} onClick={() => setReload((n) => n + 1)}>Retry</button><Link className={`${buttonClass} ml-3`} href="/courses/practice">Back to practice</Link></div>;

  const complete = Boolean(attempt.submittedAt);
  const question = attempt.questions[activeQuestion];
  const summary = attempt.summary;

  return <div className="mx-auto max-w-5xl space-y-5 pb-8">
    <header className="flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0"><Link href="/courses/practice" onClick={() => { if (!complete) persist(); }} className="inline-flex min-h-10 items-center gap-1 text-sm text-muted-foreground"><ChevronLeft size={16} /> Practice exams</Link><h1 className="text-2xl font-bold">{complete ? 'Your practice result' : 'Your practice exam'}</h1><p className="mt-1 break-words text-xs text-muted-foreground">{attempt.sourceTitles.join(' + ')}</p></div>
      {!complete && <div role="timer" aria-label="Time remaining" className={`flex items-center gap-2 rounded-xl border px-4 py-3 font-mono text-lg ${remaining < 60 ? 'border-red-500 text-red-700 dark:text-red-500' : 'border-border'}`}><Clock size={18} />{Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, '0')}</div>}
    </header>
    {error && <p role="alert" className="rounded-xl border border-red-500/30 p-3 text-sm text-red-700 dark:text-red-500">{error}{!complete && <button className="ml-2 underline" disabled={submitting} onClick={() => void submit()}>Retry submit</button>}</p>}
    {complete && summary && <section className="space-y-4 rounded-2xl border border-brand-500/30 bg-brand-500/5 p-5"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-semibold">Score: {summary.score} / {summary.total}</h2><span className="text-sm capitalize">{attempt.mode} practice</span></div><div className="grid grid-cols-3 gap-3 text-center">{[['Correct', summary.correct], ['Wrong', summary.wrong], ['Skipped', summary.skipped]].map(([label, value]) => <div key={label} className="rounded-xl bg-background p-3"><p className="text-2xl font-bold">{value}</p><p className="text-xs text-muted-foreground">{label}</p></div>)}</div><p className="text-sm text-muted-foreground">This is your personal practice score. Your official result and rank are unchanged.</p><Link className={buttonClass} href="/courses/practice">Create another practice</Link></section>}
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p aria-live="polite" className="min-w-0 flex-1 text-xs text-muted-foreground">{Object.keys(answers).length} / {attempt.questions.length} answered{!complete && ` · ${saveStatus || 'Select an option to answer'}`}</p>
      <button className={`${buttonClass} shrink-0`} aria-haspopup="dialog" onClick={() => questionList.current?.showModal()}><List size={16} /> Question list</button>
    </div>
    <dialog ref={questionList} aria-labelledby="question-list-title" onClick={(event) => { if (event.target === event.currentTarget) questionList.current?.close(); }} className="fixed left-1/2 top-1/2 m-0 w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-border bg-card p-0 text-foreground backdrop:bg-black/60">
      <div className="flex max-h-[85dvh] flex-col">
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-border p-4"><div><h2 id="question-list-title" className="font-semibold">Question list</h2><p className="mt-1 text-xs text-muted-foreground">{Object.keys(answers).length} answered · {attempt.questions.length - Object.keys(answers).length} unanswered</p></div><button aria-label="Close question list" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border" onClick={() => questionList.current?.close()}><X size={18} /></button></div>
        <nav aria-label="Question navigation" className="grid min-h-0 grid-cols-5 gap-2 overflow-y-auto overscroll-contain p-4 sm:grid-cols-8">{attempt.questions.map((q, index) => {
          const answered = answers[q.id] !== undefined;
          return <button key={q.id} aria-label={`Question ${index + 1}${answered ? ', answered' : ', unanswered'}`} aria-current={index === activeQuestion ? 'step' : undefined} onClick={() => navigateToQuestion(index)} className={`h-11 min-w-0 rounded-lg border px-2 text-sm ${index === activeQuestion ? 'border-brand-500 ring-2 ring-brand-500/20' : 'border-border'} ${answered ? 'bg-brand-500/15' : 'bg-card'}`}>{index + 1}</button>;
        })}</nav>
      </div>
    </dialog>
    {question && <section ref={questionPanel} tabIndex={-1} className="min-w-0 scroll-mt-24 space-y-5 rounded-2xl border border-border bg-card p-4 outline-none sm:p-6">
      <div className="flex items-center justify-between gap-2"><h2 className="text-sm font-semibold">Question {activeQuestion + 1} of {attempt.questions.length}</h2><span className="text-xs capitalize text-muted-foreground">{question.difficulty}</span></div>
      <QuestionContent question={question} />
      <div role="group" aria-label="Answer options" className="space-y-3">{question.options.map((option, index) => {
        const selected = answers[question.id] === index;
        const correct = complete && question.correctIndex === index;
        return <button key={index} disabled={complete || submitting || remaining === 0} aria-pressed={selected} onClick={() => choose(question.id, index)} className={`flex min-h-14 w-full min-w-0 items-start gap-3 rounded-xl border p-3 text-left disabled:cursor-default ${correct ? 'border-emerald-500 bg-emerald-500/10' : complete && selected ? 'border-red-500 bg-red-500/10' : selected ? 'border-brand-500 bg-brand-500/10' : 'border-border'}`}><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted text-sm font-semibold">{String.fromCharCode(65 + index)}</span><span className="min-w-0 flex-1 space-y-2 overflow-x-auto break-words text-sm"><MathRenderer content={option} />{question.optionImageUrls[index] && <img src={question.optionImageUrls[index]} alt={`Option ${String.fromCharCode(65 + index)} diagram`} className="max-h-48 max-w-full object-contain" />}{complete && (correct || selected) && <span className="block text-xs font-semibold">{correct ? 'Correct answer' : 'Your answer'}{correct && selected ? ' · Your answer' : ''}</span>}</span></button>;
      })}</div>
      {!complete && <button className="min-h-10 text-sm text-muted-foreground underline" disabled={submitting || remaining === 0 || answers[question.id] === undefined} onClick={() => choose(question.id)}>Clear answer</button>}
      {complete && <div className="space-y-3 rounded-xl bg-muted/50 p-4"><p className="text-sm font-semibold">{answers[question.id] === undefined ? 'You skipped this question.' : answers[question.id] === question.correctIndex ? 'Your answer is correct.' : 'Your answer is incorrect.'}</p>{question.explanation ? <div className="overflow-x-auto break-words text-sm"><MathRenderer content={question.explanation} /></div> : <p className="text-xs text-muted-foreground">No explanation is available for this question.</p>}{question.explanationImageUrl && <img src={question.explanationImageUrl} alt="Answer explanation" className="max-h-80 max-w-full object-contain" />}</div>}
      <div className="flex justify-between gap-2"><button className={buttonClass} disabled={activeQuestion === 0} onClick={() => navigateToQuestion(activeQuestion - 1)}><ChevronLeft size={16} /> Previous</button><button className={buttonClass} disabled={activeQuestion >= attempt.questions.length - 1} onClick={() => navigateToQuestion(activeQuestion + 1)}>Next <ChevronRight size={16} /></button></div>
    </section>}
    {!complete && <div className="rounded-2xl border border-border bg-card p-4">{confirming ? <div className="space-y-3"><p className="text-sm">Submit now? {attempt.questions.length - Object.keys(answers).length} questions are unanswered.</p><div className="flex flex-wrap gap-3"><button className={`${buttonClass} border-brand-500 bg-brand-500 text-black`} onClick={() => void submit()} disabled={submitting}>Confirm submit</button><button className={buttonClass} onClick={() => setConfirming(false)}>Keep practising</button></div></div> : <button className={`${buttonClass} w-full border-brand-500 bg-brand-500 text-black sm:w-auto`} disabled={submitting} onClick={() => remaining === 0 ? void submit() : setConfirming(true)}>{submitting && <Loader2 size={16} className="animate-spin" />}{submitting ? 'Submitting…' : remaining === 0 ? 'Time ended — submit saved answers' : 'Submit practice'}</button>}</div>}
  </div>;
}
