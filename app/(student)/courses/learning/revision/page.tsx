'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CalendarCheck, CheckCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import { MathRenderer } from '@/components/ui/math-renderer';
import { practiceError } from '@/services/practice-service';
import { personalLearningEnabled, personalLearningService } from '@/services/personal-learning-service';
import type { SavedQuestion } from '@/services/personal-learning-service';

const button = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-medium disabled:opacity-50 hover:bg-muted';
const due = (row: SavedQuestion, now: number) => Boolean(row.question && !row.revision.mastered && (!row.revision.dueAt || new Date(row.revision.dueAt).getTime() <= now));

function RevisionContent() {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<SavedQuestion[] | null>(null);
  const [more, setMore] = useState(false);
  const [reload, setReload] = useState(0);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [now, setNow] = useState(0);
  const lock = useRef(false);
  useEffect(() => {
    const controller = new AbortController();
    setRows(null); setError('');
    personalLearningService.savedQuestions(page, controller.signal).then(result => {
      if (!controller.signal.aborted) { setRows(result.data); setMore(result.hasMore); setNow(Date.now()); }
    }).catch(err => { if (!controller.signal.aborted) setError(practiceError(err)); });
    return () => controller.abort();
  }, [page, reload]);

  async function action(row: SavedQuestion) {
    if (lock.current) return;
    lock.current = true; setBusy(true); setError('');
    try {
      if (row.revision.pending) {
        const result = await personalLearningService.syncRevision(row.key);
        if (result.status === 'pending') { router.push('/courses/practice/' + result.id); return; }
        setReload(n => n + 1);
      } else {
        const attempt = await personalLearningService.startRevision(row.key);
        router.push('/courses/practice/' + attempt.id);
        return;
      }
    } catch (err) { setError(practiceError(err)); }
    lock.current = false; setBusy(false);
  }

  return <div className="mx-auto max-w-5xl space-y-5">
    <header className="space-y-2">
      <p className="text-sm font-medium text-brand-700 dark:text-brand-400">Personal learning</p>
      <h1 className="text-2xl font-bold sm:text-3xl">Revision center</h1>
      <p className="text-sm text-muted-foreground">Revise saved questions at spaced intervals. Five successful scheduled reviews mark a question as mastered. Incorrect or skipped answers restart the sequence.</p>
      <Link href="/courses/learning/saved" className="inline-block text-sm font-medium underline underline-offset-4">Open saved questions</Link>
    </header>
    <section className="rounded-xl border border-border bg-card p-4 sm:p-5">
      <h2 className="flex items-center gap-2 font-semibold"><CalendarCheck size={20}/> Your revision schedule</h2>
      <p className="mt-2 text-sm text-muted-foreground">Start a due question, complete its private practice and return here to check progress. Intervals after successful reviews are 1, 3, 7 and 15 days. Your official result and rank are not affected.</p>
      <p className="mt-2 text-xs text-muted-foreground">Saved questions only. Counts below cover the current page.</p>
      {rows && <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">{[
        ['Due now', rows.filter(r => due(r, now) && !r.revision.pending).length],
        ['In progress', rows.filter(r => r.question && r.revision.pending).length],
        ['Scheduled', rows.filter(r => r.question && !r.revision.pending && !r.revision.mastered && !due(r, now)).length],
        ['Mastered', rows.filter(r => r.question && r.revision.mastered && !r.revision.pending).length],
      ].map(([label, count]) => <div key={label} className="rounded-lg border border-border p-3"><p className="text-xl font-bold">{count}</p><p className="text-xs text-muted-foreground">{label}</p></div>)}</div>}
      <button className={button + ' mt-4'} disabled={busy} onClick={() => setReload(n => n + 1)}>Refresh schedule</button>
    </section>
    {error && <p role="alert" className="rounded-lg border p-3 text-sm text-destructive">{error}</p>}
    {!rows && !error && <p aria-live="polite" className="py-8 text-center text-sm text-muted-foreground">Loading revision schedule…</p>}
    {rows?.length === 0 && <section className="rounded-xl border bg-card p-6 text-center"><h2 className="font-semibold">No questions to revise</h2><p className="mt-2 text-sm text-muted-foreground">Save questions in your mistake notebook to begin.</p><Link href="/courses/learning" className="mt-4 inline-block underline">Open mistake notebook</Link></section>}
    {rows?.map(row => {
      const r = row.revision;
      const status = !row.question ? 'Unavailable' : r.pending ? 'In progress' : r.mastered ? 'Mastered' : due(row, now) ? 'Due now' : 'Scheduled';
      return <article key={row.key} className="min-w-0 space-y-3 rounded-xl border border-border bg-card p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2"><p className="break-words text-xs text-muted-foreground">{row.title}</p><span className="flex items-center gap-1 text-sm font-semibold">{status === 'Mastered' && <CheckCircle size={16} className="text-emerald-600"/>}{status}</span></div>
        {row.question ? <>
          <div className="overflow-x-auto break-words font-semibold"><MathRenderer content={row.question.questionText}/></div>
          {row.question.questionImageUrl && <img loading="lazy" src={row.question.questionImageUrl} alt="Question diagram" className="max-h-48 max-w-full object-contain"/>}
          <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground"><span>Mastery progress</span><span>{r.streak} / 5</span></div>
          <progress value={r.streak} max={5} aria-label="Mastery progress" className="h-2 w-full accent-emerald-600"/>
          {!r.mastered && r.dueAt && !r.pending && <p className="text-xs text-muted-foreground">Next review: {new Date(r.dueAt).toLocaleString()}</p>}
          {r.pending || due(row, now) ? <button className={button + ' border-brand-500 bg-brand-500 text-black hover:bg-brand-500/90'} disabled={busy} onClick={() => void action(row)}>{r.pending ? 'Resume or check progress' : 'Start revision'}</button> : null}
        </> : <p className="text-sm text-muted-foreground">This question is no longer available. Manage it in saved questions.</p>}
      </article>;
    })}
    {(page > 1 || more) && <nav aria-label="Revision pages" className="flex items-center justify-between gap-2"><button className={button} disabled={page === 1 || busy || !rows} onClick={() => setPage(n => n - 1)}><ChevronLeft size={16}/>Previous</button><span className="text-sm">Page {page}</span><button className={button} disabled={!more || busy || !rows} onClick={() => setPage(n => n + 1)}>Next<ChevronRight size={16}/></button></nav>}
  </div>;
}

export default function RevisionPage() {
  return personalLearningEnabled ? <RevisionContent/> : <p className="rounded-xl border p-5">Personal learning is not available yet.</p>;
}
