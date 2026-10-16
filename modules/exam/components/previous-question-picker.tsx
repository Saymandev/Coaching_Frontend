'use client';
import { useEffect, useRef, useState } from 'react';
import api from '@/lib/api-client';
import { copyPoolQuestion, PoolQuestion } from '@/lib/question-copy';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { MathRenderer } from '@/components/ui/math-renderer';
import { Question } from '@/types/exam';

export function PreviousQuestionPicker({ onAdd, excludeExamId }: { onAdd: (questions: Question[]) => void; excludeExamId?: string }) {
  const [page, setPage] = useState(1), [search, setSearch] = useState(''), [query, setQuery] = useState('');
  const [exams, setExams] = useState<{ _id: string; title: string }[]>([]), [pages, setPages] = useState(0);
  const [questions, setQuestions] = useState<PoolQuestion[]>([]), [title, setTitle] = useState('');
  const [selected, setSelected] = useState<Record<string, PoolQuestion>>({});
  const [difficulty, setDifficulty] = useState('all'), [marks, setMarks] = useState(1);
  const [busy, setBusy] = useState(false), [error, setError] = useState('');
  const [reload, setReload] = useState(0);
  const generation = useRef(0);
  useEffect(() => {
    const request = ++generation.current; setBusy(true); setError(''); setQuestions([]); setTitle('');
    void api.get('/exam', { params: { page, limit: 10, search: query } }).then(({ data }) => {
      if (request !== generation.current) return;
      setExams(data.data.filter((e: { _id: string }) => e._id !== excludeExamId)); setPages(data.totalPages);
    }).catch(() => { if (request === generation.current) { setExams([]); setError('Could not load exams. Try Search again.'); } })
      .finally(() => { if (request === generation.current) setBusy(false); });
    return () => { generation.current++; };
  }, [page, query, excludeExamId, reload]);
  async function load(id: string) {
    const request = ++generation.current; setBusy(true); setError(''); setQuestions([]); setTitle('');
    try { const { data } = await api.get(`/exam/${id}/question-pool`);
      if (request === generation.current) { setQuestions(data.questions); setTitle(data.title); }
    } catch { if (request === generation.current) setError('Could not load questions. Select the exam to retry.'); }
    finally { if (request === generation.current) setBusy(false); }
  }
  const visible = questions.filter(q => difficulty === 'all' || q.difficulty === difficulty);
  return <section className="rounded-2xl border border-border p-4 space-y-4">
    <h4 className="font-bold">Pick from previous exams</h4>
    <p className="text-sm text-muted-foreground">MCQ and true/false questions only. Hard means over 60% wrong among answered responses, with at least 20 responses. Unrated is not Easy. Review the key and figures before adding.</p>
    <div className="flex flex-wrap gap-2"><Input aria-label="Search source exams" placeholder="Search exam titles" value={search} onChange={e => setSearch(e.target.value)} /><Button type="button" disabled={busy} onClick={() => { setPage(1); setQuery(search.trim()); setReload(value => value + 1); }}>Search</Button></div>
    {busy && <p role="status">Loading…</p>}{error && <p role="alert" className="text-red-500">{error}</p>}
    <div className="flex flex-wrap gap-2">{exams.map(e => <Button type="button" variant="outline" disabled={busy} key={e._id} onClick={() => void load(e._id)}>{e.title}</Button>)}</div>
    {!busy && !error && exams.length === 0 && <p>No matching exams.</p>}
    <div className="flex gap-2"><Button type="button" variant="outline" disabled={busy || page === 1} onClick={() => setPage(p => p - 1)}>Previous exams</Button><span>Page {page} / {Math.max(1, pages)}</span><Button type="button" variant="outline" disabled={busy || page >= pages} onClick={() => setPage(p => p + 1)}>Next exams</Button></div>
    <label className="block">Difficulty <select className="bg-background border border-border rounded p-2" value={difficulty} onChange={e => setDifficulty(e.target.value)}>{['all','hard','medium','easy','unrated'].map(d => <option key={d} value={d}>{d}</option>)}</select></label>
    {title && <p className="font-bold">{title} · {visible.length} matching questions</p>}
    <div className="max-h-96 overflow-y-auto space-y-3">{visible.map(q => <div key={q.id} className="border border-border rounded-xl p-3 space-y-2">
      <label className="flex gap-2 items-center"><input type="checkbox" checked={Boolean(selected[q.id])} onChange={() => setSelected(old => { const next = { ...old }; if (next[q.id]) delete next[q.id]; else next[q.id] = q; return next; })} />Select question · {q.difficulty}</label>
      <MathRenderer content={q.questionText} />{q.questionImageUrl && <img src={q.questionImageUrl} alt="Question figure" className="max-h-48 max-w-full" />}
      {q.options.map((option, i) => <div key={i}><span>{String.fromCharCode(65 + i)}{i === q.correctIndex ? ' ✓ Correct' : ''}</span><MathRenderer content={option} />{q.optionImageUrls[i] && <img src={q.optionImageUrls[i]} alt={`Option ${i + 1}`} className="max-h-32 max-w-full" />}</div>)}
      <MathRenderer content={q.explanation || 'No explanation'} />{q.explanationImageUrl && <img src={q.explanationImageUrl} alt="Explanation figure" className="max-h-48 max-w-full" />}
    </div>)}</div>
    <p>{Object.keys(selected).length} unique questions selected across exams. Identical content is selected once.</p>
    <label className="block">Marks per copied question<Input type="number" min={1} value={marks} onChange={e => setMarks(Number(e.target.value))} /></label>
    <Button type="button" disabled={busy || !Object.keys(selected).length || !Number.isFinite(marks) || marks < 1} onClick={() => { onAdd(Object.values(selected).map(q => copyPoolQuestion(q, marks))); setSelected({}); }}>Add selected questions</Button>
    <Button type="button" variant="outline" disabled={!Object.keys(selected).length} onClick={() => setSelected({})}>Clear selection</Button>
    <p className="text-sm text-muted-foreground">Copies are editable in this form. Source exams/results are not changed. Previous grace flags are not copied.</p>
  </section>;
}
