'use client';

import { useEffect, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import api from '@/lib/api-client';
import { ResultService } from '@/services/result-service';

interface Row {
  _id: string;
  name: string;
  roll?: string;
  netMcqMarks: number;
  totalMarks: number;
  writtenMarks?: number;
  writtenRevision: number;
  submissionSource?: string;
}
interface Sheet {
  exam: { title: string; writtenMaxMarks: number; isResultPublished: boolean };
  data: Row[];
  page: number;
  totalPages: number;
  total: number;
  examTotal: number;
  marked: number;
}

type Draft = { value: string; revision: number };
const format = (n: number) => Number(n.toFixed(8));
const errorMessage = (error: any) => String(error?.response?.data?.message || 'Please retry.');

export function useWrittenSheet(examId: string | null, batchId: string | null, source: string, search: string) {
  const [pending, setPending] = useState(false);
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(false);
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const client = useQueryClient();
  const { toast } = useToast();
  const count = Object.keys(drafts).length;
  const scope = JSON.stringify([examId, batchId, source, search]);
  const [lastScope, setLastScope] = useState(scope);
  if (lastScope !== scope && !count) {
    setLastScope(scope);
    setPage(1);
    if (JSON.parse(lastScope)[0] !== examId) {
      setPending(false);
      setEditing(false);
    }
  }
  // A debounced filter can settle while an entry is already being typed.
  // Keep the same query and revision until the operator saves or discards it.
  const [currentExam, currentBatch, currentSource, currentSearch] = JSON.parse(count ? lastScope : scope);
  const url = '/result/exam/' + currentExam + '/written';
  const query = useQuery({
    queryKey: ['results', 'written', currentExam, currentBatch, currentSource, currentSearch, page, pending],
    enabled: !!examId && !count,
    refetchOnWindowFocus: !count,
    queryFn: async ({ signal }) => (await api.get<Sheet>(url, { signal, params: {
      page, batchId: currentBatch || undefined, search: currentSearch || undefined,
      source: currentSource === 'all' ? undefined : currentSource, pending,
    } })).data,
  });
  const sheet = query.data;
  const max = sheet?.exam.writtenMaxMarks ?? 0;
  const rows = (sheet?.data ?? []).map(row => {
    const draft = drafts[row._id];
    const value = draft?.value ?? String(row.writtenMarks ?? '');
    const marks = value === '' ? null : Number(value);
    const invalid = marks === null ? !!sheet?.exam.isResultPublished && row.writtenMarks != null :
      !/^\d+(?:\.\d{0,2})?$/.test(value) || marks > max;
    const total = marks === null || invalid ? null : format(row.netMcqMarks + marks);
    return { ...row, draft, value, invalid, total, marks };
  });
  const stale = rows.filter(r => r.draft && r.draft.revision === r.writtenRevision).length !== count;
  const refresh = async () => {
    await Promise.all(['results', 'exam-results', 'exam-result', 'exams', 'exam',
      'academic-leaderboard', 'admin-academic-leaderboard'].map(key => client.invalidateQueries({ queryKey: [key] })));
  };
  const save = useMutation({
    mutationFn: async () => {
      const entries = rows.filter(r => r.draft).map(r => ({id: r._id, revision: r.writtenRevision, marks: r.marks}));
      await api.patch(url, {entries});
    },
    onSuccess: async () => {
      setDrafts({});
      await refresh();
      toast({ title: 'Written marks saved', description: 'No SMS sent.' });
    },
    onError: (error: any) => toast({title: 'Check your entries', description: errorMessage(error), variant: 'destructive'}),
  });
  const publish = useMutation({
    mutationFn: () => ResultService.publishAcademicOnly([examId!]),
    onSuccess: async () => {
      await refresh();
      toast({title: 'Results published without SMS'});
    },
    onError: (error: any) => toast({title: 'Publication failed', description: errorMessage(error), variant: 'destructive'}),
  });
  const busy = save.isPending || publish.isPending;
  const locked = !!count || busy;
  const blocked = locked || !sheet || query.isError || query.isFetching || !sheet.examTotal || sheet.examTotal !== sheet.marked;
  useEffect(() => {
    if (!locked) return;
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = true; };
    const leave = (e: MouseEvent) => {
      if (e.target instanceof Element && e.target.closest('a[href]') && !window.confirm('Leave and discard unsaved written marks?')) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    window.addEventListener('beforeunload', warn);
    document.addEventListener('click', leave, true);
    return () => {
      window.removeEventListener('beforeunload', warn);
      document.removeEventListener('click', leave, true);
    };
  }, [locked]);

  return { sheet, query, pending, setPending, setPage, editing, setEditing, count, rows, max, stale,
    busy, blocked, locked, save, publish, setDrafts };
}

export function WrittenMarks({ state }: { state: ReturnType<typeof useWrittenSheet> }) {
  const { sheet, query, pending, setPending, setPage, editing, setEditing, count, rows, max, stale,
    busy, blocked, locked, save, publish, setDrafts } = state;
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  const saveButton = useRef<HTMLButtonElement>(null);
  if (!sheet) return query.isError ?
    <div role="alert">Could not load written marks. <Button variant="outline" onClick={() => void query.refetch()}>Retry</Button></div> :
    <p role="status">Loading written marks…</p>;
  const remaining = sheet.examTotal - sheet.marked;
  return (
    <section className="space-y-4 rounded-2xl border border-border bg-card p-3 sm:p-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-semibold break-words">{sheet.exam.title}</h2>
          <p className="text-sm text-muted-foreground">All batches · {sheet.marked} of {sheet.examTotal} marked · {remaining} pending</p>
          <progress className="mt-2 h-1.5 w-full accent-brand-500" aria-label="Marking progress" value={sheet.marked} max={sheet.examTotal || 1}/>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant={editing ? 'outline' : 'default'} aria-pressed={!editing} disabled={locked}
            onClick={() => setEditing(false)}>Results</Button>
          <Button variant={editing ? 'default' : 'outline'} aria-pressed={editing}
            onClick={() => setEditing(true)}>Written marks</Button>
        </div>
      </header>
      {query.isError && <p role="alert">Refresh failed. <button className="underline" disabled={locked} onClick={() => void query.refetch()}>Retry</button></p>}
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
        {remaining > 0 ? <p className="text-amber-700 dark:text-amber-400">Complete written marks before printing or publishing.</p> :
          sheet.exam.isResultPublished ? <p>Published · Saved corrections will be visible to students.</p> :
          <Button disabled={blocked} variant="outline" onClick={() => {
            if (window.confirm('Publish this exam for all batches without sending SMS?')) publish.mutate();
          }}>Publish without SMS</Button>}
        {editing && <label className="flex items-center gap-2"><input type="checkbox" checked={pending} disabled={locked}
          onChange={e => { setPage(1); setPending(e.target.checked); }}/>Pending only</label>}
      </div>
      {editing && <>
        <p className="text-xs text-muted-foreground">MCQ includes penalties. Leave blank for pending or enter 0 for zero marks. Press Enter for the next student.</p>
        <div className="divide-y divide-border text-sm tabular-nums">
          <div className="hidden sm:grid grid-cols-[minmax(0,1fr)_100px_110px_130px_110px] items-center gap-2 py-3 text-muted-foreground">
            <span>Roll · Student</span><span>Source</span><span>Net MCQ</span><span>Written / {max}</span><span>Total</span>
          </div>
          {rows.map((r, index) => (
            <div key={r._id} className="grid grid-cols-3 sm:grid-cols-[minmax(0,1fr)_100px_110px_130px_110px] items-center gap-2 py-3">
              <div className="col-span-2 sm:col-span-1 break-words"><strong>{r.roll || '—'}</strong> · {r.name}</div>
              <span className="w-fit rounded-md bg-muted px-2 py-1 text-xs">{r.submissionSource === 'omr' ? 'OMR' : 'Online'}</span>
              <span><span className="block sm:hidden text-xs text-muted-foreground">Net MCQ</span>{r.netMcqMarks} / {format(r.totalMarks - max)}</span>
              <label>
                <span className="block sm:hidden text-xs text-muted-foreground">Written / {max}</span>
                <Input type="text" inputMode="decimal" autoComplete="off" aria-label={'Written marks for ' + r.roll + ' ' + r.name}
                  aria-invalid={r.invalid} placeholder="—" value={r.value} disabled={busy || query.isFetching}
                  ref={el => { inputs.current[index] = el; }}
                  className={r.invalid ? 'border-destructive' : r.draft ? 'border-brand-500' : ''}
                  onKeyDown={e => {
                    if (e.key !== 'Enter' || r.invalid) return;
                    e.preventDefault();
                    const next = inputs.current[index + 1];
                    if (next) { next.focus(); next.select(); } else saveButton.current?.focus();
                  }}
                  onChange={e => {
                    const value = e.target.value.trim();
                    setDrafts(prev => {
                      const next = {...prev};
                      if (value === String(r.writtenMarks ?? '')) delete next[r._id];
                      else next[r._id] = {value, revision: prev[r._id]?.revision ?? r.writtenRevision};
                      return next;
                    });
                  }}/>
                {r.invalid && <span className="text-xs text-destructive">Enter 0–{max}, up to 2 decimals.</span>}
              </label>
              <span className="font-semibold"><span className="block sm:hidden text-xs text-muted-foreground">Total</span>
                {r.invalid ? '—' : r.total === null ? <span className="text-xs text-muted-foreground">Pending</span> : r.total + ' / ' + r.totalMarks}
              </span>
            </div>
          ))}
          {!rows.length && <p className="py-6 text-center text-muted-foreground">No matching students.</p>}
        </div>
        {sheet.page > 1 || sheet.totalPages > 1 ? <div className="flex items-center justify-between text-sm">
          <Button variant="outline" disabled={locked || sheet.page <= 1} onClick={() => setPage(sheet.page - 1)}>Previous</Button>
          {sheet.total} students
          <Button variant="outline" disabled={locked || sheet.page >= sheet.totalPages} onClick={() => setPage(sheet.page + 1)}>Next</Button>
        </div> : null}
        <footer className="sticky bottom-2 z-10 flex flex-wrap items-center gap-2 rounded-xl border border-border bg-card p-3 shadow-md">
          <div className="mr-auto text-sm" aria-live="polite">{stale ? 'Results changed. Discard and reload.' :
            count ? count + ' unsaved · Save before changing filters' : 'Saving does not send SMS'}</div>
          {!!count && <Button variant="outline" disabled={busy} onClick={() => {
            if (window.confirm('Discard unsaved marks and reload?')) { setDrafts({}); void query.refetch(); }
          }}>Discard</Button>}
          <Button ref={saveButton} disabled={busy || stale || !count || rows.some(r => r.invalid)}
            onClick={() => {
              if (!sheet.exam.isResultPublished || window.confirm('Apply these corrections to published results without sending SMS?')) save.mutate();
            }}>{save.isPending ? 'Saving…' : 'Save marks'}</Button>
        </footer>
      </>}
    </section>
  );
}
