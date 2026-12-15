'use client';
import { memo, useEffect, useMemo, useRef, useState } from 'react';
import api from '@/lib/api-client';
import { copyPoolQuestion, PoolQuestion } from '@/lib/question-copy';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { MathRenderer } from '@/components/ui/math-renderer';
import { Question } from '@/types/exam';
import { GripVertical, ArrowUp, ArrowDown, X } from 'lucide-react';

function Figure({url,alt}:{url?:string;alt:string}) {
 return url && /^(https?:\/\/|\/(?!\/))/i.test(url) ? <img src={url} alt={alt} loading="lazy" className="max-h-48 max-w-full object-contain"/> : null;
}
export const QuestionDetails = memo(function QuestionDetails({q}:{q:Pick<PoolQuestion,'questionText'|'questionImageUrl'|'options'|'optionImageUrls'|'correctIndex'|'explanation'|'explanationImageUrl'>}) {
 return <div className="space-y-2 text-sm">
  <MathRenderer content={q.questionText || 'Image question'}/><Figure url={q.questionImageUrl} alt="Question figure"/>
  {q.options.map((option,i)=><div key={i} className={'rounded border p-2 '+(i===q.correctIndex?'border-emerald-600/50 bg-emerald-500/5':'')}><div className="flex items-start gap-2"><span className="shrink-0 font-medium">{String.fromCharCode(65+i)}.</span><div className="min-w-0 flex-1"><MathRenderer content={option}/><Figure url={q.optionImageUrls?.[i]} alt={'Option '+(i+1)}/></div>{i===q.correctIndex&&<span className="text-xs text-emerald-700 dark:text-emerald-400">Correct</span>}</div></div>)}
  {q.correctIndex>=0&&q.correctIndex<q.options.length?<div className="font-medium text-emerald-700 dark:text-emerald-400">Correct answer: {String.fromCharCode(65+q.correctIndex)}. <MathRenderer content={q.options[q.correctIndex]||''}/></div>:<p className="text-sm text-destructive">Answer key needs review</p>}
  <div className="rounded-md bg-muted p-2"><p className="mb-1 font-medium">Explanation</p><MathRenderer content={q.explanation||'No explanation provided'}/><Figure url={q.explanationImageUrl} alt="Explanation figure"/></div>
 </div>;
});
export function PreviousQuestionPicker({ onAdd, excludeExamId }: { onAdd: (questions: Question[]) => void; excludeExamId?: string }) {
  const [page, setPage] = useState(1), [search, setSearch] = useState(''), [query, setQuery] = useState('');
  const [exams, setExams] = useState<{ _id: string; title: string }[]>([]), [pages, setPages] = useState(0);
  const [questions, setQuestions] = useState<PoolQuestion[]>([]), [title, setTitle] = useState('');
  const [selected, setSelected] = useState<PoolQuestion[]>([]);
  const [difficulty, setDifficulty] = useState('all'), [marks, setMarks] = useState(1);
  const [questionSearch,setQuestionSearch]=useState(''), [showDetails,setShowDetails]=useState(true);
  const [busy, setBusy] = useState(true), [error, setError] = useState('');
  const [reload, setReload] = useState(0);
  const generation = useRef(0);
  const sourceRequest = useRef<AbortController | null>(null);
  const [visibleLimit,setVisibleLimit]=useState(20);
  const [sourceId,setSourceId]=useState('');
  const drag = useRef<{side:'source'|'selected';id:string}|null>(null);
  useEffect(() => {
    const request = ++generation.current;
    sourceRequest.current?.abort();
    const controller = new AbortController(); sourceRequest.current = controller;
    void api.get('/exam', { params: { page, limit: 10, search: query }, signal:controller.signal }).then(({ data }) => {
      if (request !== generation.current) return;
      setExams(data.data.filter((e: { _id: string }) => e._id !== excludeExamId)); setPages(data.totalPages);
    }).catch(() => { if (request === generation.current) { setExams([]); setError('Could not load exams. Try Search again.'); } })
      .finally(() => { if (request === generation.current) setBusy(false); });
    return () => { generation.current++; sourceRequest.current?.abort(); };
  }, [page, query, excludeExamId, reload]);
  async function load(id: string) {
    const request = ++generation.current;
    sourceRequest.current?.abort(); const controller=new AbortController(); sourceRequest.current=controller;
    setBusy(true); setError(''); setQuestions([]); setTitle(''); setSourceId(id); setVisibleLimit(20);
    try { const { data } = await api.get(`/exam/${id}/question-pool`,{signal:controller.signal});
      if (request === generation.current) { setQuestions(data.questions); setTitle(data.title); }
    } catch { if (request === generation.current) setError('Could not load questions. Select the exam to retry.'); }
    finally { if (request === generation.current) setBusy(false); }
  }
  const visible = useMemo(()=>questions.filter(q => (difficulty === 'all' || q.difficulty === difficulty)&&[q.questionText,...q.options].join(' ').toLowerCase().includes(questionSearch.trim().toLowerCase())),[questions,difficulty,questionSearch]);
  const displayed=visible.slice(0,visibleLimit);
  const ids = useMemo(()=>new Set(selected.map(q=>q.id)),[selected]);
  function changeExamPage(next:number){setBusy(true);setError('');setQuestions([]);setTitle('');setSourceId('');setVisibleLimit(20);setPage(next);}
  function searchExams(){changeExamPage(1);setQuery(search.trim());setReload(v=>v+1);}
  function add(items:PoolQuestion[],before?:string) {
    setSelected(old=>{const seen=new Set(old.map(q=>q.id));const incoming=items.filter(q=>{if(seen.has(q.id))return false;seen.add(q.id);return true;});const index=before?old.findIndex(q=>q.id===before):-1;return index<0?[...old,...incoming]:[...old.slice(0,index),...incoming,...old.slice(index)];});
  }
  function remove(id:string){setSelected(old=>old.filter(q=>q.id!==id));}
  function move(id:string,to:number){setSelected(old=>{const index=old.findIndex(q=>q.id===id);if(index<0||to<0||to>=old.length)return old;const next=[...old];const [item]=next.splice(index,1);next.splice(to,0,item);return next;});}
  function drop(before?:string){const item=drag.current;drag.current=null;if(!item)return;if(item.side==='source'){const q=questions.find(q=>q.id===item.id);if(q)add([q],before);return;}setSelected(old=>{if(item.id===before)return old;const q=old.find(q=>q.id===item.id);if(!q)return old;const next=old.filter(q=>q.id!==item.id);const index=before?next.findIndex(q=>q.id===before):-1;next.splice(index<0?next.length:index,0,q);return next;});}
  function apply(){try{const copies=selected.map(q=>copyPoolQuestion(q,marks));onAdd(copies);setSelected([]);setError('');}catch{setError('A selected question or marks value is invalid. Review the answer key before adding.');}}
  return <section className="rounded-xl border bg-card p-3 sm:p-4 space-y-3">
    <div><h4 className="text-base font-semibold">Previous exam workspace</h4><p className="text-xs text-muted-foreground">Select across previous exams, then drag to reorder your selection. Review all keys and figures before copying. Hard means over 60% wrong with at least 20 answered responses; unrated is not Easy.</p></div>
    <div className="flex flex-wrap gap-2"><Input className="min-w-40 flex-1" aria-label="Search source exams" placeholder="Search exam titles" value={search} onChange={e=>setSearch(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();searchExams();}}}/><Button type="button" disabled={busy} onClick={()=>{searchExams();}}>Search</Button></div>
    {busy&&<p role="status" className="text-sm">Loading…</p>}{error&&<p role="alert" className="text-sm text-destructive">{error}</p>}
    <div className="flex flex-wrap gap-2">{exams.map(e=><Button type="button" variant={sourceId===e._id?'secondary':'outline'} aria-pressed={sourceId===e._id} disabled={busy} key={e._id} onClick={()=>void load(e._id)} className="h-auto whitespace-normal text-left">{e.title}</Button>)}</div>
    {!busy&&!error&&exams.length===0&&<p className="text-sm">No matching exams.</p>}
    <div className="flex flex-wrap items-center gap-2 text-sm"><Button type="button" size="sm" variant="outline" disabled={busy||page===1} onClick={()=>changeExamPage(page-1)}>Previous exams</Button><span>Page {page} / {Math.max(1,pages)}</span><Button type="button" size="sm" variant="outline" disabled={busy||page>=pages} onClick={()=>changeExamPage(page+1)}>Next exams</Button></div>
    <div className="flex flex-wrap gap-2"><Input className="min-w-40 flex-1" aria-label="Search source questions" placeholder="Search questions or options" value={questionSearch} onChange={e=>{setQuestionSearch(e.target.value);setVisibleLimit(20);}}/><select aria-label="Difficulty" className="bg-background border rounded-md px-2 text-sm" value={difficulty} onChange={e=>{setDifficulty(e.target.value);setVisibleLimit(20);}}>{['all','hard','medium','easy','unrated'].map(d=><option key={d} value={d}>{d==='all'?'All difficulties':d}</option>)}</select></div>
    <div className="grid gap-3 lg:grid-cols-2">
      <div className="min-w-0 rounded-lg border">
        <div className="flex flex-wrap items-center gap-2 border-b p-3"><div className="mr-auto"><h5 className="font-semibold text-sm">Available questions</h5><p className="text-xs text-muted-foreground">{title||'Choose a source exam'} · {visible.length} found</p></div><label className="flex gap-1 text-xs"><input type="checkbox" checked={visible.length>0&&visible.every(q=>ids.has(q.id))} disabled={!visible.length} onChange={e=>{if(e.target.checked)add(visible);else{const v=new Set(visible.map(q=>q.id));setSelected(old=>old.filter(q=>!v.has(q.id)));}}}/>Select all matching</label></div>
        <div className="max-h-[55vh] min-h-48 overflow-y-auto space-y-3 p-2">
        {displayed.map(q=><article key={q.id} className="rounded-lg border bg-background p-3 space-y-2">
          <div className="flex gap-2 items-center"><span draggable={!ids.has(q.id)} onDragStart={e=>{drag.current={side:'source',id:q.id};e.dataTransfer.setData('text/plain',q.id);e.dataTransfer.effectAllowed='copy';}} onDragEnd={()=>{drag.current=null;}} title="Drag to selected questions" className="cursor-grab"><GripVertical className="h-4 w-4"/></span><label className="flex flex-1 gap-2 items-center text-xs"><input type="checkbox" checked={ids.has(q.id)} onChange={e=>e.target.checked?add([q]):remove(q.id)}/>Select question · {q.difficulty}</label></div>
          <QuestionDetails q={q}/><Button type="button" size="sm" variant="outline" disabled={ids.has(q.id)} onClick={()=>add([q])}>{ids.has(q.id)?'Selected':'Add question'}</Button>
        </article>)}
        {visible.length>displayed.length&&<Button type="button" className="w-full" variant="outline" onClick={()=>setVisibleLimit(n=>n+20)}>Show 20 more ({displayed.length} of {visible.length})</Button>}
        {!busy&&title&&!visible.length&&<p className="p-4 text-center text-sm text-muted-foreground">No matching questions.</p>}
        </div>
      </div>
      <div className="min-w-0 rounded-lg border">
        <div className="flex flex-wrap items-center gap-2 border-b p-3"><div className="mr-auto"><h5 className="text-sm font-semibold">Selected questions</h5><p className="text-xs text-muted-foreground">{selected.length} unique questions</p></div><label className="text-xs flex gap-1"><input type="checkbox" checked={showDetails} onChange={e=>setShowDetails(e.target.checked)}/>Details</label><Button type="button" size="sm" variant="ghost" disabled={!selected.length} onClick={()=>setSelected([])}>Clear</Button></div>
        <div className="max-h-[55vh] min-h-48 overflow-y-auto p-2 space-y-3">
        {selected.map((q,i)=><article key={q.id} className="rounded-lg border bg-background p-3 space-y-2" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();e.stopPropagation();drop(q.id);}}>
         <div className="flex items-center gap-1"><span draggable onDragStart={e=>{drag.current={side:'selected',id:q.id};e.dataTransfer.setData('text/plain',q.id);e.dataTransfer.effectAllowed='move';}} onDragEnd={()=>{drag.current=null;}} className="cursor-grab"><GripVertical className="h-4 w-4"/></span><span className="flex-1 text-sm font-medium">Question {i+1}</span><Button type="button" size="icon" variant="ghost" aria-label="Move up" disabled={i===0} onClick={()=>move(q.id,i-1)}><ArrowUp className="h-4 w-4"/></Button><Button type="button" size="icon" variant="ghost" aria-label="Move down" disabled={i===selected.length-1} onClick={()=>move(q.id,i+1)}><ArrowDown className="h-4 w-4"/></Button><Button type="button" size="icon" variant="ghost" aria-label="Remove selected question" onClick={()=>remove(q.id)}><X className="h-4 w-4"/></Button></div>
         {showDetails?<QuestionDetails q={q}/>:<MathRenderer content={q.questionText||'Image question'}/>}
        </article>)}
        <div className="rounded-md border border-dashed p-4 text-center text-xs text-muted-foreground" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();drop();}}>Drop questions here to add or move to the end</div>
        </div>
      </div>
    </div>
    <div className="flex flex-wrap items-end gap-3"><label className="block text-xs mr-auto">Marks per copied question<Input type="number" min={1} value={marks} onChange={e=>setMarks(Number(e.target.value))} className="w-24"/></label><Button type="button" disabled={busy||!selected.length||!Number.isFinite(marks)||marks<1} onClick={apply}>Add {selected.length} selected questions to exam</Button></div>
    <p className="text-xs text-muted-foreground">Copies use the existing exam form and are editable before saving. Source exams and historical results remain unchanged.</p>
  </section>;
}
