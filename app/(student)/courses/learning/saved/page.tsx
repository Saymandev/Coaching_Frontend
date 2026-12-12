'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { BookmarkCheck, ChevronLeft, ChevronRight, Target } from 'lucide-react';
import { MathRenderer } from '@/components/ui/math-renderer';
import { practiceError } from '@/services/practice-service';
import { personalLearningEnabled, personalLearningService } from '@/services/personal-learning-service';
import type { SavedQuestion } from '@/services/personal-learning-service';

const button = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-medium hover:bg-muted disabled:opacity-50';

function SavedContent() {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<SavedQuestion[] | null>(null);
  const [more, setMore] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [reload, setReload] = useState(0);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  useEffect(() => {
    const controller = new AbortController();
    setRows(null); setSelected([]); setError('');
    personalLearningService.savedQuestions(page, controller.signal).then(result => {
      if (controller.signal.aborted) return;
      if (!result.data.length && page > 1) { setPage(n => n - 1); return; }
      setRows(result.data); setMore(result.hasMore);
    }).catch(err => { if (!controller.signal.aborted) setError(practiceError(err)); });
    return () => controller.abort();
  }, [page, reload]);
  async function remove(row: SavedQuestion) {
    if (lock.current) return;
    lock.current = true; setBusy(true); setError('');
    try {
      await personalLearningService.setBookmark(row.resultId, row.questionId, false);
      setReload(n => n + 1);
    } catch (err) { setError(practiceError(err)); }
    finally { lock.current = false; setBusy(false); }
  }
  async function start() {
    if (!selected.length || lock.current) return;
    lock.current = true; setBusy(true); setError('');
    try {
      const attempt = await personalLearningService.practiceSaved(selected);
      router.push('/courses/practice/' + attempt.id);
    } catch (err) { setError(practiceError(err)); lock.current = false; setBusy(false); }
  }
  const available = rows?.filter(r => r.question).map(r => r.key) || [];
  return <main className="mx-auto max-w-5xl space-y-5">
    <header className="space-y-2">
      <Link href="/courses/learning" className="inline-flex items-center gap-1 text-sm font-medium text-muted-foreground"><ChevronLeft size={16}/> Mistake notebook</Link>
      <h1 className="text-2xl font-bold sm:text-3xl">Saved questions</h1><Link href="/courses/learning/revision" className="inline-block text-sm font-medium underline underline-offset-4">Open revision center</Link>
      <p className="text-sm text-muted-foreground">Keep important questions from your mistake notebook together. Select questions from this page to practise again.</p>
    </header>
    <section className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-4">
      <div><h2 className="font-semibold">Practise saved questions</h2><p className="text-xs text-muted-foreground">{selected.length} selected · Duplicate questions are included only once.</p></div>
      <div className="flex flex-wrap gap-2"><button className={button} disabled={!available.length || busy} onClick={() => setSelected(selected.length === available.length ? [] : available)}>{selected.length === available.length && available.length ? 'Clear selection' : 'Select all on page'}</button><button className={button + ' bg-brand-500 text-black border-brand-500'} disabled={!selected.length || busy || !rows} onClick={() => void start()}><Target size={17}/>{busy ? 'Please wait…' : 'Start practice'}</button></div>
    </section>
    {error && <div role="alert" className="rounded-xl border p-4 text-sm text-destructive">{error} <button className="underline" disabled={busy} onClick={() => setReload(n => n + 1)}>Refresh</button></div>}
    {!rows && !error && <p aria-live="polite" className="py-8 text-center text-sm text-muted-foreground">Loading saved questions…</p>}
    {rows?.length === 0 && <section className="rounded-xl border bg-card p-8 text-center"><BookmarkCheck className="mx-auto mb-3 text-muted-foreground" size={30}/><h2 className="font-semibold">No saved questions yet</h2><p className="mt-2 text-sm text-muted-foreground">Save a question from your mistake notebook to get started.</p><Link href="/courses/learning" className="mt-4 inline-block underline">Open mistake notebook</Link></section>}
    {rows?.map(row => <article key={row.key} className="min-w-0 space-y-3 rounded-xl border border-border bg-card p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2"><label className="flex items-center gap-2 text-sm"><input type="checkbox" className="h-5 w-5 accent-emerald-600" disabled={!row.question || busy} checked={selected.includes(row.key)} onChange={e => setSelected(current => e.target.checked ? [...current, row.key] : current.filter(k => k !== row.key))}/> Select question</label><button className={button} disabled={busy} onClick={() => void remove(row)}><BookmarkCheck size={16}/> Remove</button></div>
      <p className="break-words text-xs text-muted-foreground">{row.title}</p>
      {row.question ? <><div className="overflow-x-auto break-words font-semibold"><MathRenderer content={row.question.questionText}/></div>
        {row.question.questionImageUrl && <img loading="lazy" src={row.question.questionImageUrl} alt="Question diagram" className="max-h-64 max-w-full object-contain"/>}
        <details className="rounded-lg bg-muted p-3 text-sm"><summary className="cursor-pointer font-medium">View answer and explanation</summary><div className="mt-3 space-y-2">{row.question.options.map((option,i) => <div key={i} className={'rounded-lg border p-3 ' + (i === row.question?.correctIndex ? 'border-emerald-500 bg-emerald-500/10' : 'border-border')}><MathRenderer content={option}/>{row.question?.optionImageUrls[i] && <img loading="lazy" src={row.question.optionImageUrls[i]} alt={'Option ' + String.fromCharCode(65+i)} className="max-h-48 max-w-full object-contain"/>}{i === row.question?.correctIndex && <p className="text-xs font-semibold">Correct answer</p>}</div>)}{row.question.explanation && <MathRenderer content={row.question.explanation}/>}</div></details>
      </> : <p className="text-sm text-muted-foreground">This question is no longer eligible for review. You can remove it from your saved questions.</p>}
    </article>)}
    {(page > 1 || more) && <nav aria-label="Saved question pages" className="flex items-center justify-between gap-2"><button className={button} disabled={page === 1 || busy || !rows} onClick={() => setPage(n => n - 1)}><ChevronLeft size={16}/>Previous</button><span className="text-sm">Page {page}</span><button className={button} disabled={!more || busy || !rows} onClick={() => setPage(n => n + 1)}>Next<ChevronRight size={16}/></button></nav>}
  </main>;
}

export default function SavedQuestionsPage() {
  return personalLearningEnabled ? <SavedContent/> : <p className="rounded-xl border p-5">Personal learning is not available yet.</p>;
}
