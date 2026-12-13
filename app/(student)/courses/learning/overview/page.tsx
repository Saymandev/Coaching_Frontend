'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, Bookmark, CalendarCheck, Target, RefreshCw } from 'lucide-react';
import { personalLearningEnabled, personalLearningService } from '@/services/personal-learning-service';
import type { ReviewPage, SavedQuestion } from '@/services/personal-learning-service';
import { practiceService, practiceError } from '@/services/practice-service';
import type { PracticeHistory } from '@/types/practice';

type Load<T> = { state: 'loading' } | { state: 'error'; message: string } | { state: 'ready'; value: T };
const actions = [
  { title: 'Mistake notebook', description: 'Review incorrect and skipped answers from published exams.', href: '/courses/learning', icon: BookOpen },
  { title: 'Saved questions', description: 'Keep important questions and practise your own selection.', href: '/courses/learning/saved', icon: Bookmark },
  { title: 'Revision center', description: 'Review due questions and follow your mastery progress.', href: '/courses/learning/revision', icon: CalendarCheck },
  { title: 'Practice exams', description: 'Create a practice exam or return to an existing attempt.', href: '/courses/practice', icon: Target },
];
const button = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-medium hover:bg-muted';

function SectionError({ message }: { message: string }) {
  return <p role="alert" className="rounded-lg border border-border p-3 text-sm text-destructive">{message}</p>;
}
function Stat({ label, value }: { label: string; value: number | string }) {
  return <div className="min-w-0 rounded-xl border border-border bg-card p-3 sm:p-4"><p className="text-2xl font-bold tabular-nums">{value}</p><p className="mt-1 text-xs text-muted-foreground">{label}</p></div>;
}
function OverviewContent() {
  const [latest, setLatest] = useState<Load<ReviewPage | null>>({ state: 'loading' });
  const [saved, setSaved] = useState<Load<{ data: SavedQuestion[]; hasMore: boolean }>>({ state: 'loading' });
  const [history, setHistory] = useState<Load<PracticeHistory[]>>({ state: 'loading' });
  const [now, setNow] = useState(0);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLatest({ state: 'loading' }); setSaved({ state: 'loading' }); setHistory({ state: 'loading' });
    const signal = controller.signal;
    personalLearningService.sources(1, signal).then(async result => {
      if (signal.aborted) return;
      const source = result.data[0];
      const review = source ? await personalLearningService.review(source.id, 1, 'mistakes', signal) : null;
      if (!signal.aborted) setLatest({ state: 'ready', value: review });
    }).catch(error => { if (!signal.aborted) setLatest({ state: 'error', message: practiceError(error) }); });
    personalLearningService.savedQuestions(1, signal).then(result => {
      if (!signal.aborted) { setSaved({ state: 'ready', value: result }); setNow(Date.now()); }
    }).catch(error => { if (!signal.aborted) setSaved({ state: 'error', message: practiceError(error) }); });
    practiceService.history(1).then(result => {
      if (!signal.aborted) setHistory({ state: 'ready', value: result.data });
    }).catch(error => { if (!signal.aborted) setHistory({ state: 'error', message: practiceError(error) }); });
    return () => controller.abort();
  }, [reload]);

  const rows = saved.state === 'ready' ? saved.value.data : [];
  const eligible = rows.filter(row => row.question);
  const due = eligible.filter(row => !row.revision.pending && !row.revision.mastered && (!row.revision.dueAt || new Date(row.revision.dueAt).getTime() <= now)).length;
  const pending = eligible.filter(row => row.revision.pending).length;
  const mastered = eligible.filter(row => !row.revision.pending && row.revision.mastered).length;
  const recent = history.state === 'ready' ? history.value : [];
  const completed = recent.filter(row => row.submittedAt && row.summary && row.summary.total > 0);
  const totals = completed.reduce((sum, row) => ({ correct: sum.correct + (row.summary?.correct || 0), total: sum.total + (row.summary?.total || 0) }), { correct: 0, total: 0 });
  const score = totals.total ? Math.round(totals.correct / totals.total * 100) + '%' : '—';

  return <div className="mx-auto max-w-6xl space-y-5 sm:space-y-6">
    <header className="flex flex-wrap items-start justify-between gap-3">
      <div><p className="text-sm font-medium text-brand-700 dark:text-brand-400">Personal learning</p><h1 className="mt-1 text-2xl font-bold sm:text-3xl">My learning</h1><p className="mt-2 text-sm text-muted-foreground">Your practice and revision progress.</p></div>
      <button className={button} onClick={() => setReload(n => n + 1)}><RefreshCw size={16}/> Refresh</button>
    </header>
    <section className="grid grid-cols-2 gap-2 lg:grid-cols-4" aria-label="Learning shortcuts">
      {actions.map(({ title, description, href, icon: Icon }) => <Link key={href} href={href} className="group flex min-w-0 flex-col gap-2 rounded-xl border border-border bg-card p-3 sm:p-4 transition-colors hover:border-brand-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"><Icon size={22} className="text-brand-700 dark:text-brand-400"/><h2 className="font-semibold">{title}</h2><p className="flex-1 text-sm text-muted-foreground">{description}</p><span className="flex items-center gap-1 text-sm font-medium">Open <ArrowRight size={15}/></span></Link>)}
    </section>
    <div className="grid min-w-0 gap-5 lg:grid-cols-2">
      <section className="min-w-0 space-y-3 rounded-xl border border-border bg-card p-4 sm:p-5">
        <h2 className="text-lg font-semibold">Latest published exam</h2>
        <p className="text-xs text-muted-foreground">Eligible questions from your most recent available result, not all exams.</p>
        {latest.state === 'loading' && <p aria-live="polite" className="text-sm text-muted-foreground">Loading your result…</p>}
        {latest.state === 'error' && <SectionError message={latest.message}/>}
        {latest.state === 'ready' && (latest.value ? <><p className="break-words font-medium">{latest.value.title}</p><div className="grid grid-cols-2 gap-2"><Stat label="Incorrect questions" value={latest.value.mistakes}/><Stat label="Skipped questions" value={latest.value.skipped}/></div></> : <p className="text-sm text-muted-foreground">No eligible published results yet.</p>)}
        <Link href="/courses/learning" className={button}>Review exam questions <ArrowRight size={16}/></Link>
      </section>
      <section className="min-w-0 space-y-3 rounded-xl border border-border bg-card p-4 sm:p-5">
        <h2 className="text-lg font-semibold">Revision preview</h2>
        <p className="text-xs text-muted-foreground">First page of saved references (up to 10). These are not account-wide totals.</p>
        {saved.state === 'loading' && <p aria-live="polite" className="text-sm text-muted-foreground">Loading your revision schedule…</p>}
        {saved.state === 'error' && <SectionError message={saved.message}/>}
        {saved.state === 'ready' && <><div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4"><Stat label="Saved on this page" value={rows.length}/><Stat label="Due now" value={due}/><Stat label="In progress" value={pending}/><Stat label="Mastered" value={mastered}/></div>{rows.length === 0 && <p className="text-sm text-muted-foreground">Save questions in your mistake notebook to start revision.</p>}{saved.value.hasMore && <p className="text-xs text-muted-foreground">More saved questions are available in the revision center.</p>}{rows.length > eligible.length && <p className="text-xs text-muted-foreground">{rows.length - eligible.length} saved references are unavailable.</p>}</>}
        <Link href="/courses/learning/revision" className={button}>Open revision schedule <ArrowRight size={16}/></Link>
      </section>
    </div>
    <section className="min-w-0 space-y-4 rounded-xl border border-border bg-card p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-lg font-semibold">Recent private practice</h2><Link href="/courses/practice" className="text-sm font-medium underline underline-offset-4">View practice history</Link></div>
      <p className="text-xs text-muted-foreground">Includes ordinary private practice and personal learning practice. Calculated from completed attempts among the latest 20, including skipped questions. Separate from official marks and rank.</p>
      {history.state === 'loading' && <p aria-live="polite" className="text-sm text-muted-foreground">Loading practice history…</p>}
      {history.state === 'error' && <SectionError message={history.message}/>}
      {history.state === 'ready' && <><div className="grid grid-cols-2 gap-2 sm:grid-cols-3"><Stat label="Completed recent attempts" value={completed.length}/><Stat label="Recent practice score" value={score}/><Stat label="Questions in completed attempts" value={totals.total}/></div>{recent.length === 0 ? <p className="text-sm text-muted-foreground">Your practice attempts will appear here.</p> : <div className="space-y-2">{recent.slice(0,5).map(row => <Link key={row.id} href={'/courses/practice/' + row.id} className="flex flex-col gap-2 rounded-lg border border-border p-3 hover:bg-muted sm:flex-row sm:items-center sm:justify-between"><div className="min-w-0"><p className="break-words text-sm font-medium">{row.sourceTitles.join(' + ') || 'Personal practice'}</p><p className="text-xs text-muted-foreground">{new Date(row.startedAt).toLocaleDateString('en-GB', { day:'2-digit', month:'short', year:'numeric' })} · {row.questionCount} questions</p></div><span className="shrink-0 text-sm font-semibold">{row.summary ? row.summary.score + ' / ' + row.summary.total + ' · View result' : 'Open practice'}</span></Link>)}</div>}</>}
    </section>
  </div>;
}

export default function LearningOverviewPage() {
  return personalLearningEnabled ? <OverviewContent/> : <section className="rounded-xl border p-5"><h1 className="text-xl font-semibold">My learning</h1><p className="mt-2 text-sm text-muted-foreground">Personal learning is not available yet.</p><Link href="/courses/practice" className="mt-4 inline-block underline">Go to practice exams</Link></section>;
}
