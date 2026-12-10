'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Eye, Sparkles, X, Lock, Unlock, RefreshCw } from 'lucide-react';
import api from '@/lib/api-client';
import { useBatches } from '@/hooks/api/use-batches';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { MathRenderer } from '@/components/ui/math-renderer';
import { Question } from '@/types/exam';
import { GeneratorSeed } from '@/lib/academic-intelligence-recommendation';

type ExamSource={examId:string;serial:number;title:string;startTime?:string};
type Series={batchAttribution?:string;snapshotId:string;exams:ExamSource[];maxExams:number;asOf:string};
type Candidate={id:string;type:'mcq'|'true_false';questionText:string;questionImageUrl:string;options:string[];optionImageUrls:string[];correctIndex:number;explanation:string;explanationImageUrl:string;difficulty:string;answered:number;wrong:number;wrongRate:number|null;sourceExamIds:string[];allocatedExamId?:string};
type Preview={questions:Candidate[];requested:number;available:number;shortage:number;uniquePool:number;allocations:{examId:string;requested:number;selected:number}[];buckets:{difficulty:string;requested:number;available:number;selected:number}[]};
const styles='h-10 rounded-md border border-border bg-background px-3 text-sm w-full';
const errorText=(err:unknown)=>{const value=(err as {response?:{data?:{message?:unknown}}})?.response?.data?.message;return typeof value==='string'?value:'Request failed. Please retry.';};
const clean=(v:unknown)=>typeof v==='string'?v.trim().normalize('NFC'):'';
function contentKey(q:Question){
 const options=(q.options?.length?q.options:q.type==='true_false'?['True','False']:[]).map(clean);
 return JSON.stringify([q.type,clean(q.questionText),clean(q.questionImageUrl),options,options.map((_,i)=>clean(q.optionImageUrls?.[i]))]);
}
export function uniqueGeneratedQuestions(current:Question[],candidates:Question[]){
 const seen=new Set(current.map(contentKey));
 return candidates.filter(q=>{const key=contentKey(q);if(seen.has(key))return false;seen.add(key);return true;});
}
export function BatchSmartGenerator({onAdd,seed}:{onAdd:(questions:Question[])=>void;seed?:GeneratorSeed}){
 const {batches,isLoading}=useBatches();
 const [batch,setBatch]=useState(seed?.batchId??'');
 return <section className="rounded-xl border bg-card p-4 space-y-3">
  <h4 className="flex items-center gap-2 font-semibold"><Sparkles className="h-4 w-4 text-brand-500"/>Smart Exam Generator</h4>
  <p className="text-sm text-muted-foreground">Select previous exams from a source batch. Subject is optional; the target batch remains in the exam information above.</p>
  <label className="block text-sm">Source batch<select className={styles} value={batch} disabled={isLoading} onChange={e=>setBatch(e.target.value)}><option value="">Select source batch</option>{batches.map((b:{_id:string;name:string})=><option key={b._id} value={b._id}>{b.name}</option>)}</select></label>
  {batch&&<BatchSelection key={batch} batch={batch} onAdd={onAdd} seed={seed}/>}
 </section>;
}
function BatchSelection({batch,onAdd,seed}:{batch:string;onAdd:(questions:Question[])=>void;seed?:GeneratorSeed}){
 const {data:series,isPending,isError,error,refetch}=useQuery<Series>({queryKey:['question-bank-batch-series',batch],queryFn:async({signal})=>(await api.get('/question-bank/batch-generator/series',{params:{batchId:batch},signal})).data,retry:false,staleTime:0});
 if(isPending)return <p role="status" className="text-sm">Loading source exams…</p>;
 if(isError||!series)return <div role="alert" className="rounded-md border p-3 text-sm">{errorText(error)} <Button type="button" size="sm" variant="outline" onClick={()=>void refetch()}>Retry</Button></div>;
 return <GeneratorForm key={series.snapshotId} batch={batch} series={series} onAdd={onAdd} seed={seed}/>;
}
function GeneratorForm({batch,series,onAdd,seed}:{batch:string;series:Series;onAdd:(questions:Question[])=>void;seed?:GeneratorSeed}){
 const [selected,setSelected]=useState<string[]>(()=>seed&&series.exams.length<=series.maxExams?series.exams.map(x=>x.examId):[]),[start,setStart]=useState('1'),[end,setEnd]=useState('10'),[n,setN]=useState('5');
 const [strategy,setStrategy]=useState(seed?.strategy??'mistaken' as string),[count,setCount]=useState(String(seed?.count??100)),[marks,setMarks]=useState('1');
 const [advanced,setAdvanced]=useState(false),[easy,setEasy]=useState('20'),[medium,setMedium]=useState('30');
 const [preview,setPreview]=useState<Preview|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState(''),[expanded,setExpanded]=useState<string|null>(null);
 const [topic,setTopic]=useState(seed?.topic);
 const [locked,setLocked]=useState<string[]>([]);
 const exams=series.exams, total=Number(count), mark=Number(marks), e=Number(easy),m=Number(medium),h=total-e-m;
 const integer=(v:number,min:number,max:number)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
 const validQuota=!advanced||strategy!=='mixed'||(integer(e,0,total)&&integer(m,0,total)&&integer(h,0,total));
 const valid=selected.length>0&&selected.length<=series.maxExams&&integer(total,1,200)&&Number.isFinite(mark)&&mark>=1&&validQuota;
 function change(fn:()=>void){fn();setPreview(null);setLocked([]);setExpanded(null);setError('');}
 function select(rows:ExamSource[]){change(()=>setSelected(rows.map(r=>r.examId)));}
 async function generate(){
   setBusy(true);setError('');setPreview(null);setLocked([]);setExpanded(null);
   try{const {data}=await api.post<Preview>('/question-bank/batch-generator/preview',{batchId:batch,snapshotId:series.snapshotId,examIds:selected,count:total,strategy,...(topic?{topic}:{}),...(advanced&&strategy==='mixed'?{quota:{easy:e,medium:m,hard:h}}:{})});setPreview(data);}
   catch(err){setError(errorText(err));}finally{setBusy(false);}
 }

 async function replaceQuestions(ids:string[]){
   if(!preview||busy||!ids.length)return;
   const current=preview;
   const targets=current.questions.filter(q=>ids.includes(q.id)&&!locked.includes(q.id));
   if(!targets.length)return;
   setBusy(true);setError('');
   try{
     const {data}=await api.post<{replacements:Candidate[];shortage:number}>('/question-bank/batch-generator/preview',{
       batchId:batch,snapshotId:series.snapshotId,examIds:selected,count:targets.length,strategy,...(topic?{topic}:{}),
       excludeIds:current.questions.map(q=>q.id),
       replacementSlots:targets.map(q=>({difficulty:q.difficulty,...(strategy==='equal'?{sourceExamId:q.allocatedExamId}:{})}))
     });
     if(data.shortage||data.replacements.length!==targets.length){
       setError('Not enough alternatives for the same difficulty/source quotas. All original questions were kept.');return;
     }
     const byId=new Map(targets.map((q,i)=>[q.id,data.replacements[i]]));
     setPreview(old=>old===current?{...old,questions:old.questions.map(q=>byId.get(q.id)??q)}:old);
     setExpanded(null);
   }catch(err){setError(errorText(err));}finally{setBusy(false);}
 }

 const sourceTitles=new Map(exams.map(x=>[x.examId,'#'+x.serial+' '+x.title]));
 return <div className="space-y-3">
  <p className="text-xs text-muted-foreground">{exams.length} eligible exams · snapshot {new Date(series.asOf).toLocaleString('en-BD',{timeZone:'Asia/Dhaka'})} · stable serials may contain gaps. Statistics cover the entire source batch, not just the selected range.</p>
  {series.batchAttribution==='snapshot-and-inferred-enrollment'&&<p className="rounded border border-amber-500/40 p-2 text-xs">Batch difficulty includes uniquely inferred historical enrollment membership; not all results have a confirmed batch snapshot. Review candidates before use.</p>}
  <fieldset disabled={busy||locked.length>0} className="space-y-3">
   {topic&&<div className="flex flex-wrap items-center gap-2 rounded-lg border p-2 text-sm"><span className="flex-1">Confirmed topic: {[topic.subject,topic.paper,topic.chapter].filter(Boolean).join(' · ')}</span><Button type="button" size="sm" variant="outline" onClick={()=>change(()=>setTopic(undefined))}>Clear topic filter</Button></div>}
   {seed&&series.exams.length>series.maxExams&&<p className="text-xs text-muted-foreground">Choose up to {series.maxExams} source exams to prepare this recommendation.</p>}
   <div className="flex flex-wrap items-center gap-2">
    <Button type="button" variant="outline" size="sm" onClick={()=>select(exams)}>All exams</Button>
    <Input aria-label="First or latest count" className="w-20" type="number" min={1} max={series.maxExams} value={n} onChange={x=>setN(x.target.value)}/>
    <Button type="button" variant="outline" size="sm" disabled={!integer(Number(n),1,series.maxExams)} onClick={()=>select(exams.slice(0,Number(n)))}>First N</Button>
    <Button type="button" variant="outline" size="sm" disabled={!integer(Number(n),1,series.maxExams)} onClick={()=>select(exams.slice(-Number(n)))}>Latest N</Button>
    <Button type="button" variant="ghost" size="sm" onClick={()=>select([])}>Clear</Button>
   </div>
   <div className="flex flex-wrap items-end gap-2">
    <label className="text-xs">From serial<Input className="w-24" type="number" min={1} value={start} onChange={x=>setStart(x.target.value)}/></label>
    <label className="text-xs">To serial<Input className="w-24" type="number" min={1} value={end} onChange={x=>setEnd(x.target.value)}/></label>
    <Button type="button" size="sm" variant="outline" disabled={!integer(Number(start),1,Number.MAX_SAFE_INTEGER)||!integer(Number(end),Number(start),Number.MAX_SAFE_INTEGER)} onClick={()=>select(exams.filter(x=>x.serial>=Number(start)&&x.serial<=Number(end)))}>Select range</Button>
   </div>
   <div className="max-h-56 overflow-y-auto rounded-lg border divide-y">
    {exams.map(x=><label key={x.examId} className="flex cursor-pointer items-center gap-3 p-2 text-sm"><input type="checkbox" checked={selected.includes(x.examId)} onChange={()=>change(()=>setSelected(old=>old.includes(x.examId)?old.filter(id=>id!==x.examId):[...old,x.examId]))}/><span className="shrink-0 font-mono text-xs text-muted-foreground">#{x.serial}</span><span className="min-w-0 flex-1">{x.title}</span></label>)}
    {!exams.length&&<p className="p-3 text-sm text-muted-foreground">No eligible exams in this batch.</p>}
   </div>
   <p className={'text-xs '+(selected.length>series.maxExams?'text-red-500':'text-muted-foreground')}>{selected.length} selected · maximum {series.maxExams} per generation</p>
   <div className="grid gap-3 sm:grid-cols-3">
    <label className="text-sm">Strategy<select value={strategy} onChange={x=>change(()=>setStrategy(x.target.value))} className={styles}><option value="mistaken">Most mistaken (wrong count)</option><option value="hard">Hard only</option><option value="medium">Medium only</option><option value="easy">Easy only</option><option value="random">Random</option><option value="equal">Equal per source exam</option><option value="mixed">Balanced difficulty</option></select></label>
    <label className="text-sm">Questions<Input type="number" min={1} max={200} value={count} onChange={x=>change(()=>setCount(x.target.value))}/></label>
    <label className="text-sm">Marks per question<Input type="number" min={1} step="any" value={marks} onChange={x=>change(()=>setMarks(x.target.value))}/></label>
   </div>
   {strategy==='mixed'&&<><label className="flex gap-2 text-sm"><input type="checkbox" checked={advanced} onChange={x=>change(()=>setAdvanced(x.target.checked))}/>Custom difficulty quotas</label>{advanced&&<div className="grid grid-cols-3 gap-2"><label className="text-xs">Easy<Input type="number" min={0} value={easy} onChange={x=>change(()=>setEasy(x.target.value))}/></label><label className="text-xs">Medium<Input type="number" min={0} value={medium} onChange={x=>change(()=>setMedium(x.target.value))}/></label><label className="text-xs">Hard<div className="h-10 rounded-md border p-2">{Number.isFinite(h)?h:'—'}</div></label></div>}</>}
   <Button type="button" disabled={!valid||busy||locked.length>0} onClick={()=>void generate()}><Sparkles className="mr-2 h-4 w-4"/>{busy?'Generating…':'Generate & review'}</Button>
  </fieldset>
  {locked.length>0&&<p className="text-xs text-muted-foreground">Unlock all questions before changing generation settings. Locked questions stay in this preview during replacement.</p>}
  {error&&<p role="alert" className="text-sm text-red-500">{error}</p>}
  {preview&&<div className="rounded-lg border p-3 space-y-3">
    <p className="font-medium text-sm">{preview.questions.length} / {preview.requested} questions · {preview.available} eligible · {preview.uniquePool} unique pool</p>
    {preview.shortage>0&&<p role="alert" className="text-sm text-amber-600 dark:text-amber-400">Shortage: {preview.shortage}. No questions were silently substituted. Change settings or explicitly add the available questions.</p>}
    <div className="flex flex-wrap items-center gap-2">
     <span className="text-xs text-muted-foreground">{locked.length} locked · {preview.questions.length-locked.length} unlocked</span>
     <Button type="button" size="sm" variant="outline" disabled={busy||locked.length===preview.questions.length} onClick={()=>setLocked(preview.questions.map(q=>q.id))}>Lock all</Button>
     <Button type="button" size="sm" variant="outline" disabled={busy||!locked.length} onClick={()=>setLocked([])}>Unlock all</Button>
     <Button type="button" size="sm" variant="outline" disabled={busy||!preview.questions.some(q=>!locked.includes(q.id))} onClick={()=>void replaceQuestions(preview.questions.filter(q=>!locked.includes(q.id)).map(q=>q.id))}><RefreshCw className="mr-1 h-4 w-4"/>Regenerate unlocked</Button>
    </div>
    {preview.allocations.map(a=><p key={a.examId} className="text-xs">{sourceTitles.get(a.examId)}: {preview.questions.filter(q=>q.allocatedExamId===a.examId).length}/{a.requested}</p>)}
    {preview.buckets.map(b=><p key={b.difficulty} className="text-xs">{b.difficulty}: {preview.questions.filter(q=>q.difficulty===b.difficulty).length}/{b.requested} · {b.available} available</p>)}
    <div className="max-h-80 overflow-y-auto divide-y">{preview.questions.map(q=><article key={q.id} className="py-2 text-sm">
     <div className="flex gap-2 items-start"><div className="flex-1 min-w-0 break-words"><MathRenderer content={q.questionText||'Image question'}/><p className="text-xs text-muted-foreground">{q.difficulty} · {q.answered} answered · {q.wrongRate===null?'No rated data':(q.wrongRate*100).toFixed(1)+'% wrong'} · {q.allocatedExamId?'Allocated: '+sourceTitles.get(q.allocatedExamId)+' · ':''}{q.sourceExamIds.map(id=>sourceTitles.get(id)).join(', ')}</p></div><Button type="button" variant="ghost" size="icon" aria-label="Preview question" onClick={()=>setExpanded(expanded===q.id?null:q.id)}><Eye className="h-4 w-4"/></Button><Button type="button" variant="ghost" size="icon" disabled={busy} aria-label={locked.includes(q.id)?'Unlock question':'Lock question'} aria-pressed={locked.includes(q.id)} onClick={()=>setLocked(old=>old.includes(q.id)?old.filter(id=>id!==q.id):[...old,q.id])}>{locked.includes(q.id)?<Lock className="h-4 w-4 text-brand-500"/>:<Unlock className="h-4 w-4"/>}</Button><Button type="button" variant="ghost" size="icon" disabled={busy||locked.includes(q.id)} aria-label="Replace question" onClick={()=>void replaceQuestions([q.id])}><RefreshCw className="h-4 w-4"/></Button><Button type="button" variant="ghost" size="icon" disabled={busy||locked.includes(q.id)} aria-label="Remove question" onClick={()=>setPreview(p=>p?{...p,questions:p.questions.filter(x=>x.id!==q.id),shortage:p.shortage+1}:p)}><X className="h-4 w-4"/></Button></div>
     {expanded===q.id&&<div className="space-y-2 p-2">{q.questionImageUrl&&<img src={q.questionImageUrl} alt="Question figure" className="max-h-44 max-w-full"/>}{q.options.map((option,i)=><div key={i}><span>{String.fromCharCode(65+i)}. {i===q.correctIndex?'✓ Source key':''}</span><MathRenderer content={option}/>{q.optionImageUrls[i]&&<img src={q.optionImageUrls[i]} alt={'Option '+(i+1)} className="max-h-32 max-w-full"/>}</div>)}<MathRenderer content={q.explanation||'No explanation'}/>{q.explanationImageUrl&&<img src={q.explanationImageUrl} alt="Explanation" className="max-h-32 max-w-full"/>}</div>}
    </article>)}</div>
    <Button type="button" disabled={!preview.questions.length||!valid||busy} onClick={()=>{onAdd(preview.questions.map(q=>({type:q.type,questionText:q.questionText,questionImageUrl:q.questionImageUrl,options:q.options,optionImageUrls:q.optionImageUrls,correctAnswer:String.fromCharCode(65+q.correctIndex),marks:mark,explanation:q.explanation,explanationImageUrl:q.explanationImageUrl,isGraceMark:false})));setPreview(null);setLocked([]);}}>Add {preview.questions.length} questions to exam</Button>
    <p className="text-xs text-muted-foreground">Review source keys before saving. Exact duplicates already in your exam will be skipped. Nothing is published automatically.</p>
  </div>}
 </div>;
}
