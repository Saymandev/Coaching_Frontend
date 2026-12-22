'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { X } from 'lucide-react';
import { Field,buttonClass,cardClass,inputClass,primaryClass } from './routine-ui';
import { routineApi,formatError,dayLabel,entryInput,type Setup,type Entry,type EntryInput,type ActualExam,type Suggestions,type Day } from './routine-api';

export function EntryEditor({initial,date,setup,exams,onClose,onSave,busy,editing}:{initial:EntryInput;date:string;setup:Setup;exams:ActualExam[];onClose:()=>void;onSave:(date:string,entry:EntryInput)=>void;busy:boolean;editing:boolean}){
  const [entry,setEntry]=useState(initial);
  const [selectedDate,setSelectedDate]=useState(date);
  const [topicSearch,setTopicSearch]=useState('');
  const [batchSearch,setBatchSearch]=useState('');
  const topics=useQuery({queryKey:['routine','common',entry.batchIds.slice().sort()],queryFn:()=>routineApi.commonTopics(entry.batchIds),enabled:entry.batchIds.length>0,retry:false});
  const set=<K extends keyof EntryInput>(k:K,v:EntryInput[K])=>setEntry(p=>({...p,[k]:v}));
  const toggleBatch=(id:string)=>setEntry(p=>({...p,batchIds:p.batchIds.includes(id)?p.batchIds.filter(v=>v!==id):[...p.batchIds,id],topicIds:[],examId:null}));
  const available=(topics.data||[]).filter(t=>[t.name,t.path].some(x=>x.toLowerCase().includes(topicSearch.toLowerCase())));
  const eligibleExams=exams.filter(e=>e.date===selectedDate&&entry.batchIds.every(id=>e.batchIds.includes(id)));
  return <section className={cardClass+' print:hidden space-y-4'} aria-label={editing?'Edit routine entry':'New routine entry'}>
    <div className="flex items-center justify-between gap-2"><div><h2 className="text-lg font-semibold">{editing?'Edit session':'Add routine session'}</h2><p className="text-sm text-muted-foreground">{dayLabel(selectedDate)}</p></div><button type="button" className={buttonClass} onClick={onClose} disabled={busy} aria-label="Close editor"><X className="h-4 w-4"/></button></div>
    <form className="space-y-4" onSubmit={e=>{e.preventDefault();onSave(selectedDate,entry);}}>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Field label="Session type"><select className={inputClass} value={entry.kind} onChange={e=>setEntry(p=>({...p,kind:e.target.value as EntryInput['kind'],examId:null}))}><option value="class">Class</option><option value="exam">Exam plan</option></select></Field>
        <Field label="Date"><input className={inputClass} type="date" required disabled={editing} value={selectedDate} onChange={e=>{setSelectedDate(e.target.value);set('examId',null)}}/></Field>
        <Field label="Start time"><input className={inputClass} type="time" required value={entry.start} onChange={e=>set('start',e.target.value)}/></Field>
        <Field label="End time"><input className={inputClass} type="time" required value={entry.end} onChange={e=>set('end',e.target.value)}/></Field>
      </div>
      <Field label="Session title"><input className={inputClass} required maxLength={160} placeholder="e.g. Physics · Vector" value={entry.title} onChange={e=>set('title',e.target.value)}/></Field>
      <div className="grid gap-3 sm:grid-cols-2"><Field label="Teacher (optional)"><select className={inputClass} value={entry.teacherId||''} onChange={e=>set('teacherId',e.target.value||null)}><option value="">Not assigned</option>{setup.teachers.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select></Field><Field label="Room (optional)"><input className={inputClass} maxLength={80} value={entry.room} onChange={e=>set('room',e.target.value)} placeholder="Room 1"/></Field></div>
      <fieldset className="space-y-2"><legend className="text-sm font-semibold">Batches · {entry.batchIds.length} selected</legend>
        <div className="flex flex-wrap gap-2"><input className={inputClass+' sm:!w-64'} value={batchSearch} aria-label="Search batches" onChange={e=>setBatchSearch(e.target.value)} placeholder="Find batch"/><button type="button" className={buttonClass} disabled={setup.batches.filter(b=>['upcoming','ongoing'].includes(b.status)).length>50} onClick={()=>setEntry(p=>({...p,batchIds:setup.batches.filter(b=>['upcoming','ongoing'].includes(b.status)).map(b=>b.id),topicIds:[],examId:null}))}>All active batches</button><button type="button" className={buttonClass} onClick={()=>setEntry(p=>({...p,batchIds:[],topicIds:[],examId:null}))}>Clear</button></div>
        <div className="flex max-h-36 flex-wrap gap-2 overflow-auto rounded-lg border border-border p-2">{setup.batches.filter(b=>b.name.toLowerCase().includes(batchSearch.toLowerCase())).map(b=><label key={b.id} className="flex items-center gap-2 rounded-md border border-border px-2.5 py-2 text-sm"><input type="checkbox" checked={entry.batchIds.includes(b.id)} disabled={!entry.batchIds.includes(b.id)&&entry.batchIds.length>=50} onChange={()=>toggleBatch(b.id)}/>{b.name}</label>)}</div>
      </fieldset>
      {entry.kind==='exam'&&<Field label="Link existing exam (optional)"><select className={inputClass} value={entry.examId||''} onChange={e=>{const exam=eligibleExams.find(x=>x.id===e.target.value);setEntry(p=>({...p,examId:exam?.id||null,title:exam?.title||p.title}));}}><option value="">Exam plan only — does not create an examination</option>{eligibleExams.map(e=><option key={e.id} value={e.id}>{e.title} · {e.start}</option>)}{entry.examId&&!eligibleExams.some(e=>e.id===entry.examId)&&<option value={entry.examId}>Previously linked exam</option>}</select></Field>}
      <fieldset className="space-y-2"><legend className="text-sm font-semibold">Syllabus topics · {entry.topicIds.length} selected</legend>
        <p className="text-xs text-muted-foreground">Only topics assigned to every selected batch are available. Sessions without topics do not count towards syllabus progress.</p>
        <input aria-label="Search session topics" className={inputClass} value={topicSearch} onChange={e=>setTopicSearch(e.target.value)} placeholder="Search syllabus topics"/>
        {topics.isError&&<p role="alert" className="text-sm text-red-600">{formatError(topics.error)}</p>}
        <div className="grid max-h-56 gap-1 overflow-auto rounded-lg border border-border p-2 sm:grid-cols-2">
          {available.map(t=><label key={t.id} className="flex items-start gap-2 rounded-md p-2 text-sm hover:bg-muted"><input className="mt-1" type="checkbox" checked={entry.topicIds.includes(t.id)} disabled={!entry.topicIds.includes(t.id)&&entry.topicIds.length>=30} onChange={e=>setEntry(p=>({...p,title:p.title||t.name,topicIds:e.target.checked?[...p.topicIds,t.id]:p.topicIds.filter(id=>id!==t.id)}))}/><span>{t.name}<span className="block text-xs text-muted-foreground">{t.path}</span></span></label>)}
          {!available.length&&<p className="p-3 text-sm text-muted-foreground">{topics.isFetching?'Loading topics…':!entry.batchIds.length?'Select batches first.':'No matching common syllabus topics.'}</p>}
        </div>
        {entry.topicIds.some(id=>!topics.data?.some(t=>t.id===id))&&!topics.isFetching&&<div className="flex flex-wrap items-center gap-2 text-xs text-amber-700 dark:text-amber-300">Some selected topics are no longer available.<button type="button" className={buttonClass} onClick={()=>set('topicIds',entry.topicIds.filter(id=>topics.data?.some(t=>t.id===id)))}>Remove unavailable topics</button></div>}
      </fieldset>
      <div className="flex justify-end gap-2"><button type="button" className={buttonClass} disabled={busy} onClick={onClose}>Close</button><button type="submit" className={primaryClass} disabled={busy||!entry.batchIds.length||entry.start>=entry.end||topics.isFetching||entry.topicIds.some(id=>!topics.data?.some(t=>t.id===id))}>{busy?'Saving…':editing?'Save changes':'Save draft'}</button></div>
    </form>
  </section>;
}

export function CompletionEditor({entry,date,setup,busy,onClose,onSave}:{entry:Entry;date:string;setup:Setup;busy:boolean;onClose:()=>void;onSave:(batchId:string,states:{id:string;status:'complete'|'partial'}[])=>void}){
  const [batch,setBatch]=useState(entry.batchIds[0]);
  const initial=()=>Object.fromEntries((entry.completion.find(c=>c.batchId===batch)?.states||[]).map(s=>[s.id,s.status]));
  const [states,setStates]=useState<Record<string,string>>(initial);
  return <section className={cardClass+' print:hidden space-y-4'}>
    <div className="flex items-center justify-between"><div><h2 className="text-lg font-semibold">Record {entry.kind==='class'?'class':'exam'} coverage</h2><p className="text-sm text-muted-foreground">{entry.title} · {dayLabel(date)}</p></div><button className={buttonClass} disabled={busy} onClick={onClose} aria-label="Close coverage editor"><X className="h-4 w-4"/></button></div>
    <Field label="Batch"><select className={inputClass} value={batch} onChange={e=>{setBatch(e.target.value);setStates(Object.fromEntries((entry.completion.find(c=>c.batchId===e.target.value)?.states||[]).map(s=>[s.id,s.status])));}}>{entry.batchIds.map(id=><option key={id} value={id}>{setup.batches.find(b=>b.id===id)?.name||id}</option>)}</select></Field>
    <div className="flex flex-wrap gap-2"><button type="button" className={buttonClass} onClick={()=>setStates(Object.fromEntries(entry.topics.map(t=>[t.id,'complete'])))}>Mark all completed</button><button type="button" className={buttonClass} onClick={()=>setStates({})}>Clear topic coverage</button></div>
    <div className="space-y-2">{entry.topics.map(t=><div key={t.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border p-3"><div><div className="text-sm font-medium">{t.name}</div><div className="text-xs text-muted-foreground">{t.path}</div></div><select aria-label={t.name+' coverage'} className={inputClass+' !w-auto'} value={states[t.id]||'none'} onChange={e=>setStates(s=>({...s,[t.id]:e.target.value}))}><option value="none">Not covered</option><option value="partial">Partial</option><option value="complete">Completed</option></select></div>)}</div>
    {!entry.topics.length&&<p className="text-sm text-muted-foreground">This session has no mapped topics. Completion will not increase the syllabus coverage.</p>}
    <div className="flex justify-end gap-2"><button className={buttonClass} disabled={busy} onClick={onClose}>Close</button><button className={primaryClass} disabled={busy} onClick={()=>onSave(batch,Object.entries(states).filter(([,value])=>value==='complete'||value==='partial').map(([id,status])=>({id,status:status as 'complete'|'partial'})))}>{busy?'Saving…':'Record coverage'}</button></div>
  </section>;
}
const weekdays=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
export function SuggestionPanel({week,setup,days,onApply,busy,onClose}:{week:string;setup:Setup;days:Day[];onApply:(entries:{date:string;entry:EntryInput}[])=>void;busy:boolean;onClose:()=>void}){
  const [batchId,setBatchId]=useState('');
  const [kind,setKind]=useState<'class'|'exam'>('class');
  const [start,setStart]=useState('08:30');
  const [end,setEnd]=useState('09:30');
  const [teacherId,setTeacherId]=useState('');
  const [room,setRoom]=useState('');
  const [selected,setSelected]=useState([0,1,2,3,4]);
  const [result,setResult]=useState<Suggestions|null>(null);
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState('');
  const preview=async()=>{
    setLoading(true);setError('');setResult(null);
    try{setResult(await routineApi.suggest({weekStart:week,batchId,kind,start,end,teacherId:teacherId||null,room,weekdays:selected}));}
    catch(e){setError(formatError(e));}finally{setLoading(false);}
  };
  const changeBatch=(id:string)=>{
    const b=setup.batches.find(b=>b.id===id);setBatchId(id);setTeacherId(b?.teacherId||'');setResult(null);
    if(b&&/^([01]\d|2[0-3]):[0-5]\d$/.test(b.startTime)){setStart(b.startTime);const [h,m]=b.startTime.split(':').map(Number);const endMinutes=Math.min(1439,h*60+m+60);setEnd(String(Math.floor(endMinutes/60)).padStart(2,'0')+':'+String(endMinutes%60).padStart(2,'0'));}
    const indices=weekdays.map((d,i)=>b?.days.some(day=>day.toLowerCase().startsWith(d.toLowerCase()))?i:-1).filter(i=>i>=0);if(indices.length)setSelected(indices);
  };
  return <section className={cardClass+' print:hidden space-y-4'}>
    <div className="flex items-center justify-between"><div><h2 className="text-lg font-semibold">Generate routine drafts</h2><p className="text-sm text-muted-foreground">Rule-based: priority, missing topics, availability and syllabus deadline. One topic per selected time slot.</p></div><button className={buttonClass} disabled={busy||loading} onClick={onClose} aria-label="Close generator"><X className="h-4 w-4"/></button></div>
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <Field label="Batch"><select className={inputClass} value={batchId} onChange={e=>changeBatch(e.target.value)}><option value="">Select batch</option>{setup.batches.map(b=><option key={b.id} value={b.id}>{b.name}</option>)}</select></Field>
      <Field label="Type"><select className={inputClass} value={kind} onChange={e=>{setKind(e.target.value as 'class'|'exam');setResult(null)}}><option value="class">Missing class topics</option><option value="exam">Taught topics awaiting exam</option></select></Field>
      <Field label="Start"><input type="time" className={inputClass} value={start} onChange={e=>{setStart(e.target.value);setResult(null)}}/></Field>
      <Field label="End"><input type="time" className={inputClass} value={end} onChange={e=>{setEnd(e.target.value);setResult(null)}}/></Field>
      <Field label="Teacher"><select className={inputClass} value={teacherId} onChange={e=>{setTeacherId(e.target.value);setResult(null)}}><option value="">Not assigned</option>{setup.teachers.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select></Field>
      <Field label="Room"><input className={inputClass} value={room} maxLength={80} onChange={e=>{setRoom(e.target.value);setResult(null)}}/></Field>
    </div>
    <div className="flex flex-wrap gap-2">{weekdays.map((day,i)=><label key={day} className="rounded-lg border border-border px-3 py-2 text-sm flex items-center gap-2"><input type="checkbox" checked={selected.includes(i)} onChange={e=>{setSelected(p=>e.target.checked?[...p,i]:p.filter(x=>x!==i));setResult(null)}}/>{day}</label>)}</div>
    <button className={primaryClass} disabled={loading||busy||!batchId||!selected.length||!start||!end||start>=end} onClick={()=>void preview()}>{loading?'Generating…':'Preview draft routine'}</button>
    {error&&<p role="alert" className="text-sm text-red-600">{error}</p>}
    {result&&<div className="space-y-3 rounded-lg border border-border p-3">
      <p className="text-sm font-medium">{result.suggestions.length} proposed sessions · {result.remaining} topics remain unscheduled</p>
      {result.suggestions.map(({date,entry})=><div className="flex flex-wrap items-center justify-between gap-2 border-b border-border py-2 text-sm" key={entry.id}><span>{dayLabel(date)} · {entry.start}–{entry.end}</span><strong>{entry.title}</strong></div>)}
      {result.blocked.map(b=><p key={b.date} className="text-xs text-amber-700 dark:text-amber-300">{dayLabel(b.date)}: {b.reason}</p>)}
      <button className={primaryClass} disabled={busy||!result.suggestions.length||!days.length} onClick={()=>onApply(result.suggestions.map(s=>({date:s.date,entry:entryInput(s.entry)})))}>Save {result.suggestions.length} drafts</button>
    </div>}
  </section>;
}
