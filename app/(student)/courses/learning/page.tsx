'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { BookOpen, Target, ChevronLeft, ChevronRight, Bookmark, BookmarkCheck } from 'lucide-react';
import { MathRenderer } from '@/components/ui/math-renderer';
import { practiceError } from '@/services/practice-service';
import { personalLearningEnabled, personalLearningService } from '@/services/personal-learning-service';
import type { ReviewExam, ReviewPage, ReviewSource } from '@/services/personal-learning-service';

const button = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-medium hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed';

function ReviewPanel({ exam }: { exam: ReviewExam }) {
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
    setBookmarkBusy(id); setBookmarkError('');
    try {
      await personalLearningService.setBookmark(exam.id, id, saved);
      setData(current => current ? { ...current, savedQuestionIds: saved ? [...new Set([...current.savedQuestionIds, id])] : current.savedQuestionIds.filter(item => item !== id) } : null);
    } catch (err) { setBookmarkError(practiceError(err)); }
    finally { setBookmarkBusy(null); }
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
  const size = Math.min(count, available);
  async function create() {
    if (!data || size < 1 || inFlight.current) return;
    inFlight.current = true; setCreating(true); setCreateError('');
    try {
      const attempt = await personalLearningService.create({ resultId: exam.id, source, questionCount: size, durationMinutes: size });
      router.push('/courses/practice/' + attempt.id);
    } catch (err) {
      setCreateError(practiceError(err)); inFlight.current = false; setCreating(false);
    }
  }
  return <section className="min-w-0 space-y-5">
    <header><h2 className="break-words text-xl font-semibold">{exam.title}</h2><p className="text-sm text-muted-foreground">Review your saved answers using the current published answer key.</p></header>
    <div className="grid grid-cols-2 gap-3">
      <button className={button + (source === 'mistakes' ? ' border-brand-500 bg-brand-500/10' : '')} aria-pressed={source === 'mistakes'} disabled={creating || !!bookmarkBusy} onClick={() => { if (source !== 'mistakes' || page !== 1) { setData(null); setSource('mistakes'); setPage(1); } }} >Incorrect {data ? '(' + data.mistakes + ')' : ''}</button>
      <button className={button + (source === 'skipped' ? ' border-brand-500 bg-brand-500/10' : '')} aria-pressed={source === 'skipped'} disabled={creating || !!bookmarkBusy} onClick={() => { if (source !== 'skipped' || page !== 1) { setData(null); setSource('skipped'); setPage(1); } }}>Skipped {data ? '(' + data.skipped + ')' : ''}</button>
    </div>
    <section className="space-y-3 rounded-xl border border-border bg-card p-4">
      <h3 className="flex items-center gap-2 font-semibold"><Target size={18}/> Personal practice</h3>
      <p className="text-sm text-muted-foreground">Practise eligible questions from this result. Your official marks and academic rank stay unchanged.</p>
      <fieldset disabled={creating} className="flex flex-wrap gap-2"><legend className="mb-2 text-sm">Questions</legend>{[10,20,30,50].map(n => <button type="button" key={n} aria-pressed={count === n} onClick={() => setCount(n)} className={button + (count === n ? ' border-brand-500 bg-brand-500/10' : '')}>{n}</button>)}</fieldset>
      <p className="text-sm">{data ? size + ' questions · ' + size + ' minutes' : 'Checking availability…'}</p>
      {createError && <p role="alert" className="text-sm text-destructive">{createError}</p>}
      <button className={button + ' w-full border-brand-500 bg-brand-500 text-black hover:bg-brand-500/90'} disabled={!data || size < 1 || creating} onClick={() => void create()}>{creating ? 'Creating practice…' : 'Start practice'}</button>
    </section>
    {error && <div role="alert" className="rounded-xl border p-4 text-sm">{error} <button className="underline" onClick={() => setRetry(n => n + 1)}>Retry</button></div>}
    {!data && !error && <p aria-live="polite" className="py-8 text-center text-sm text-muted-foreground">Loading questions…</p>}
    {data && !data.data.length && <p className="rounded-xl border border-border bg-card p-5 text-sm text-muted-foreground">No eligible questions in this selection. Choose another exam or review type.</p>}
    {bookmarkError && <p role="alert" className="text-sm text-destructive">{bookmarkError}</p>}
    {data?.data.map((q, i) => <article key={q.id} className="min-w-0 space-y-3 rounded-xl border border-border bg-card p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2"><p className="text-xs text-muted-foreground">Question {(page - 1) * 10 + i + 1}</p><button className={button} aria-pressed={data.savedQuestionIds.includes(q.id)} disabled={!!bookmarkBusy || creating} onClick={() => void toggleBookmark(q.id)}>{data.savedQuestionIds.includes(q.id) ? <BookmarkCheck size={17}/> : <Bookmark size={17}/>} {data.savedQuestionIds.includes(q.id) ? 'Saved' : 'Save question'}</button></div>
      <div className="overflow-x-auto break-words font-semibold"><MathRenderer content={q.questionText}/></div>
      {q.questionImageUrl && <img loading="lazy" src={q.questionImageUrl} alt="Question diagram" className="max-h-64 max-w-full object-contain"/>}
      <div className="space-y-2">{q.options.map((option, index) => <div key={index} className={'rounded-lg border p-3 text-sm ' + (q.correctIndex === index ? 'border-emerald-500 bg-emerald-500/10' : q.previousIndex === index ? 'border-red-500 bg-red-500/10' : 'border-border')}>
        <div className="flex gap-2"><span className="shrink-0 font-medium">{String.fromCharCode(65 + index)}.</span><div className="min-w-0 flex-1 overflow-x-auto break-words"><MathRenderer content={option}/>{q.optionImageUrls[index] && <img loading="lazy" src={q.optionImageUrls[index]} alt={'Option ' + String.fromCharCode(65 + index)} className="max-h-48 max-w-full object-contain"/>}</div></div>
        {q.correctIndex === index && <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">Correct answer</span>}{q.previousIndex === index && <span className="text-xs font-semibold text-red-700 dark:text-red-400">Your previous answer</span>}
      </div>)}</div>
      {q.previousIndex === null && <p className="text-sm text-muted-foreground">You skipped this question.</p>}
      {(q.explanation || q.explanationImageUrl) && <details className="rounded-lg bg-muted p-3 text-sm"><summary className="cursor-pointer font-medium">Explanation</summary>{q.explanation && <div className="mt-2 overflow-x-auto break-words"><MathRenderer content={q.explanation}/></div>}{q.explanationImageUrl && <img loading="lazy" src={q.explanationImageUrl} alt="Answer explanation" className="max-h-64 max-w-full object-contain"/>}</details>}
    </article>)}
    {data && data.totalPages > 1 && <nav aria-label="Question pages" className="flex items-center justify-between gap-2"><button className={button} disabled={page === 1 || creating || !!bookmarkBusy} onClick={() => { setData(null); setPage(n => n - 1); }}><ChevronLeft size={16}/>Previous</button><span className="text-sm">{page} / {data.totalPages}</span><button className={button} disabled={page >= data.totalPages || creating || !!bookmarkBusy} onClick={() => { setData(null); setPage(n => n + 1); }}>Next<ChevronRight size={16}/></button></nav>}
  </section>;
}

function LearningContent() {
  const [page, setPage] = useState(1);
  const [sources, setSources] = useState<ReviewExam[] | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [selected, setSelected] = useState<ReviewExam | null>(null);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setSources(null); setError('');
    personalLearningService.sources(page, controller.signal).then(result => {
      if (!controller.signal.aborted) { setSources(result.data); setHasMore(result.hasMore); }
    }).catch(err => { if (!controller.signal.aborted) setError(practiceError(err)); });
    return () => controller.abort();
  }, [page, retry]);
  return <div className="mx-auto max-w-6xl space-y-5">
    <header className="space-y-2"><p className="text-sm font-medium text-brand-700 dark:text-brand-400">Personal learning</p><h1 className="text-2xl font-bold sm:text-3xl">Mistake notebook</h1><Link href="/courses/learning/overview" className="inline-block text-sm font-medium underline underline-offset-4">Learning overview</Link><p className="text-sm text-muted-foreground">Learn from your mistakes and practise at your own pace.</p><Link href="/courses/practice" className="inline-block text-sm font-medium underline underline-offset-4">Open practice history</Link><Link href="/courses/learning/saved" className="ml-4 inline-block text-sm font-medium underline underline-offset-4">Saved questions</Link><Link href="/courses/learning/revision" className="ml-4 inline-block text-sm font-medium underline underline-offset-4">Revision center</Link></header>
    <div className="grid min-w-0 gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)]">
      <section className="min-w-0 self-start space-y-3 rounded-xl border border-border bg-card p-4">
        <h2 className="flex items-center gap-2 font-semibold"><BookOpen size={18}/> Your published exams</h2>
        <p className="text-xs text-muted-foreground">Choose an ended exam from your active batches. Only published, graded results with eligible saved answers can be reviewed.</p>
        {error && <p role="alert" className="text-sm text-destructive">{error} <button className="underline" onClick={() => setRetry(n => n + 1)}>Retry</button></p>}
        {!sources && !error && <p aria-live="polite" className="text-sm text-muted-foreground">Loading your exams…</p>}
        {sources?.length === 0 && <p className="text-sm text-muted-foreground">No eligible published results yet.</p>}
        {sources?.map(exam => <button key={exam.id} aria-pressed={selected?.id === exam.id} onClick={() => setSelected(exam)} className={'block w-full rounded-lg border p-3 text-left ' + (selected?.id === exam.id ? 'border-brand-500 bg-brand-500/10' : 'border-border hover:bg-muted')}><span className="block break-words text-sm font-medium">{exam.title}</span><span className="mt-1 block text-xs text-muted-foreground">{new Date(exam.submittedAt).toLocaleDateString()}</span></button>)}
        {(page > 1 || hasMore) && <nav aria-label="Exam pages" className="flex justify-between gap-2"><button className={button} disabled={page === 1 || !sources} onClick={() => setPage(n => n - 1)}>Previous</button><button className={button} disabled={!hasMore || !sources} onClick={() => setPage(n => n + 1)}>Next</button></nav>}
      </section>
      {selected ? <ReviewPanel key={selected.id} exam={selected}/> : <div className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">Select an exam to review your incorrect or skipped answers.</div>}
    </div>
  </div>;
}

export default function PersonalLearningPage() {
  return personalLearningEnabled ? <LearningContent/> : <div className="rounded-xl border p-6"><h1 className="text-xl font-semibold">Personal learning</h1><p className="mt-2 text-sm text-muted-foreground">Personal learning is not available yet.</p><Link className="mt-4 inline-block underline" href="/courses/practice">Go to practice exams</Link></div>;
}
