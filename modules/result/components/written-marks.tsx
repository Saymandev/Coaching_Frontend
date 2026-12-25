'use client';

import { useEffect, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import api from '@/lib/api-client';
import { useAuthStore } from '@/store/use-auth-store';

interface Row {
  _id: string;
  name: string;
  roll?: string;
  netMcqMarks: number;
  totalMarks: number;
  writtenMarks?: number;
  writtenAbsent?: boolean;
  studentId?: string;
  isResultPublished?: boolean;
  writtenRevision: number;
  submissionSource?: string;
}
interface Sheet {
  exam: { title: string; writtenMaxMarks: number; isResultPublished: boolean; writtenHold?: boolean;
    writtenExpectOmr?: boolean; writtenOmrCount?: number; examVisibility?: string; endTime: string };
  offline: number;
  released: number;
  data: Row[];
  page: number;
  totalPages: number;
  total: number;
  examTotal: number;
  marked: number;
  absent: number;
}

type Draft = { value: string; absent: boolean; revision: number };
const format = (n: number) => Number(n.toFixed(8));
const errorMessage = (error: any) => String(error?.response?.data?.message || 'Please retry.');

function original(row: Row) {
  return { value: row.writtenAbsent ? '' : String(row.writtenMarks ?? ''),
    absent: !!row.writtenAbsent, revision: row.writtenRevision };
}

function score(row: Row, draft: Draft, max: number, published: boolean) {
  const { value, absent } = draft;
  const marks = absent ? 0 : value === '' ? null : Number(value);
  const invalid = marks === null ? published && row.writtenMarks != null :
    !absent && (!/^\d+(?:\.\d{0,2})?$/.test(value) || marks > max);
  const total = marks === null || invalid ? null : format(row.netMcqMarks + marks);
  return { marks, total, invalid, absent, value };
}

function stash(key: string, value: unknown) {
  try {
    if (value) sessionStorage.setItem(key, JSON.stringify(value));
    else sessionStorage.removeItem(key);
  } catch { /* Private browsing may block local recovery. Server validation is unchanged. */ }
}

function recover(key: string) {
  try { return JSON.parse(sessionStorage.getItem(key) || 'null'); }
  catch { return null; }
}

type Preview = { token: string; count: number; data: {roll: string; name: string; submissionSource: string}[] };
type HistoryItem = { _id: string; name: string; roll: string; by?: string; visibleAt?: string; writtenRevision: number;
  writtenHistory: { revision: number; before: ChangeValue; after: ChangeValue; actor: string; at: string; reason: string; action: string; published?: boolean } };
type ChangeValue = { marks: number | null; absent: boolean };
const display = (value: ChangeValue) => value.absent ? 'Absent' : value.marks ?? 'Pending';

export function useWrittenSheet(examId: string | null, batchId: string | null, source: string, search: string, batchName?: string) {
  const operator = useAuthStore(s => s.user?.id);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [historyPage, setHistoryPage] = useState(1);
  const [selected, setSelected] = useState<Row | null>(null);
  const [restored, setRestored] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(false);
  const [quick, setQuick] = useState(false);
  const [quickLocked, setQuickLocked] = useState(false);
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const client = useQueryClient();
  const { toast } = useToast();
  const count = Object.keys(drafts).length;
  const scope = JSON.stringify([examId, batchId, source, search]);
  const [lastScope, setLastScope] = useState(scope);
  if (lastScope !== scope && !count && !quick && !preview) {
    setLastScope(scope);
    setHistoryPage(1);
    setHistoryOpen(false);
    setSelected(null);
    setPage(1);
    if (JSON.parse(lastScope)[0] !== examId) {
      setPending(false);
      setEditing(false);
    }
  }
  // A debounced filter can settle while an entry is already being typed.
  // Keep the same query and revision until the operator saves or discards it.
  const [currentExam, currentBatch, currentSource, currentSearch] = JSON.parse(count || quick || preview ? lastScope : scope);
  const url = '/result/exam/' + currentExam + '/written';
  const draftKey = JSON.stringify(['written-v1',operator,currentExam,currentBatch,currentSource,currentSearch,page,pending]);
  const quickKey = JSON.stringify(['quick-v1',operator,currentExam,currentBatch,currentSource]);
  const queryKey = ['results', 'written', operator, currentExam, currentBatch, currentSource, currentSearch, page, pending];
  const query = useQuery<Sheet>({
    queryKey,
    enabled: !!examId && !count && !quick,
    refetchOnWindowFocus: !count && !preview,
    refetchInterval: q => {
      const data = q.state.data;
      if (!data || data.exam.writtenHold || data.marked !== data.examTotal || data.released === data.examTotal) return false;
      if ((data.offline || data.exam.writtenExpectOmr || data.exam.examVisibility === 'offline_only') &&
          data.offline !== data.exam.writtenOmrCount) return false;
      return 30000;
    },
    queryFn: async ({ signal }) => (await api.get<Sheet>(url, { signal, params: {
      page, batchId: currentBatch || undefined, search: currentSearch || undefined,
      source: currentSource === 'all' ? undefined : currentSource, pending,
    } })).data,
  });
  const sheet = query.data;
  const max = sheet?.exam.writtenMaxMarks ?? 0;
  const history = useQuery({
    queryKey: ['written-history',operator,currentExam,historyPage],
    enabled: !!currentExam && (historyOpen || quick),
    queryFn: async ({signal}) => (await api.get<{data:HistoryItem[];more:boolean}>(url + '/history', {signal,params:{page:historyPage}})).data,
  });
  useEffect(() => {
    if (!operator || !currentExam || !sheet || restored === draftKey || count || quick) return;
    setRestored(draftKey);
    const cached = recover(draftKey);
    if (!cached || !Object.keys(cached).length) return;
    const valid = Object.keys(cached).every(id => sheet.data.some(r => r._id === id && r.writtenRevision === cached[id].revision));
    if (!valid) {
      toast({title:'Old draft needs review',description:'The saved results or list changed. No marks were overwritten.'});
      return;
    }
    if (window.confirm('Restore unsaved marks for ' + sheet.exam.title + ' on this page?')) {
      setEditing(true);
      setDrafts(cached);
    } else stash(draftKey,null);
  }, [operator,currentExam,sheet,restored,draftKey,count,quick,toast]);
  const dirtyKey = useRef<string | null>(null);
  useEffect(() => {
    if (operator && count) {
      stash(draftKey,drafts);
      dirtyKey.current = draftKey;
    } else if (dirtyKey.current === draftKey) {
      stash(draftKey,null);
      dirtyKey.current = null;
    }
  }, [operator,count,draftKey,drafts]);
  const rows = (sheet?.data ?? []).map(row => {
    const draft = drafts[row._id];
    return { ...row, draft, ...score(row, draft ?? original(row), max, !!row.isResultPublished) };
  });
  const edit = (row: Row, change: Partial<Pick<Draft, 'value' | 'absent'>>) => {
    setDrafts(prev => {
      const next = {...prev};
      const start = original(row);
      const entry = {...(prev[row._id] ?? start), ...change};
      if (entry.value === start.value && entry.absent === start.absent) delete next[row._id];
      else next[row._id] = entry;
      return next;
    });
  };
  const stale = rows.filter(r => r.draft && r.draft.revision === r.writtenRevision).length !== count;
  const refresh = async () => {
    await Promise.all(['written-history','results', 'exam-results', 'exam-result', 'exams', 'exam',
      'academic-leaderboard', 'admin-academic-leaderboard'].map(key => client.invalidateQueries({ queryKey: [key] })));
  };
  const save = useMutation({
    mutationFn: async (reason: string) => {
      const entries = rows.filter(r => r.draft).map(r => ({id: r._id, revision: r.writtenRevision, marks: r.marks, absent: r.absent, reason}));
      await api.patch(url, {entries});
    },
    onSuccess: async () => {
      stash(draftKey,null);
      setDrafts({});
      await refresh();
      toast({ title: 'Written marks saved', description: 'No SMS sent.' });
    },
    onError: (error: any) => toast({title: 'Check your entries', description: errorMessage(error), variant: 'destructive'}),
  });
  const action = useMutation({
    mutationFn: async (body: Record<string, unknown>) => (await api.post(url + '/actions', body)).data,
    onSuccess: async (data, body) => {
      if (body.action === 'preview') { setPreview(data); return; }
      setPreview(null);
      if (quick && body.action === 'undo') await query.refetch();
      await refresh();
      toast({title: body.action === 'absent' ? data.saved + ' marked absent' : body.action === 'undo' ? 'Entry restored' :
        body.action === 'omr-complete' ? 'OMR count confirmed' : 'Results released',description:'No SMS sent.'});
    },
    onError: (error: any) => {
      setPreview(null);
      void refresh();
      toast({title:'Please review the current results',description:errorMessage(error),variant:'destructive'});
    },
  });
  const busy = save.isPending || action.isPending;
  const openEntry = useMutation({
    mutationFn: async (item: HistoryItem) => {
      const {data} = await api.get<Row>(url + '/lookup', {params:{roll:item.roll,batchId:currentBatch || undefined,
        source:currentSource === 'all' ? undefined : currentSource}});
      if (data._id !== item._id || data.writtenRevision !== item.writtenHistory.revision)
        throw new Error('Entry changed');
      return data;
    },
    onSuccess: data => { setSelected(data); setEditing(true); setQuick(true); setQuickLocked(true); },
    onError: () => toast({title:'Check the latest entry and filters',variant:'destructive'}),
  });
  const locked = !!count || busy || quickLocked || !!preview || openEntry.isPending;
  const blocked = locked || !sheet || query.isError || query.isFetching || !sheet.examTotal || sheet.examTotal !== sheet.marked;
  const changeMode = (mode: 'results' | 'sheet' | 'quick') => {
    if (locked) return;
    setSelected(null);
    setEditing(mode !== 'results');
    setQuick(mode === 'quick');
    if (quick && mode !== 'quick') void refresh();
  };
  const onQuickSave = (row: Row, absent: boolean) => {
    // Avoid reloading 50 answer sheets and rankings between two consecutive rolls.
    client.setQueryData<Sheet>(queryKey, old => old && ({ ...old,
      marked: old.marked + Number(row.writtenMarks == null),
      absent: (old.absent || 0) + Number(absent) - Number(!!row.writtenAbsent),
    }));
    void client.invalidateQueries({queryKey: ['results'], refetchType: 'none'});
    setHistoryPage(1);
    void client.invalidateQueries({queryKey:['written-history']});
  };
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

  return { sheet, query, pending, setPending, setPage, editing, changeMode, count, rows, max, stale, edit,
    busy, blocked: blocked || quick, locked: locked || quick, modeLocked: locked || openEntry.isPending, save, action, setDrafts,
    countLocked: locked || query.isFetching || query.isError || openEntry.isPending,
    selected, setSelected, openEntry, quickKey, draftKey, historyOpen, setHistoryOpen, history, historyPage, setHistoryPage,
    preview, setPreview, batchName, search: currentSearch,
    quick, setQuickLocked, onQuickSave, url, batchId: currentBatch, source: currentSource };
}

export function WrittenMarks({ state }: { state: ReturnType<typeof useWrittenSheet> }) {
  const { sheet, query, pending, setPending, setPage, editing, changeMode, count, rows, max, stale,
    busy, locked, save, setDrafts, edit, quick, modeLocked } = state;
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
          <p className="text-sm text-muted-foreground">All batches · {sheet.marked} of {sheet.examTotal} complete · {sheet.absent || 0} absent · {remaining} pending</p>
          <progress className="mt-2 h-1.5 w-full accent-brand-500" aria-label="Marking progress" value={sheet.marked} max={sheet.examTotal || 1}/>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant={editing ? 'outline' : 'default'} aria-pressed={!editing} disabled={modeLocked}
            onClick={() => changeMode('results')}>Results</Button>
          <Button variant={editing && !quick ? 'default' : 'outline'} aria-pressed={editing && !quick} disabled={modeLocked}
            onClick={() => changeMode('sheet')}>Written marks</Button>
          <Button variant={quick ? 'default' : 'outline'} aria-pressed={quick} disabled={modeLocked || query.isFetching || query.isError}
            onClick={() => changeMode('quick')}>Quick entry</Button>
        </div>
      </header>
      {query.isError && <p role="alert">Refresh failed. <button className="underline" disabled={locked} onClick={() => void query.refetch()}>Retry</button></p>}
      {!quick && <Controls state={state} />}
      {quick && <QuickEntry key={state.selected?._id || 'new'} state={state} />}
      <History state={state} />
      {editing && !quick && <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={pending} disabled={locked}
        onChange={e => { setPage(1); setPending(e.target.checked); }}/>Pending only</label>}
      {editing && !quick && <>
        <p className="text-xs text-muted-foreground">MCQ includes penalties. Leave blank for pending, enter 0 for an earned zero or tick Absent for a missed paper. Enter moves to the next student.</p>
        <div className="divide-y divide-border text-sm tabular-nums">
          <div className="hidden sm:grid grid-cols-[minmax(0,1fr)_100px_110px_130px_110px] items-center gap-2 py-3 text-muted-foreground">
            <span>Roll · Student</span><span>Source</span><span>Net MCQ</span><span>Written / {max}</span><span>Total</span>
          </div>
          {rows.map((r, index) => (
            <div key={r._id} className="grid grid-cols-3 sm:grid-cols-[minmax(0,1fr)_100px_110px_130px_110px] items-center gap-2 py-3">
              <div className="col-span-2 sm:col-span-1 break-words"><strong>{r.roll || '—'}</strong> · {r.name}</div>
              <span className="w-fit rounded-md bg-muted px-2 py-1 text-xs">{r.submissionSource === 'omr' ? 'OMR' : 'Online'}</span>
              <span><span className="block sm:hidden text-xs text-muted-foreground">Net MCQ</span>{r.netMcqMarks} / {format(r.totalMarks - max)}</span>
              <div>
                <span className="block sm:hidden text-xs text-muted-foreground">Written / {max}</span>
                <Input type="text" inputMode="decimal" autoComplete="off" aria-label={'Written marks for ' + r.roll + ' ' + r.name}
                  aria-invalid={r.invalid} placeholder={r.absent ? 'Absent' : '—'} value={r.absent ? '' : r.value} disabled={busy || query.isFetching || r.absent}
                  ref={el => { inputs.current[index] = el; }}
                  className={r.invalid ? 'border-destructive' : r.draft ? 'border-brand-500' : ''}
                  onKeyDown={e => {
                    if (e.key !== 'Enter' || r.invalid) return;
                    e.preventDefault();
                    const next = inputs.current.slice(index + 1).find(el => el && !el.disabled);
                    if (next) { next.focus(); next.select(); } else saveButton.current?.focus();
                  }}
                  onChange={e => edit(r, {value: e.target.value.trim()})}/>
                <label className="mt-1 flex items-center gap-1.5 text-xs">
                  <input type="checkbox" aria-label={'Written absent for ' + r.roll + ' ' + r.name}
                    checked={r.absent} disabled={busy || query.isFetching}
                    onChange={e => edit(r, {absent: e.target.checked})}/>Absent
                </label>
                {r.invalid && <span className="text-xs text-destructive">Enter 0–{max}, up to 2 decimals.</span>}
              </div>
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
            if (window.confirm('Discard unsaved marks and reload?')) { stash(state.draftKey,null); setDrafts({}); void query.refetch(); }
          }}>Discard</Button>}
          <Button ref={saveButton} disabled={busy || stale || !count || rows.some(r => r.invalid)}
            onClick={() => {
              const correction = rows.some(r => r.draft && r.writtenMarks != null);
              const reason = correction ? window.prompt('Why are you correcting these marks? Released scores update immediately.')?.trim() : '';
              if (!correction || reason) save.mutate(reason || '');
            }}>{save.isPending ? 'Saving…' : 'Save marks'}</Button>
        </footer>
      </>}
    </section>
  );
}

function QuickEntry({ state }: { state: ReturnType<typeof useWrittenSheet> }) {
  const { url, batchId, source, max, sheet, onQuickSave, setQuickLocked } = state;
  const [roll, setRoll] = useState(state.selected?.roll || '');
  const [row, setRow] = useState<Row | null>(state.selected);
  const [draft, setDraft] = useState<Draft>(state.selected ? original(state.selected) : {value: '', absent: false, revision: 0});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [last, setLast] = useState('');
  const searchBox = useRef<HTMLInputElement>(null);
  const marksBox = useRef<HTMLInputElement>(null);
  const absentBox = useRef<HTMLInputElement>(null);
  const inFlight = useRef(false);
  const published = !!row?.isResultPublished;
  const [resume, setResume] = useState<{roll:string;id:string;draft:Draft} | null>(()=>recover(state.quickKey));
  const preview = row && score(row, draft, max, published);
  const changed = row && preview && (preview.marks !== (row.writtenMarks ?? null) || draft.absent !== !!row.writtenAbsent);
  const canSave = !!changed && preview?.marks != null && !preview.invalid;

  useEffect(() => {
    if (busy) return;
    if (!row) {
      searchBox.current?.focus();
      searchBox.current?.select();
    } else if (draft.absent) {
      absentBox.current?.focus();
    } else {
      marksBox.current?.focus();
      marksBox.current?.select();
    }
  }, [row, busy, draft.absent]);

  useEffect(() => {
    if (row && changed) stash(state.quickKey,{roll,id:row._id,draft});
    else if (row && recover(state.quickKey)?.id === row._id) stash(state.quickKey,null);
  },[state.quickKey,roll,row,changed,draft]);
  const clear = () => {
    stash(state.quickKey,null);
    setResume(null);
    state.setSelected(null);
    setRow(null);
    setRoll('');
    setError('');
    setQuickLocked(false);
  };

  async function submit() {
    if (inFlight.current || !roll.trim()) return;
    if (row && !canSave) return;
    const correction = row && (published || row.writtenMarks != null);
    const reason = correction ? window.prompt('Reason for correcting ' + row.name + ' (' + row.roll + ')' +
      (published ? '. Students will see this update immediately.' : ''))?.trim() : '';
    if (correction && !reason) return;
    inFlight.current = true;
    setQuickLocked(true);
    setBusy(true);
    setError('');
    try {
      if (!row) {
        const { data } = await api.get<Row>(url + '/lookup', {params: {
          roll: roll.trim(), batchId: batchId || undefined, source: source === 'all' ? undefined : source,
        }});
        setRow(data);
        if (resume && resume.id === data._id && resume.draft.revision === data.writtenRevision) {
          setDraft(resume.draft);
        } else {
          if (resume) setError('Draft no longer matches this result. Check the latest marks.');
          setDraft(original(data));
        }
        setResume(null);
      } else if (preview) {
        await api.patch(url, { entries: [{ id: row._id, revision: draft.revision,
          marks: preview.marks, absent: draft.absent, reason }] });
        onQuickSave(row, draft.absent);
        setLast('Saved · ' + row.roll + ' · ' + row.name + ' · Written ' +
          (draft.absent ? 'Absent' : preview.marks) + ' · Total ' + preview.total + '/' + row.totalMarks);
        clear();
      }
    } catch (err) {
      if (!row) setQuickLocked(false);
      setError(errorMessage(err));
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }

  return (
    <form className="space-y-4 border-t border-border pt-4 text-sm" onSubmit={e => { e.preventDefault(); void submit(); }}
      onKeyDown={e => {
        if (e.key === 'Enter' && e.repeat) e.preventDefault();
        if (row && !busy && e.key === 'Escape' && (!changed || window.confirm('Discard this entry?'))) clear();
      }}>
      <p className="text-muted-foreground">Enter the exact roll or student ID, then press Enter. Batch and source filters apply.</p>
      {resume && !row && <div className="flex flex-wrap items-center gap-2">
        Unsaved entry for {resume.roll}
        <Button type="button" variant="outline" onClick={()=>{setRoll(resume.roll);searchBox.current?.focus();}}>Load roll</Button>
        <Button type="button" variant="outline" onClick={clear}>Discard draft</Button>
      </div>}
      <div className="flex items-end gap-2">
        <label className="min-w-0 flex-1 space-y-1 font-medium">
          <span>Roll or student ID</span>
          <Input ref={searchBox} value={roll} maxLength={64} autoComplete="off" placeholder="e.g. 1002"
            disabled={busy || !!row} onChange={e => { setRoll(e.target.value); setError(''); }}/>
        </label>
        {row ? <Button type="button" disabled={busy} variant="outline"
          onClick={() => { if (!changed || window.confirm('Discard this entry?')) clear(); }}>Change roll</Button> :
          <Button type="submit" disabled={busy || !roll.trim()}>{busy ? 'Searching…' : 'Find student'}</Button>}
      </div>
      {row && preview && <div className="space-y-4 rounded-xl border border-border bg-muted/30 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-lg font-semibold">{row.name}</h3>
            <span className="text-muted-foreground">Roll {row.roll} {row.studentId && row.studentId !== row.roll && ' · ' + row.studentId} · {row.submissionSource === 'omr' ? 'OMR' : 'Online'}</span>
          </div>
          <span className="rounded-md border border-border bg-card px-3 py-1 text-xs">
            {row.writtenAbsent ? 'Saved · Absent' : row.writtenMarks == null ? 'Pending' : 'Saved · ' + row.writtenMarks + ' / ' + max}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-4 tabular-nums sm:grid-cols-3">
          <div><p className="text-muted-foreground">Net MCQ</p><strong className="text-lg">{row.netMcqMarks} / {format(row.totalMarks - max)}</strong></div>
          <div className="order-last col-span-2 space-y-2 sm:order-none sm:col-span-1">
            <label className="block space-y-1 font-medium">
              <span>Written / {max}</span>
              <Input ref={marksBox} autoComplete="off" inputMode="decimal" disabled={busy || draft.absent}
                aria-invalid={preview.invalid} placeholder={draft.absent ? 'Absent' : 'Enter marks'}
                value={draft.absent ? '' : draft.value}
                onChange={e => { setDraft({...draft, value:e.target.value.trim()}); setError(''); }}/>
            </label>
            {preview.invalid && <span className="text-destructive">Enter 0–{max}, up to two decimal places.</span>}
            <label className="flex items-center gap-2">
              <input ref={absentBox} type="checkbox" disabled={busy} checked={draft.absent}
                onChange={e => { setDraft({...draft, absent:e.target.checked}); setError(''); }}
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat) void submit(); } }}/>
              Written absent
            </label>
          </div>
          <div><p className="text-muted-foreground">Final total</p>
            <strong className="text-lg">{preview.total == null ? '—' : preview.total + ' / ' + row.totalMarks}</strong>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-muted-foreground">{published ? 'Published corrections are visible immediately.' : 'Enter saves and returns to roll search.'} No SMS sent.</span>
          <Button type="submit" disabled={busy || !canSave}>{busy ? 'Saving…' : 'Save & Next'}</Button>
        </div>
      </div>}
      {error && <p role="alert" className="text-destructive">{error}</p>}
      <p role="status" className="font-medium text-brand-700 dark:text-brand-400">{last}</p>
    </form>
  );
}

type MarkingState = ReturnType<typeof useWrittenSheet>;

function Controls({state}: {state: MarkingState}) {
  const {sheet, batchId, batchName, source, search, preview, setPreview, countLocked, action, editing} = state;
  if (!sheet) return null;
  const {exam, offline, marked, examTotal, released} = sheet;
  const needsOmr = (offline>0 || exam.writtenExpectOmr || exam.examVisibility==='offline_only') &&
    exam.writtenOmrCount !== offline;
  const ready = !needsOmr && marked === examTotal && examTotal>0;
  const scope = (batchId ? batchName || 'Selected batch' : 'All batches');
  const filters = {batchId:batchId || undefined, source:source==='all' ? undefined : source};
  const label = scope + ' · ' + (source==='all' ? 'Online and OMR' : source.toUpperCase());
  const visible = released === examTotal && examTotal>0;
  const beforeEnd = Date.parse(exam.endTime)>Date.now();
  return <div className="space-y-3 text-sm">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <p className="font-medium">{visible ? 'Results released' : exam.writtenHold ? 'Results on hold' : 'Automatic release'}</p>
        <p className="text-muted-foreground">{released || 0} of {examTotal} visible · {offline} offline</p>
        {!visible && <p className="text-xs text-muted-foreground">
          {needsOmr ? 'Confirm all offline imports before release.' :
            !ready ? 'Complete all written marks before release.' : beforeEnd ? 'Waiting for the exam to end.' :
            exam.writtenHold ? 'Ready for review.' : 'Waiting for final checks. No SMS will be sent.'}
        </p>}
      </div>
      {needsOmr && <Button variant="outline" disabled={countLocked} onClick={()=>{
        if (window.confirm('All batches · ' + offline + ' offline results. Have all OMR files and manual scores been entered? This can release completed results automatically.'))
          action.mutate({action:'omr-complete',count:offline});
      }}>Confirm OMR complete</Button>}
      {!visible && exam.writtenHold && ready && <Button disabled={countLocked || beforeEnd} onClick={()=>{
        if (window.confirm('Release results for ' + scope + ' across all sources? Students will be notified without SMS.'))
          action.mutate({action:'release',batchId:batchId || undefined});
      }}>Release · {scope}</Button>}
      {editing && marked<examTotal && !preview &&
        <Button variant="outline" disabled={countLocked || !!search} onClick={()=>action.mutate({action:'preview',...filters})}>
          Review remaining for absence
        </Button>}
    </div>
    {editing && !!search && <p className="text-xs text-muted-foreground">Clear the name or roll search to review bulk absences.</p>}
    {preview && <section aria-label="Confirm written absences" className="space-y-3 rounded-xl border border-amber-500/50 bg-amber-500/5 p-4">
      <h3 className="font-semibold">{preview.count} pending · {label} · All pages</h3>
      <p>Only the students listed below will receive a written absence and zero written marks. Existing scores stay unchanged.</p>
      {preview.count>0 && <ol className="max-h-52 divide-y divide-border overflow-y-auto rounded-lg bg-card px-3">
        {preview.data.map((r,i)=><li key={i} className="flex justify-between gap-3 py-2"><span>{r.roll} · {r.name}</span><span>{r.submissionSource==='omr'?'OMR':'Online'}</span></li>)}
      </ol>}
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" disabled={action.isPending} onClick={()=>setPreview(null)}>Cancel</Button>
        {preview.count>0 && <Button disabled={action.isPending} onClick={()=>
          action.mutate({action:'absent',...filters,count:preview.count,token:preview.token})}>
          Confirm {preview.count} absent
        </Button>}
      </div>
    </section>}
  </div>;
}

function History({state}: {state: MarkingState}) {
  const {history,historyOpen,setHistoryOpen,historyPage,setHistoryPage,quick,action,openEntry,countLocked} = state;
  const open = historyOpen || quick;
  return <section className="space-y-2 text-sm">
    {quick ? <p className="font-semibold">Recent entries · All batches</p> :
      <button type="button" className="font-medium underline underline-offset-4" aria-expanded={open}
        onClick={()=>setHistoryOpen(!open)}>{open?'Hide history':'View marking history'}</button>}
    {open && <>
      {history.isLoading && <p>Loading history…</p>}
      {history.isError && <button className="underline" onClick={()=>void history.refetch()}>Retry history</button>}
      {history.data?.data.length===0 && <p className="text-muted-foreground">No written entries yet.</p>}
      <div className="max-h-64 divide-y divide-border overflow-auto">
        {history.data?.data.map(item=>{
          const change = item.writtenHistory;
          const current = change.revision===item.writtenRevision;
          const reversible = current && (!item.visibleAt || change.before.marks!==null);
          return <div className="flex flex-wrap items-center justify-between gap-2 py-2" key={item._id+':'+change.revision}>
            <div className="min-w-0 break-words">
              <strong>{item.roll} · {item.name}</strong> · {display(change.before)} → {display(change.after)}
              <p className="text-xs text-muted-foreground">{item.by || change.actor} · {new Date(change.at).toLocaleString()} · {change.action}{change.published?' · After release':''}</p>
              {change.reason && <p className="text-xs">{change.reason}</p>}
            </div>
            {current && <div className="flex gap-3">
              <button className="underline disabled:opacity-50" disabled={countLocked} onClick={()=>openEntry.mutate(item)}>Edit</button>
              {reversible && <button className="underline disabled:opacity-50" disabled={countLocked} onClick={()=>{
                const reason=window.prompt('Restore ' + display(change.before) + ' for ' + item.name + ' (' + item.roll + ')? Enter a reason.')?.trim();
                if(reason) action.mutate({action:'undo',id:item._id,revision:change.revision,reason});
              }}>Undo</button>}
            </div>}
          </div>;
        })}
      </div>
      {(historyPage>1 || history.data?.more) && <div className="flex gap-4">
        <button disabled={historyPage<=1} className="underline disabled:opacity-50" onClick={()=>setHistoryPage(historyPage-1)}>Newer</button>
        <button disabled={!history.data?.more} className="underline disabled:opacity-50" onClick={()=>setHistoryPage(historyPage+1)}>Older</button>
      </div>}
    </>}
  </section>;
}
