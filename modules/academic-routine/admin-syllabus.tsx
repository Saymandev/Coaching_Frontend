'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Check, Plus, Search } from 'lucide-react';
import { routineApi, formatError, type Setup, type Syllabus, type Topic, type Progress, type CoverageStatus } from './routine-api';
import { Field, Status, buttonClass, cardClass, inputClass, primaryClass } from './routine-ui';

type TopicDraft=Omit<Topic,'id'>;
const key=(t:Pick<Topic,'chapterId'|'name'>)=>t.chapterId+':'+t.name.normalize('NFC').trim().replace(/\s+/g,' ').toLowerCase();
export function SyllabusEditor({batchId,setup,syllabus,onSaved}:{batchId:string;setup:Setup;syllabus:Syllabus;onSaved:()=>void}){
  const [rows,setRows]=useState<TopicDraft[]>(syllabus.topics);
  const [deadline,setDeadline]=useState(syllabus.deadline||'');
  const [chapter,setChapter]=useState('');
  const [names,setNames]=useState('');
  const [search,setSearch]=useState('');
  const [showArchived,setShowArchived]=useState(false);
  const [copyFrom,setCopyFrom]=useState('');
  const [saving,setSaving]=useState(false);
  const [message,setMessage]=useState('');
  const [error,setError]=useState('');
  const add=()=>{
    const path=setup.chapters.find(c=>c.id===chapter)?.path;
    if(!path){setError('Choose an academic chapter.');return;}
    const items=names.split('\n').map(s=>s.normalize('NFC').trim().replace(/\s+/g,' ')).filter(Boolean);
    if(!items.length||items.some(s=>s.length>160)){setError('Enter one topic per line (maximum 160 characters).');return;}
    const next=new Map(rows.map(r=>[key(r),r]));
    for(const name of items){const t={name,chapterId:chapter,path,priority:3,active:true};const existing=next.get(key(t));next.set(key(t),existing?{...existing,active:true}:t);}
    if(next.size>600){setError('Maximum 600 topics per batch, including archived topics.');return;}
    setRows([...next.values()]);setNames('');setError('');setMessage('Topics added to draft. Save syllabus to apply.');
  };
  const copy=async()=>{
    if(!copyFrom||saving)return;
    setSaving(true);setError('');setMessage('');
    try{
      const source=await routineApi.syllabus(copyFrom);
      const activeChapters=new Set(setup.chapters.map(c=>c.id));
      const next=new Map(rows.map(r=>[key(r),r]));
      for(const topic of source.topics.filter(t=>t.active&&activeChapters.has(t.chapterId))){
        if(!next.has(key(topic)))next.set(key(topic),topic);
      }
      if(next.size>600)throw new Error('Combined syllabus exceeds 600 topics.');
      setRows([...next.values()]);setMessage('Active topics copied to draft. Class and exam progress were not copied.');
    }catch(e){setError(formatError(e));}finally{setSaving(false);}
  };
  const save=async()=>{
    setSaving(true);setError('');setMessage('');
    try{await routineApi.saveSyllabus(batchId,{revision:syllabus.revision,deadline:deadline||null,topics:rows.map(({chapterId,name,priority,active})=>({chapterId,name,priority,active}))});onSaved();}
    catch(e){setError(formatError(e));}finally{setSaving(false);}
  };
  const visible=rows.filter(t=>(showArchived||t.active)&&[t.name,t.path].some(s=>s.toLowerCase().includes(search.toLowerCase())));
  return <div className="grid gap-4 xl:grid-cols-[340px_minmax(0,1fr)]">
    <section className={cardClass+' space-y-4 self-start'}>
      <h2 className="text-lg font-semibold">Add syllabus topics</h2>
      <Field label="Academic chapter"><select className={inputClass} value={chapter} onChange={e=>setChapter(e.target.value)}><option value="">Select subject / paper / chapter</option>{setup.chapters.map(c=><option key={c.id} value={c.id}>{c.path}</option>)}</select></Field>
      {!setup.chapters.length&&<p className="text-sm text-muted-foreground">Create or import academic folders in the existing Question Bank first.</p>}
      <Field label="Topics (one per line)"><textarea className={inputClass+' min-h-32'} maxLength={18000} value={names} onChange={e=>setNames(e.target.value)} placeholder={'ভেক্টরের যোগ\nভেক্টরের বিয়োগ\nডট গুণন'}/></Field>
      <button type="button" className={primaryClass+' w-full'} disabled={saving||!chapter||!names.trim()} onClick={add}><Plus className="h-4 w-4"/> Add topics</button>
      <div className="border-t border-border pt-4 space-y-2">
        <Field label="Copy syllabus from another batch"><select className={inputClass} value={copyFrom} onChange={e=>setCopyFrom(e.target.value)}><option value="">Choose batch</option>{setup.batches.filter(b=>b.id!==batchId).map(b=><option key={b.id} value={b.id}>{b.name}</option>)}</select></Field>
        <button type="button" className={buttonClass+' w-full'} disabled={!copyFrom||saving} onClick={()=>void copy()}>Copy active topics</button>
      </div>
    </section>
    <section className={cardClass+' min-w-0 space-y-4'}>
      <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-lg font-semibold">Batch syllabus</h2><p className="text-sm text-muted-foreground">{rows.filter(t=>t.active).length} active topics · {rows.filter(t=>!t.active).length} archived</p></div><button type="button" className={primaryClass} disabled={saving} onClick={()=>void save()}><Check className="h-4 w-4"/>{saving?'Saving…':'Save syllabus'}</button></div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Syllabus completion deadline"><input className={inputClass} type="date" min="2000-01-01" max="2099-12-31" value={deadline} onChange={e=>setDeadline(e.target.value)}/></Field>
        <Field label="Find topics"><div className="relative"><Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground"/><input className={inputClass+' pl-9'} value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search topic or chapter"/></div></Field>
      </div>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={showArchived} onChange={e=>setShowArchived(e.target.checked)}/> Show archived topics</label>
      {error&&<p role="alert" className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-800 dark:bg-red-950 dark:text-red-200">{error}</p>}
      {message&&<p role="status" className="text-sm text-muted-foreground">{message}</p>}
      <div className="overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-left text-sm"><thead className="bg-muted/60 text-muted-foreground"><tr><th className="p-3 font-medium">Topic / Chapter</th><th className="p-3 font-medium">Priority</th><th className="p-3 font-medium">Status</th></tr></thead><tbody className="divide-y divide-border">
          {visible.map(t=><tr key={key(t)} className={t.active?'':'opacity-65'}><td className="p-3"><div className="font-medium">{t.name}</div><div className="mt-0.5 text-xs text-muted-foreground">{t.path}</div></td><td className="p-3"><select aria-label={'Priority '+t.name} className={inputClass+' !w-auto'} value={t.priority} onChange={e=>setRows(r=>r.map(x=>key(x)===key(t)?{...x,priority:Number(e.target.value)}:x))}>{[1,2,3,4,5].map(n=><option key={n} value={n}>{n===5?'5 · Highest':n}</option>)}</select></td><td className="p-3"><button type="button" className={buttonClass} onClick={()=>setRows(r=>r.map(x=>key(x)===key(t)?{...x,active:!x.active}:x))}>{t.active?'Archive':'Restore'}</button></td></tr>)}
          {!visible.length&&<tr><td colSpan={3} className="p-10 text-center text-muted-foreground">{rows.length?'No matching topics.':'Add topics to define the required syllabus for this batch.'}</td></tr>}
        </tbody></table>
      </div>
    </section>
  </div>;
}

export function ProgressPanel({progress,setup}:{progress:Progress;setup:Setup}){
  const [filter,setFilter]=useState('all');
  const [search,setSearch]=useState('');
  const [compareIds,setCompareIds]=useState<string[]>([]);
  const [compareRequest,setCompareRequest]=useState<string[]>([]);
  const comparison=useQuery({queryKey:['routine','compare',compareRequest],queryFn:()=>routineApi.compare(compareRequest),enabled:compareRequest.length>0,staleTime:0,retry:false});
  const s=progress.summary;
  const stats=[['Total topics',s.total],['Classes completed',s.completed],['Class topics remaining',s.remaining],['Exam pending after class',s.examPending]];
  const topics=progress.topics.filter(t=>(filter==='all'||(filter==='missing'&&t.classStatus==='missing')||(filter==='remaining'&&t.classStatus!=='complete')||(filter==='exam'&&t.classStatus==='complete'&&t.examStatus!=='complete'))&&[t.name,t.path].some(v=>v.toLowerCase().includes(search.toLowerCase())));
  const subjects=new Map<string,{total:number;done:number;tested:number}>();
  for(const t of progress.topics){const subject=t.path.split(' / ')[0];const prev=subjects.get(subject)||{total:0,done:0,tested:0};prev.total++;if(t.classStatus==='complete')prev.done++;if(t.examStatus==='complete')prev.tested++;subjects.set(subject,prev);}
  const statusFilter=(v:string)=>v as CoverageStatus;
  return <div className="space-y-4">
    {!progress.configured&&<div className={cardClass+' text-sm text-muted-foreground'}>This batch has no active syllabus. Configure topics before measuring progress.</div>}
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{stats.map(([label,value])=><div key={label} className={cardClass}><p className="text-sm text-muted-foreground">{label}</p><p className="mt-2 text-3xl font-semibold tabular-nums">{value}</p></div>)}</div>
    <div className={cardClass+' space-y-4'}>
      <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-lg font-semibold">Subject coverage</h2><span className="text-sm text-muted-foreground">{s.percent===null?'Not configured':s.percent+'% taught'}{progress.deadline?' · Due '+progress.deadline:''}</span></div>
      {[...subjects].map(([name,data])=><div key={name} className="space-y-2"><div className="flex justify-between gap-2 text-sm"><span className="font-medium">{name}</span><span className="text-muted-foreground">{data.done}/{data.total} taught · {data.tested} tested</span></div><div className="h-2 overflow-hidden rounded-full bg-muted"><div style={{width:100*data.done/data.total+'%'}} className="h-full rounded-full bg-emerald-500"/></div></div>)}
    </div>
    <section className={cardClass+' space-y-4'}>
      <div className="flex flex-wrap items-end justify-between gap-3"><h2 className="text-lg font-semibold">Topic coverage</h2><div className="flex flex-wrap gap-2"><select aria-label="Coverage filter" className={inputClass+' !w-auto'} value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">All topics</option><option value="missing">Missing / unscheduled</option><option value="remaining">Class remaining</option><option value="exam">Exam pending</option></select><input className={inputClass+' sm:!w-56'} aria-label="Search topics" placeholder="Search topic" value={search} onChange={e=>setSearch(e.target.value)}/></div></div>
      <div className="overflow-x-auto rounded-lg border border-border"><table className="w-full text-sm text-left"><thead className="bg-muted/60 text-muted-foreground"><tr><th className="p-3 font-medium">Topic</th><th className="p-3 font-medium">Class</th><th className="p-3 font-medium">Exam</th></tr></thead><tbody className="divide-y divide-border">{topics.map(t=><tr key={t.id}><td className="p-3"><div className="font-medium">{t.name}</div><div className="text-xs text-muted-foreground">{t.path}</div></td><td className="p-3"><Status value={statusFilter(t.classStatus)}/></td><td className="p-3"><Status value={statusFilter(t.examStatus)}/></td></tr>)}{topics.length===0&&<tr><td colSpan={3} className="p-8 text-center text-muted-foreground">No matching topics.</td></tr>}</tbody></table></div>
      <p className="text-xs text-muted-foreground">Coverage is based on recorded class/exam completion, not just calendar entries or attendance.</p>
    </section>
    <section className={cardClass+' space-y-4'}>
      <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-lg font-semibold">Compare batches</h2><button type="button" className={primaryClass} disabled={!compareIds.length||comparison.isFetching} onClick={()=>{if(compareRequest.join(',')===compareIds.join(',')){void comparison.refetch();}else setCompareRequest([...compareIds]);}}>{comparison.isFetching?'Comparing…':'Compare selected'}</button></div>
      <div className="flex max-h-44 flex-wrap gap-2 overflow-auto">{setup.batches.map(b=><label key={b.id} className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm"><input type="checkbox" checked={compareIds.includes(b.id)} disabled={!compareIds.includes(b.id)&&compareIds.length>=20} onChange={e=>setCompareIds(p=>e.target.checked?[...p,b.id]:p.filter(id=>id!==b.id))}/>{b.name}</label>)}</div>
      {comparison.isError&&<p role="alert" className="text-sm text-red-600">{formatError(comparison.error)}</p>}
      {comparison.data&&<div className="overflow-auto"><table className="w-full text-sm text-left"><thead className="bg-muted"><tr>{['Batch','Taught','Remaining','Exam pending','Progress'].map(l=><th className="p-3 font-medium" key={l}>{l}</th>)}</tr></thead><tbody className="divide-y divide-border">{comparison.data.map(r=><tr key={r.batchId}><td className="p-3">{setup.batches.find(b=>b.id===r.batchId)?.name||r.batchId}</td><td className="p-3">{r.configured?r.summary.completed+'/'+r.summary.total:'—'}</td><td className="p-3">{r.configured?r.summary.remaining:'—'}</td><td className="p-3">{r.configured?r.summary.examPending:'—'}</td><td className="p-3">{r.summary.percent===null?'Not configured':r.summary.percent+'%'}</td></tr>)}</tbody></table></div>}
    </section>
  </div>;
}
