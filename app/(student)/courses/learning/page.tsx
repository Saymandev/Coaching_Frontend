'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Target, ChevronLeft, ChevronRight, Bookmark, BookmarkCheck, Search, ListFilter, Check } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { MathRenderer } from '@/components/ui/math-renderer';
import { practiceError } from '@/services/practice-service';
import { personalLearningEnabled, personalLearningService } from '@/services/personal-learning-service';
import type { ReviewExam, ReviewPage, ReviewSource } from '@/services/personal-learning-service';

const button = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-medium hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed';

function ReviewPanel({ exam, onBusyChange }: { exam: ReviewExam; onBusyChange: (busy: boolean) => void }) {
  const router = useRouter();
  const [source, setSource] = useState<ReviewSource>('mistakes');
  const [page, setPage] = useState(1);
  const [data, setData] = useState<ReviewPage | null>(null);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  const [count, setCount] = useState(10);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState('');
  const inFlight = useRef(false);
  const [bookmarkBusy, setBookmarkBusy] = useState<string | null>(null);
  const [bookmarkError, setBookmarkError] = useState('');
  async function toggleBookmark(id: string) {
    if (!data || bookmarkBusy) return;
    const saved = !data.savedQuestionIds.includes(id);
    onBusyChange(true); setBookmarkBusy(id); setBookmarkError('');
    try {
      await personalLearningService.setBookmark(exam.id, id, saved);
      setData(current => current ? { ...current, savedQuestionIds: saved ? [...new Set([...current.savedQuestionIds, id])] : current.savedQuestionIds.filter(item => item !== id) } : null);
    } catch (err) { setBookmarkError(practiceError(err)); }
    finally { setBookmarkBusy(null); onBusyChange(false); }
  }
  useEffect(() => {
    const controller = new AbortController();
    setData(null); setError('');
    personalLearningService.review(exam.id, page, source, controller.signal)
      .then(result => { if (!controller.signal.aborted) setData(result); })
      .catch(err => { if (!controller.signal.aborted) setError(practiceError(err)); });
    return () => controller.abort();
  }, [exam.id, page, source, retry]);
  const available = data ? (source === 'mistakes' ? data.mistakes : data.skipped) : 0;
  const maxCount = Math.min(50, available);
  const choices = [...new Set([5, 10, 20, 30, maxCount].filter(n => n > 0 && n <= maxCount))].sort((a,b) => a-b);
  const size = choices.includes(count) ? count : choices.find(n => n >= count) ?? maxCount;
  async function create() {
    if (!data || size < 1 || inFlight.current) return;
    inFlight.current = true; onBusyChange(true); setCreating(true); setCreateError('');
    try {
      const attempt = await personalLearningService.create({ resultId: exam.id, source, questionCount: size, durationMinutes: size });
      router.push('/courses/practice/' + attempt.id);
    } catch (err) {
      setCreateError(practiceError(err)); inFlight.current = false; setCreating(false); onBusyChange(false);
    }
  }
  return <section className="min-w-0 space-y-3">
    <div className="grid grid-cols-2 gap-3">
      <button className={button + (source === 'mistakes' ? ' border-brand-500 bg-brand-500/10' : '')} aria-pressed={source === 'mistakes'} disabled={creating || !!bookmarkBusy} onClick={() => { if (source !== 'mistakes' || page !== 1) { setData(null); setSource('mistakes'); setPage(1); } }} >Incorrect {data ? '(' + data.mistakes + ')' : ''}</button>
      <button className={button + (source === 'skipped' ? ' border-brand-500 bg-brand-500/10' : '')} aria-pressed={source === 'skipped'} disabled={creating || !!bookmarkBusy} onClick={() => { if (source !== 'skipped' || page !== 1) { setData(null); setSource('skipped'); setPage(1); } }}>Skipped {data ? '(' + data.skipped + ')' : ''}</button>
    </div>
    <section className="space-y-2 rounded-xl border border-border bg-card p-3 sm:p-4">
      <h3 className="flex items-center gap-2 text-sm font-semibold"><Target size={18}/> Personal practice</h3>
      <div className="flex flex-wrap items-end gap-2">
        <label className="min-w-0 flex-1 text-xs font-medium">Questions
          <select aria-label="Practice question count" className="mt-1 block min-h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground" disabled={creating || !size} value={size || ''} onChange={e => setCount(Number(e.target.value))}>
            {!size && <option value="">No questions</option>}{choices.map(n => <option key={n} value={n}>{n} questions</option>)}
          </select>
        </label>
        <button className={button + ' bg-brand-500 text-black border-brand-500 hover:bg-brand-500/90'} disabled={!data || size < 1 || creating || !!bookmarkBusy} onClick={() => void create()}>{creating ? 'Creating…' : 'Start practice'}</button>
      </div>
      <p className="text-xs text-muted-foreground">{data ? size + ' questions · ' + size + ' minutes · Private practice' : 'Checking availability…'}</p>
      {createError && <p role="alert" className="text-sm text-destructive">{createError}</p>}
    </section>
    {error && <div role="alert" className="rounded-xl border p-4 text-sm">{error} <button className="underline" onClick={() => setRetry(n => n + 1)}>Retry</button></div>}
    {!data && !error && <p aria-live="polite" className="py-8 text-center text-sm text-muted-foreground">Loading questions…</p>}
    {data && !data.data.length && <p className="rounded-xl border border-border bg-card p-5 text-sm text-muted-foreground">No eligible questions in this selection. Choose another exam or review type.</p>}
    {bookmarkError && <p role="alert" className="text-sm text-destructive">{bookmarkError}</p>}
    {data?.data.map((q, i) => <article key={q.id} className="min-w-0 space-y-2 rounded-xl border border-border bg-card p-3 sm:p-4">
      <div className="flex items-center justify-between gap-2"><p className="text-xs text-muted-foreground">Question {(page - 1) * 10 + i + 1}</p><button className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg hover:bg-muted disabled:opacity-50" title={data.savedQuestionIds.includes(q.id) ? "Remove bookmark" : "Save question"} aria-label={data.savedQuestionIds.includes(q.id) ? "Remove bookmark" : "Save question"} aria-pressed={data.savedQuestionIds.includes(q.id)} disabled={!!bookmarkBusy || creating} onClick={() => void toggleBookmark(q.id)}>{data.savedQuestionIds.includes(q.id) ? <BookmarkCheck size={20} className="text-emerald-600 dark:text-emerald-400"/> : <Bookmark size={20}/> }</button></div>
      <div className="overflow-x-auto break-words font-semibold"><MathRenderer content={q.questionText}/></div>
      {q.questionImageUrl && <img loading="lazy" src={q.questionImageUrl} alt="Question diagram" className="max-h-64 max-w-full object-contain"/>}
      <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">{q.options.map((option, index) => <div key={index} className={'min-w-0 rounded-lg border px-2.5 py-2 text-sm ' + (q.correctIndex === index ? 'border-emerald-500 bg-emerald-500/10' : q.previousIndex === index ? 'border-red-500 bg-red-500/10' : 'border-border')}>
        <div className="flex gap-2"><span className="shrink-0 font-medium">{String.fromCharCode(65 + index)}.</span><div className="min-w-0 flex-1 overflow-x-auto break-words"><MathRenderer content={option}/>{q.optionImageUrls[index] && <img loading="lazy" src={q.optionImageUrls[index]} alt={'Option ' + String.fromCharCode(65 + index)} className="max-h-48 max-w-full object-contain"/>}</div></div>
        {q.correctIndex === index && <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">Correct answer</span>}{q.previousIndex === index && <span className="text-xs font-semibold text-red-700 dark:text-red-400">Your previous answer</span>}
      </div>)}</div>
      {q.previousIndex === null && <p className="text-sm text-muted-foreground">Skipped</p>}
      {(q.explanation || q.explanationImageUrl) && <details className="rounded-lg bg-muted p-3 text-sm"><summary className="cursor-pointer font-medium">Explanation</summary>{q.explanation && <div className="mt-2 overflow-x-auto break-words"><MathRenderer content={q.explanation}/></div>}{q.explanationImageUrl && <img loading="lazy" src={q.explanationImageUrl} alt="Answer explanation" className="max-h-64 max-w-full object-contain"/>}</details>}
    </article>)}
    {data && data.totalPages > 1 && <nav aria-label="Question pages" className="flex items-center justify-between gap-2"><button className={button} disabled={page === 1 || creating || !!bookmarkBusy} onClick={() => { setData(null); setPage(n => n - 1); }}><ChevronLeft size={16}/>Previous</button><span className="text-sm">{page} / {data.totalPages}</span><button className={button} disabled={page >= data.totalPages || creating || !!bookmarkBusy} onClick={() => { setData(null); setPage(n => n + 1); }}>Next<ChevronRight size={16}/></button></nav>}
  </section>;
}

const examDate = (date: string) => new Date(date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

function LearningContent() {
  const [page, setPage] = useState(1);
  const [sources, setSources] = useState<ReviewExam[] | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [selected, setSelected] = useState<ReviewExam | null>(null);
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const [reviewBusy, setReviewBusy] = useState(false);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const filtered = sources?.filter(exam => exam.title.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase())) ?? [];
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setSources(null); setError('');
    personalLearningService.sources(page, controller.signal).then(result => {
      if (!controller.signal.aborted) {
        setSources(result.data); setHasMore(result.hasMore);
        // Browsing another page must never change the active result.
        setSelected(current => current ?? (page === 1 ? result.data[0] ?? null : null));
      }
    }).catch(err => { if (!controller.signal.aborted) setError(practiceError(err)); });
    return () => controller.abort();
  }, [page, retry]);

  function changePage(next: number) {
    setSearch(''); setSources(null); setPage(next);
  }
  function chooseExam(exam: ReviewExam) {
    if (reviewBusy) return;
    setSelected(exam); setOpen(false); setSearch('');
  }

  return <div className="mx-auto w-full max-w-7xl min-w-0 space-y-4">
    <header className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-xl font-bold sm:text-2xl">Mistake notebook</h1><nav aria-label="Personal learning" className="flex flex-wrap gap-2 text-sm"><Link href="/courses/learning/overview" className={button}>Overview</Link><Link href="/courses/learning/saved" className={button}>Saved</Link><Link href="/courses/learning/revision" className={button}>Revision</Link><Link href="/courses/practice" className={button}>Practice history</Link></nav></header>
    <section className="flex min-w-0 flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-3 sm:p-4">
      <div className="min-w-0 flex-1"><p className="text-xs text-muted-foreground">Selected exam</p><h2 className="break-words text-base font-semibold sm:text-lg">{selected?.title ?? 'Choose a published exam'}</h2>{selected && <p className="text-xs text-muted-foreground">{examDate(selected.submittedAt)}</p>}</div>
      <Dialog open={open} onOpenChange={next => { if (next && reviewBusy) return; setOpen(next); if (!next) setSearch(''); }}>
        <DialogTrigger asChild><button type="button" aria-label="Select exam" disabled={reviewBusy} className={button + ' shrink-0'}><ListFilter size={17}/>{selected ? 'Change exam' : 'Select exam'}</button></DialogTrigger>
        <DialogContent className="flex flex-col gap-3 overflow-hidden sm:max-w-xl max-sm:bottom-0 max-sm:left-0 max-sm:top-auto max-sm:w-full max-sm:max-w-none max-sm:max-h-[85dvh] max-sm:translate-x-0 max-sm:translate-y-0 max-sm:rounded-t-2xl max-sm:pb-[max(1rem,env(safe-area-inset-bottom))] max-sm:animate-none" onOpenAutoFocus={event => { event.preventDefault(); titleRef.current?.focus(); }}>
          <DialogHeader><DialogTitle ref={titleRef} tabIndex={-1}>Select published exam</DialogTitle><DialogDescription>Choose an exam to review its incorrect or skipped questions.</DialogDescription></DialogHeader>
          <label className="flex shrink-0 items-center gap-2 rounded-lg border border-border px-3 focus-within:ring-2 focus-within:ring-ring"><Search size={16} className="shrink-0 text-muted-foreground"/><input aria-label="Search exams on this page" placeholder="Search exams on this page" value={search} onChange={event => setSearch(event.target.value)} className="min-h-11 min-w-0 flex-1 bg-transparent text-sm outline-none"/></label>
          <div className="min-h-0 max-h-[24rem] space-y-1.5 overflow-y-auto overscroll-contain pr-1" aria-label="Published exams">
            {error && <p role="alert" className="p-3 text-sm text-destructive">{error} <button className="underline" onClick={() => setRetry(n => n + 1)}>Retry</button></p>}
            {!sources && !error && <p aria-live="polite" className="p-3 text-sm text-muted-foreground">Loading your exams…</p>}
            {sources?.length === 0 && <p className="p-3 text-sm text-muted-foreground">No eligible published results on this page.</p>}
            {sources && sources.length > 0 && !filtered.length && <p className="p-3 text-sm text-muted-foreground">No matching exams on this page.</p>}
            {filtered.map(exam => <button type="button" key={exam.id} aria-pressed={selected?.id === exam.id} disabled={reviewBusy} onClick={() => chooseExam(exam)} className={'flex min-h-12 w-full items-center justify-between gap-3 rounded-lg border px-3 py-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ' + (selected?.id === exam.id ? 'border-brand-500 bg-brand-500/10' : 'border-border hover:bg-muted')}><span className="min-w-0"><span className="block break-words text-sm font-medium">{exam.title}</span><span className="block text-xs text-muted-foreground">{examDate(exam.submittedAt)}</span></span>{selected?.id === exam.id && <Check size={18} className="shrink-0 text-brand-700 dark:text-brand-400"/>}</button>)}
          </div>
          {(page > 1 || hasMore) && <nav aria-label="Exam pages" className="flex shrink-0 items-center justify-between gap-2 border-t border-border pt-3"><button className={button} disabled={page === 1 || (!sources && !error)} onClick={() => changePage(page - 1)}><ChevronLeft size={16}/>Previous</button><span className="text-xs text-muted-foreground">Page {page}</span><button className={button} disabled={!hasMore || !sources || page >= 10000} onClick={() => changePage(page + 1)}>Next<ChevronRight size={16}/></button></nav>}
        </DialogContent>
      </Dialog>
    </section>
    {selected ? <ReviewPanel key={selected.id} exam={selected} onBusyChange={setReviewBusy}/> : <div className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">{error ? 'Could not load exams. Open Select exam to retry.' : !sources ? 'Loading your exams…' : 'Select a published exam to review your incorrect or skipped answers.'}</div>}
  </div>;
}

export default function PersonalLearningPage() {
  return personalLearningEnabled ? <LearningContent/> : <div className="rounded-xl border p-6"><h1 className="text-xl font-semibold">Personal learning</h1><p className="mt-2 text-sm text-muted-foreground">Personal learning is not available yet.</p><Link className="mt-4 inline-block underline" href="/courses/practice">Go to practice exams</Link></div>;
}
