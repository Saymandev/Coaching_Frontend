'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { BookOpen, ChevronLeft, ChevronRight, Clock, Loader2, Play, Search, X } from 'lucide-react';
import { practiceError, practiceService } from '@/services/practice-service';
import { personalLearningEnabled } from '@/services/personal-learning-service';
import type { PracticeAvailability, PracticeHistory, PracticeMode, PracticeSource } from '@/types/practice';

const modes: PracticeMode[] = ['easy', 'medium', 'hard', 'mixed'];
const inputClass = 'min-h-11 w-full rounded-xl border border-border bg-background px-3 text-sm';
const buttonClass = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border px-4 text-sm font-semibold disabled:opacity-40';

export default function PracticeBuilderPage() {
  const router = useRouter();
  const [sources, setSources] = useState<PracticeSource[]>([]);
  const [selected, setSelected] = useState<PracticeSource[]>([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [sourceError, setSourceError] = useState('');
  const [reload, setReload] = useState(0);
  const [availability, setAvailability] = useState<PracticeAvailability | null>(null);
  const [checking, setChecking] = useState(false);
  const [mode, setMode] = useState<PracticeMode>('mixed');
  const [count, setCount] = useState('20');
  const [minutes, setMinutes] = useState('20');
  const [error, setError] = useState('');
  const [creating, setCreating] = useState(false);
  const [history, setHistory] = useState<PracticeHistory[]>([]);
  const [historyPage, setHistoryPage] = useState(1);
  const [historyMore, setHistoryMore] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState('');
  const selectionKey = selected.map((s) => s.id).sort().join(',');

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setSourceError('');
    const timer = setTimeout(() => {
      practiceService.sources(page, search, controller.signal).then((result) => {
        setSources(result.data); setPages(result.totalPages);
      }).catch((err: unknown) => { if (!controller.signal.aborted) setSourceError(practiceError(err)); })
        .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    }, 250);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [page, search, reload]);

  useEffect(() => {
    const controller = new AbortController();
    setAvailability(null); setError('');
    if (!selectionKey) { setChecking(false); return; }
    setChecking(true);
    practiceService.preview(selectionKey.split(','), controller.signal).then(setAvailability)
      .catch((err: unknown) => { if (!controller.signal.aborted) setError(practiceError(err)); })
      .finally(() => { if (!controller.signal.aborted) setChecking(false); });
    return () => controller.abort();
  }, [selectionKey, reload]);

  useEffect(() => {
    let active = true;
    setHistoryLoading(true); setHistoryError('');
    practiceService.history(historyPage).then((result) => {
      if (active) { setHistory(result.data); setHistoryMore(result.hasMore); }
    }).catch((err: unknown) => { if (active) setHistoryError(practiceError(err)); })
      .finally(() => { if (active) setHistoryLoading(false); });
    return () => { active = false; };
  }, [historyPage, reload]);

  const available = availability ? mode === 'mixed' ? availability.total : availability[mode] : 0;
  const validCount = Number.isInteger(Number(count)) && Number(count) >= 1 && Number(count) <= Math.min(200, available);
  const validTime = Number.isInteger(Number(minutes)) && Number(minutes) >= 1 && Number(minutes) <= 180;

  async function create() {
    if (!validCount || !validTime || creating || checking) return;
    setCreating(true); setError('');
    try {
      const result = await practiceService.create({ examIds: selected.map((s) => s.id), mode, questionCount: Number(count), durationMinutes: Number(minutes) });
      router.push(`/courses/practice/${result.id}`);
    } catch (err) { setError(practiceError(err)); setCreating(false); }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-8">
      <header className="space-y-2">
        <Link href="/courses/exams" className="inline-flex min-h-10 items-center gap-1 text-sm text-muted-foreground"><ChevronLeft size={16} /> Exams</Link>
        <h1 className="text-2xl font-bold sm:text-3xl">Create your practice exam</h1>
        <p className="text-sm text-muted-foreground">Pick ended exams from your batch and practise at your own pace.</p>
        {personalLearningEnabled && <Link href="/courses/learning" className="inline-block text-sm font-medium underline underline-offset-4">Practise your incorrect or skipped answers</Link>}
      </header>
      <div className="grid min-w-0 gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <section className="min-w-0 rounded-2xl border border-border bg-card p-4 sm:p-6">
          <h2 className="mb-4 flex items-center gap-2 font-semibold"><BookOpen size={18} /> 1. Select exams</h2>
          <label className="relative block"><span className="sr-only">Search ended exams</span><Search className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" /><input type="search" className={`${inputClass} pl-10`} placeholder="Search exam name" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} /></label>
          <p className="mt-2 text-xs text-muted-foreground">Up to 30 exams. Only usable MCQ and true/false questions are included.</p>
          {sourceError && <div role="alert" className="mt-4 text-sm text-red-700 dark:text-red-500">{sourceError} <button className="underline" onClick={() => setReload((n) => n + 1)}>Retry</button></div>}
          <div className="mt-4 space-y-2" aria-busy={loading}>
            {loading ? <p className="py-8 text-center text-sm text-muted-foreground">Loading exams…</p> : !sources.length && !sourceError ? <p className="py-8 text-center text-sm text-muted-foreground">No ended exams found for your active batches.</p> : sources.map((source) => {
              const checked = selected.some((s) => s.id === source.id);
              return <label key={source.id} className={`flex min-w-0 cursor-pointer items-start gap-3 rounded-xl border p-3 ${checked ? 'border-brand-500 bg-brand-500/5' : 'border-border'}`}>
                <input type="checkbox" className="mt-1 h-5 w-5 shrink-0 accent-emerald-500" checked={checked} disabled={source.questionCount === 0 || (!checked && selected.length >= 30) || creating} onChange={() => setSelected((old) => checked ? old.filter((s) => s.id !== source.id) : [...old, source])} />
                <span className="min-w-0"><span className="block break-words text-sm font-semibold">{source.title}</span><span className="mt-1 block text-xs text-muted-foreground">{source.questionCount} questions · {new Date(source.endTime).toLocaleDateString()}{source.subject ? ` · ${source.subject}` : ''}</span></span>
              </label>;
            })}
          </div>
          {pages > 1 && <div className="mt-4 flex items-center justify-between gap-2"><button className={buttonClass} disabled={page === 1 || loading} onClick={() => setPage((n) => n - 1)}><ChevronLeft size={16} /> Previous</button><span className="text-xs">{page} / {pages}</span><button className={buttonClass} disabled={page >= pages || loading} onClick={() => setPage((n) => n + 1)}>Next <ChevronRight size={16} /></button></div>}
        </section>
        <section className="min-w-0 space-y-5 rounded-2xl border border-border bg-card p-4 sm:p-6">
          <h2 className="font-semibold">2. Set up your practice</h2>
          <div><p className="mb-2 text-sm font-medium">Selected exams ({selected.length})</p><div className="flex flex-wrap gap-2">{selected.map((s) => <button disabled={creating} key={s.id} onClick={() => setSelected((old) => old.filter((x) => x.id !== s.id))} className="flex max-w-full items-center gap-2 rounded-lg bg-muted px-3 py-2 text-left text-xs"><span className="break-words">{s.title}</span><X size={14} className="shrink-0" /><span className="sr-only">Remove</span></button>)}{!selected.length && <p className="text-xs text-muted-foreground">Select one or more exams to begin.</p>}</div></div>
          <fieldset disabled={creating}><legend className="mb-2 text-sm font-medium">Difficulty</legend><div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{modes.map((d) => <label key={d} className={`flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border px-2 text-sm capitalize ${mode === d ? 'border-brand-500 bg-brand-500/10' : 'border-border'}`}><input type="radio" name="difficulty" value={d} checked={mode === d} onChange={() => setMode(d)} className="accent-emerald-500" />{d}</label>)}</div></fieldset>
          <div aria-live="polite" className="rounded-xl bg-muted/50 p-3 text-sm">
            {checking ? 'Checking available questions…' : availability ? <><strong>{available} questions available</strong><p className="mt-1 text-xs text-muted-foreground">Easy {availability.easy} · Medium {availability.medium} · Hard {availability.hard} · Unrated {availability.unrated}</p></> : 'Availability appears after selecting exams.'}
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">Difficulty uses wrong-answer rates from original exams. Questions with fewer than 20 answered responses are Unrated and available in Mixed. Each question is worth 1 point, with no negative marking.</p>
          <div className="grid grid-cols-2 gap-3"><label className="space-y-2 text-sm"><span className="block">Questions</span><input type="number" min={1} max={Math.min(200, available) || 200} className={inputClass} value={count} disabled={creating} onChange={(e) => setCount(e.target.value)} /></label><label className="space-y-2 text-sm"><span className="block">Time (minutes)</span><input type="number" min={1} max={180} className={inputClass} value={minutes} disabled={creating} onChange={(e) => setMinutes(e.target.value)} /></label></div>
          {availability && !validCount && <p className="text-sm text-amber-700 dark:text-amber-500">{available === 0 ? 'No questions available in this mode. Choose Mixed or select more exams.' : `Choose 1–${Math.min(200, available)} questions.`}</p>}
          {!validTime && <p className="text-sm text-amber-700 dark:text-amber-500">Choose a duration from 1 to 180 minutes.</p>}
          {error && <p role="alert" className="text-sm text-red-700 dark:text-red-500">{error} <button className="underline" onClick={() => setReload((n) => n + 1)}>Retry availability</button></p>}
          <button onClick={create} disabled={!selected.length || !validCount || !validTime || checking || creating || !availability} className={`${buttonClass} w-full border-brand-500 bg-brand-500 text-black`}>{creating ? <Loader2 className="animate-spin" size={18} /> : <Play size={18} />} {creating ? 'Creating…' : 'Create & start'}</button>
          <p className="text-xs text-muted-foreground">Your score is personal practice feedback. It does not change your official result or rank.</p>
        </section>
      </div>
      <section className="rounded-2xl border border-border bg-card p-4 sm:p-6"><h2 className="mb-4 flex items-center gap-2 font-semibold"><Clock size={18} /> Your practice history</h2>
        {historyError && <p role="alert" className="text-sm text-red-700 dark:text-red-500">{historyError} <button className="underline" onClick={() => setReload((n) => n + 1)}>Retry</button></p>}
        {historyLoading ? <p className="text-sm text-muted-foreground">Loading history…</p> : !history.length && !historyError ? <p className="text-sm text-muted-foreground">Your practice attempts will appear here.</p> : <div className="space-y-3">{history.map((h) => <Link key={h.id} href={`/courses/practice/${h.id}`} className="flex flex-col gap-3 rounded-xl border border-border p-4 sm:flex-row sm:items-center sm:justify-between"><div className="min-w-0"><p className="break-words text-sm font-semibold">{h.sourceTitles.join(' + ')}</p><p className="mt-1 text-xs text-muted-foreground">{new Date(h.startedAt).toLocaleString()} · {h.mode} · {h.questionCount} questions</p></div><span className="shrink-0 text-sm font-semibold text-brand-700 dark:text-brand-500">{h.summary ? `${h.summary.score} / ${h.summary.total} · View result` : 'Open practice'} →</span></Link>)}</div>}
        {(historyMore || historyPage > 1) && <div className="mt-4 flex justify-between gap-2"><button className={buttonClass} disabled={historyPage === 1 || historyLoading} onClick={() => setHistoryPage((n) => n - 1)}>Previous</button><button className={buttonClass} disabled={!historyMore || historyLoading} onClick={() => setHistoryPage((n) => n + 1)}>Next</button></div>}
      </section>
    </div>
  );
}
