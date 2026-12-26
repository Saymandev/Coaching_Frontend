'use client';

import { useRef,useState } from 'react';
import Link from 'next/link';
import {useQuery,useQueryClient} from '@tanstack/react-query';
import { CalendarDays,BookOpen,BarChart3,Plus,Copy,CalendarPlus,RefreshCw,ChevronDown } from 'lucide-react';
import api from '@/lib/api-client';
import { routineApi,addDays,dayLabel,dateKey,startOfWeek,emptyEntry,entryInput,formatError,type Entry,type EntryInput,type Day } from '@/modules/academic-routine/routine-api';
import {ActualExamCard,EntryCard,WeekControls,PrintButton,buttonClass,primaryClass,cardClass,inputClass} from '@/modules/academic-routine/routine-ui';
import {WeeklyPrint} from '@/modules/academic-routine/weekly-print';
import {SyllabusEditor,ProgressPanel} from '@/modules/academic-routine/admin-syllabus';
import {EntryEditor,CompletionEditor,SuggestionPanel} from '@/modules/academic-routine/admin-editor';

type Editor={date:string;initial:EntryInput;id?:string;key:number};
type Coverage={date:string;entry:Entry};
type View='routine'|'syllabus'|'progress';

export default function AcademicRoutinePage(){
  const qc=useQueryClient();
  const [view,setView]=useState<View>('routine');
  const [week,setWeek]=useState(startOfWeek);
  const [batchId,setBatchId]=useState('');
  const [matrixFilter,setMatrixFilter]=useState('active');
  const [editor,setEditor]=useState<Editor|null>(null);
  const [coverage,setCoverage]=useState<Coverage|null>(null);
  const [generator,setGenerator]=useState(false);
  const [busy,setBusy]=useState(false);
  const busyRef=useRef(false);
  const [error,setError]=useState('');
  const [notice,setNotice]=useState('');
  const setupQuery=useQuery({queryKey:['routine','setup'],queryFn:routineApi.setup,retry:false,staleTime:60000});
  const weekQuery=useQuery({queryKey:['routine','week',week],queryFn:()=>routineApi.week(week),enabled:view==='routine',retry:false});
  const setup=setupQuery.data;
  const activeBatch=batchId||setup?.batches.find(b=>b.status==='ongoing')?.id||setup?.batches[0]?.id||'';
  const syllabusQuery=useQuery({queryKey:['routine','syllabus',activeBatch],queryFn:()=>routineApi.syllabus(activeBatch),enabled:view==='syllabus'&&!!activeBatch,retry:false});
  const progressQuery=useQuery({queryKey:['routine','progress',activeBatch],queryFn:()=>routineApi.progress(activeBatch),enabled:view==='progress'&&!!activeBatch,retry:false});
  const refresh=async()=>{await qc.invalidateQueries({queryKey:['routine']});};
  const run=async(work:()=>Promise<string>)=>{
    if(busyRef.current)return;
    busyRef.current=true;setBusy(true);setError('');setNotice('');
    try{setNotice(await work());}
    catch(e){setError(formatError(e));}
    finally{try{await refresh();}finally{setBusy(false);busyRef.current=false;}}
  };
  const dayAt=async(date:string)=>{
    const cached=weekQuery.data?.days.find(d=>d.date===date);
    if(cached)return cached;
    const fetched=await routineApi.week(date);
    const found=fetched.days.find(d=>d.date===date);
    if(!found)throw new Error('Could not load target date.');
    return found;
  };
  const mutate=(day:Day,body:Record<string,unknown>,message:string)=>void run(async()=>{await routineApi.mutateDay(day.date,day.revision,body);return message;});
  const openEditor=(date:string,initial:EntryInput,id?:string)=>{setView('routine');setGenerator(false);setCoverage(null);setError('');setEditor({date,initial,id,key:Date.now()});};
  const openCoverage=(date:string,entry:Entry)=>{setEditor(null);setGenerator(false);setCoverage({date,entry});setError('');};
  const changeWeek=(next:string)=>{setWeek(next);setEditor(null);setCoverage(null);setGenerator(false);setError('');setNotice('');};
  const selectView=(next:View)=>{setView(next);setEditor(null);setCoverage(null);setGenerator(false);setError('');setNotice('');};
  const addDrafts=async(entries:{date:string;entry:EntryInput}[])=>{
    const byDay=new Map<string,EntryInput[]>();
    for(const {date,entry} of entries)byDay.set(date,[...(byDay.get(date)||[]),entry]);
    const failures:string[]=[];let saved=0;
    for(const [date,drafts] of byDay){
      try{const d=await dayAt(date);await routineApi.mutateDay(date,d.revision,{action:'create',entries:drafts});saved+=drafts.length;}
      catch(e){failures.push(date+': '+formatError(e));}
    }
    if(failures.length)throw new Error(saved+' drafts saved. '+failures.join(' | '));
    return saved+' draft sessions saved. Review and publish when ready.';
  };
  const copyPrevious=()=>void run(async()=>{
    const previous=await routineApi.week(addDays(week,-7));
    const selected = new Set((setup?.batches||[]).filter(b=>matrixFilter==='all'||(matrixFilter==='active'&&['ongoing','upcoming'].includes(b.status))||b.id===matrixFilter).map(b=>b.id));
    const entries=previous.days.flatMap(d=>d.entries.filter(e=>e.status!=='cancelled'&&!e.examId&&e.batchIds.some(id=>selected.has(id))).map(e=>({date:addDays(d.date,7),entry:{...entryInput(e),batchIds:e.batchIds.filter(id=>selected.has(id))}})));
    if(!entries.length)return 'No previous-week sessions to copy for the selected batches.';
    if(!window.confirm('Copy '+entries.length+' sessions as drafts? Linked existing exams and completion records are not copied.'))return 'Copy cancelled.';
    return addDrafts(entries);
  });
  const notify=(day:Day,e:Entry)=>void run(async()=>{
    const payload={title:e.status==='cancelled'?'Routine session cancelled':'Academic routine update',message:dayLabel(day.date)+' · '+e.start+'–'+e.end+' (Dhaka) · '+e.title+(e.room?' · '+e.room:'')+(e.status==='cancelled'?' — Cancelled':''),target:'batches',batchIds:e.batchIds,category:'ACADEMIC',priority:'NORMAL'};
    const preview=await api.post<{recipientCount:number}>('/notification/target-preview',payload);
    if(!preview.data.recipientCount)return 'No eligible notification recipients.';
    if(!window.confirm('Send an in-app notification to '+preview.data.recipientCount+' students in the selected batches? No SMS will be sent.'))return 'Notification cancelled.';
    const result=await api.post<{recipientCount:number}>('/notification/send-targeted',payload);
    return result.data.recipientCount+' in-app notifications created.';
  });
  const publishWeek=()=>void run(async()=>{
    const drafts=weekQuery.data?.days.filter(d=>d.entries.some(e=>e.status==='draft'))||[];
    const count=drafts.reduce((n,d)=>n+d.entries.filter(e=>e.status==='draft').length,0);
    if(!count)return 'No drafts to publish.';
    if(!window.confirm('Publish all '+count+' drafts in this week, across all batches?'))return 'Publish cancelled.';
    let published=0;const failures:string[]=[];
    for(const d of drafts){try{await routineApi.mutateDay(d.date,d.revision,{action:'publish-all'});published+=d.entries.filter(e=>e.status==='draft').length;}catch(e){failures.push(d.date+': '+formatError(e));}}
    if(failures.length)throw new Error(published+' sessions published. '+failures.join(' | '));
    return published+' sessions published. Student routines are now visible.';
  });
  const tabs=[{id:'routine' as const,label:'Routine',icon:CalendarDays},{id:'syllabus' as const,label:'Batch syllabus',icon:BookOpen},{id:'progress' as const,label:'Syllabus progress',icon:BarChart3}];
  const days=weekQuery.data?.days||[];
  const exams=weekQuery.data?.exams||[];
  const visibleBatches=(setup?.batches||[]).filter(b=>matrixFilter==='all'||matrixFilter==='active'&&['ongoing','upcoming'].includes(b.status)||b.id===matrixFilter);
  const teacherNames=new Map(setup?.teachers.map(t=>[t.id,t.name])||[]);
  const weekDraftCount=days.reduce((n,d)=>n+d.entries.filter(e=>e.status==='draft').length,0);
  const queryError=setupQuery.error|| (view==='routine'?weekQuery.error:view==='syllabus'?syllabusQuery.error:progressQuery.error);
  return <main className="mx-auto min-w-0 space-y-5">
    <header className="flex flex-wrap items-start justify-between gap-4 print:hidden"><div><h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Academic routine</h1><p className="mt-1 text-sm text-muted-foreground">Plan classes and exams, track batch syllabuses and identify missing topics.</p></div><button className={buttonClass} type="button" disabled={busy} onClick={()=>void refresh()}><RefreshCw className="h-4 w-4"/> Refresh</button></header>
    <nav aria-label="Academic routine views" className="flex flex-wrap gap-1 rounded-xl border border-border bg-muted/40 p-1 print:hidden">{tabs.map(t=><button key={t.id} type="button" onClick={()=>selectView(t.id)} className={'flex min-h-10 items-center gap-2 rounded-lg px-4 text-sm font-medium '+(view===t.id?'bg-card text-foreground shadow-sm':'text-muted-foreground hover:text-foreground')} aria-current={view===t.id?'page':undefined}><t.icon className="h-4 w-4"/>{t.label}</button>)}</nav>
    {(error||queryError)&&<div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300 print:hidden">{error||formatError(queryError)} <button className="ml-2 underline" onClick={()=>{setError('');void refresh()}}>Refresh data</button></div>}
    {notice&&<p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300 print:hidden">{notice}</p>}
    {setupQuery.isPending&&<div className="h-64 animate-pulse rounded-xl bg-muted" aria-label="Loading routine setup"/>}
    {setup&&view!=='routine'&&<div className={cardClass+' flex flex-wrap items-center gap-3'}><label htmlFor="routine-batch" className="text-sm font-medium">Batch</label><select id="routine-batch" className={inputClass+' sm:!w-72'} value={activeBatch} onChange={e=>setBatchId(e.target.value)}>{setup.batches.map(b=><option key={b.id} value={b.id}>{b.name}</option>)}</select>{!setup.chapters.length&&<Link href="/admin/question-bank" className="text-sm text-primary underline">Manage academic folders</Link>}</div>}
    {setup&&view==='syllabus'&&!activeBatch&&<p className={cardClass+' text-sm text-muted-foreground'}>Create a batch before setting up a syllabus.</p>}
    {setup&&view==='syllabus'&&!!activeBatch&&(syllabusQuery.isPending?<div className="h-64 animate-pulse rounded-xl bg-muted"/>:syllabusQuery.data&&<SyllabusEditor key={activeBatch+':'+syllabusQuery.data.revision} batchId={activeBatch} setup={setup} syllabus={syllabusQuery.data} onSaved={()=>{setNotice('Batch syllabus saved.');void refresh()}}/>)}
    {setup&&view==='progress'&&!activeBatch&&<p className={cardClass+' text-sm text-muted-foreground'}>Create a batch and its syllabus before viewing progress.</p>}
    {setup&&view==='progress'&&!!activeBatch&&(progressQuery.isPending?<div className="h-64 animate-pulse rounded-xl bg-muted"/>:progressQuery.data&&<ProgressPanel key={activeBatch} progress={progressQuery.data} setup={setup}/>)}
    {setup&&view==='routine'&&<>
      <div className={cardClass+' flex flex-wrap items-center justify-between gap-3 print:hidden'}>
        <WeekControls week={week} onChange={changeWeek}/>
        <div className="flex flex-wrap gap-2"><select aria-label="Filter routine batches" className={inputClass+' !w-auto max-w-full'} value={matrixFilter} onChange={e=>setMatrixFilter(e.target.value)}><option value="active">All active batches</option><option value="all">All batches</option>{setup.batches.map(b=><option key={b.id} value={b.id}>{b.name}</option>)}</select><PrintButton/><button className={primaryClass} disabled={busy} type="button" onClick={()=>openEditor(days.find(d=>d.date===dateKey())?.date||week,emptyEntry(matrixFilter==='all'||matrixFilter==='active'?[]:[matrixFilter]))}><Plus className="h-4 w-4"/> Add session</button></div>
      </div>
      <div className="flex flex-wrap gap-2 print:hidden"><button className={buttonClass} disabled={busy||weekQuery.isPending} onClick={()=>{setEditor(null);setCoverage(null);setGenerator(v=>!v)}}><CalendarPlus className="h-4 w-4"/> Generate drafts</button><button className={buttonClass} disabled={busy||weekQuery.isPending} onClick={copyPrevious}><Copy className="h-4 w-4"/> Copy previous week</button><button className={primaryClass} disabled={busy||!weekDraftCount} onClick={publishWeek}>Publish week ({weekDraftCount})</button></div>
      {generator&&<SuggestionPanel key={week} week={week} setup={setup} days={days} busy={busy} onClose={()=>setGenerator(false)} onApply={entries=>void run(async()=>{const message=await addDrafts(entries);setGenerator(false);return message;})}/>}
      {editor&&<EntryEditor key={editor.key} initial={editor.initial} date={editor.date} setup={setup} exams={exams} editing={!!editor.id} busy={busy} onClose={()=>setEditor(null)} onSave={(date,entry)=>void run(async()=>{const d=await dayAt(date);await routineApi.mutateDay(date,d.revision,editor.id?{action:'edit',id:editor.id,entry}:{action:'create',entries:[entry]});setEditor(null);if(!days.some(d=>d.date===date))setWeek(startOfWeek(date));return editor.id?'Session updated.':'Draft session saved.';})}/>}
      {coverage&&<CompletionEditor key={coverage.entry.id} entry={coverage.entry} date={coverage.date} setup={setup} busy={busy} onClose={()=>setCoverage(null)} onSave={(batchId,states)=>void run(async()=>{const d=await dayAt(coverage.date);await routineApi.mutateDay(d.date,d.revision,{action:'complete',id:coverage.entry.id,batchId,states});setCoverage(null);return 'Coverage recorded.';})}/>}
      <section id="routine-print" className={cardClass+' min-w-0 space-y-3'}>
        {days.length>0 && <WeeklyPrint days={days} exams={exams} batches={visibleBatches} teachers={teacherNames}/>}
        <div className="flex flex-wrap items-center justify-between gap-2"><div><h2 className="text-lg font-semibold">Weekly timetable</h2><p className="text-sm text-muted-foreground">{dayLabel(week)} – {dayLabel(addDays(week,6))} · Asia/Dhaka</p></div><div className="flex flex-wrap gap-3 text-xs text-muted-foreground"><span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-blue-500"/> Class</span><span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-amber-500"/> Exam plan</span><span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-violet-500"/> Existing exam</span></div></div>
        {weekQuery.isPending?<div className="h-64 animate-pulse rounded-lg bg-muted"/>:!days.length?<p className="py-8 text-center text-sm text-muted-foreground">Unable to load the weekly timetable.</p>:!visibleBatches.length?<p className="py-8 text-center text-sm text-muted-foreground">No matching batches. Choose all batches or create a batch.</p>:<>
          <div className="hidden overflow-x-auto rounded-lg border border-border lg:block" data-routine-scroll>
            <table className="w-full border-collapse text-left" style={{minWidth:Math.max(700,visibleBatches.length*200+125)}}><thead><tr className="bg-muted/60"><th className="sticky left-0 z-10 min-w-28 border-r border-border bg-muted p-3 text-xs font-medium">Date</th>{visibleBatches.map(b=><th key={b.id} className="min-w-[190px] border-r border-border p-3 text-sm font-medium">{b.name}</th>)}</tr></thead><tbody>{days.map(d=><tr key={d.date} className="border-t border-border align-top"><th className="sticky left-0 z-10 border-r border-border bg-card p-3 text-sm font-medium"><div>{dayLabel(d.date)}</div>{d.date===dateKey()&&<span className="mt-1 inline-block rounded-md bg-brand-500/10 px-2 py-0.5 text-xs text-brand-600">Today</span>}</th>{visibleBatches.map(b=><td key={b.id} className="border-r border-border p-2"><div className="space-y-2">
              {d.entries.filter(e=>e.batchIds.includes(b.id)).sort((a,b)=>a.start.localeCompare(b.start)).map(e=><div key={e.id} draggable={!busy&&e.status!=='cancelled'&&!e.completion.length} onDragStart={event=>{event.dataTransfer.setData('text/plain',JSON.stringify({date:d.date,id:e.id}));event.dataTransfer.effectAllowed='copy';}}>
                <EntryCard entry={e} teacherName={e.teacherId?teacherNames.get(e.teacherId):null}>{e.status!=='cancelled'&&exams.some(x=>x.date===d.date&&x.id!==e.examId&&x.start<e.end&&(x.start>=e.start||(Number(x.start.slice(0,2))*60+Number(x.start.slice(3))+Number(x.durationMinutes||1)>Number(e.start.slice(0,2))*60+Number(e.start.slice(3))))&&x.batchIds.some(id=>e.batchIds.includes(id)))&&<p className="text-xs font-medium text-amber-800 dark:text-amber-300">Existing exam overlaps this session.</p>}<EntryActions e={e} d={d} busy={busy} openEditor={openEditor} openCoverage={openCoverage} mutate={mutate} notify={notify}/></EntryCard>
              </div>)}
              {exams.filter(e=>e.date===d.date&&e.batchIds.includes(b.id)&&!d.entries.some(r=>r.status!=='cancelled'&&r.examId===e.id&&r.batchIds.includes(b.id)&&r.start===e.start)).map(e=><ActualExamCard key={e.id} exam={e}/>)}
              <button type="button" className="print-hidden w-full min-h-9 rounded-md border border-dashed border-border text-xs text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-50" disabled={busy} onDragOver={event=>{event.preventDefault();event.dataTransfer.dropEffect='copy';}} onDrop={event=>{event.preventDefault();try{const parsed=JSON.parse(event.dataTransfer.getData('text/plain'));const source=days.find(day=>day.date===parsed.date)?.entries.find(x=>x.id===parsed.id);if(source&&!source.completion.length&&source.status!=='cancelled')openEditor(d.date,{...entryInput(source),batchIds:[b.id],examId:null,topicIds:source.batchIds.includes(b.id)?source.topics.map(t=>t.id):[]});}catch{/* Ignore external drops. */}}} onClick={()=>openEditor(d.date,{...emptyEntry([b.id]),teacherId:b.teacherId})}><Plus className="mr-1 inline h-3.5 w-3.5"/> Add / drop copy</button>
            </div></td>)}</tr>)}</tbody></table>
          </div>
          <div className="space-y-3 lg:hidden" data-routine-mobile>{days.map(d=><section key={d.date} className="space-y-2 rounded-lg border border-border p-3"><div className="flex items-center justify-between"><h3 className="font-semibold">{dayLabel(d.date)}</h3><button className={buttonClass+' print-hidden'} disabled={busy} onClick={()=>openEditor(d.date,emptyEntry(matrixFilter==='all'||matrixFilter==='active'?[]:[matrixFilter]))}><Plus className="h-4 w-4"/> Add</button></div>{d.entries.filter(e=>e.batchIds.some(id=>visibleBatches.some(b=>b.id===id))).sort((a,b)=>a.start.localeCompare(b.start)).map(e=><div key={e.id}><div className="mb-1 text-xs text-muted-foreground">{e.batchIds.map(id=>setup.batches.find(b=>b.id===id)?.name||id).join(', ')}</div><EntryCard entry={e} teacherName={e.teacherId?teacherNames.get(e.teacherId):null}>{e.status!=='cancelled'&&exams.some(x=>x.date===d.date&&x.id!==e.examId&&x.start<e.end&&(x.start>=e.start||(Number(x.start.slice(0,2))*60+Number(x.start.slice(3))+Number(x.durationMinutes||1)>Number(e.start.slice(0,2))*60+Number(e.start.slice(3))))&&x.batchIds.some(id=>e.batchIds.includes(id)))&&<p className="text-xs font-medium text-amber-800 dark:text-amber-300">Existing exam overlaps this session.</p>}<EntryActions e={e} d={d} busy={busy} openEditor={openEditor} openCoverage={openCoverage} mutate={mutate} notify={notify}/></EntryCard></div>)}{exams.filter(e=>e.date===d.date&&e.batchIds.some(id=>visibleBatches.some(b=>b.id===id))).map(e=><ActualExamCard key={e.id} exam={e}/>)}{!d.entries.some(e=>e.batchIds.some(id=>visibleBatches.some(b=>b.id===id)))&&!exams.some(e=>e.date===d.date&&e.batchIds.some(id=>visibleBatches.some(b=>b.id===id)))&&<p className="text-sm text-muted-foreground">No sessions planned.</p>}</section>)}</div>
        </>}
      </section>
      <div className="text-xs text-muted-foreground print:hidden">Existing exam schedules are read-only here. Exam plans do not create assessments. Drag a session onto another cell to copy it as a new draft.</div>
      <Link className="inline-flex text-sm text-primary underline print:hidden" href="/admin/exams">Manage existing exams</Link>
    </>}
  </main>;
}
function EntryActions({e,d,busy,openEditor,openCoverage,mutate,notify}:{e:Entry;d:Day;busy:boolean;openEditor:(date:string,entry:EntryInput,id?:string)=>void;openCoverage:(date:string,entry:Entry)=>void;mutate:(day:Day,body:Record<string,unknown>,message:string)=>void;notify:(day:Day,e:Entry)=>void}){
  const elapsed=Date.parse(d.date+'T'+e.end+':00+06:00')<=Date.now();
  return <details className="print-hidden pt-1"><summary className="cursor-pointer text-xs font-medium list-none flex items-center justify-between">Actions <ChevronDown className="h-3 w-3"/></summary><div className="mt-2 flex flex-wrap gap-1">
    {e.status!=='cancelled'&&!e.completion.length&&<button type="button" disabled={busy} className="rounded-md bg-background/80 px-2 py-1 text-xs text-foreground" onClick={()=>openEditor(d.date,entryInput(e),e.id)}>Edit</button>}
    {e.status==='draft'&&<><button type="button" disabled={busy} className="rounded-md bg-emerald-700 px-2 py-1 text-xs text-white" onClick={()=>mutate(d,{action:'publish',id:e.id},'Session published.')}>Publish</button><button type="button" disabled={busy} className="rounded-md bg-background/80 px-2 py-1 text-xs text-red-600" onClick={()=>{if(window.confirm('Delete this draft?'))mutate(d,{action:'delete',id:e.id},'Draft deleted.')}}>Delete</button></>}
    {e.status==='published'&&elapsed&&<button type="button" disabled={busy} className="rounded-md bg-emerald-700 px-2 py-1 text-xs text-white" onClick={()=>openCoverage(d.date,e)}>Record coverage</button>}
    {e.status==='published'&&!e.completion.length&&<button type="button" disabled={busy} className="rounded-md bg-background/80 px-2 py-1 text-xs text-red-600" onClick={()=>{if(window.confirm('Cancel this published session?'))mutate(d,{action:'cancel',id:e.id},'Session cancelled.')}}>Cancel</button>}
    {e.status!=='draft'&&<button type="button" disabled={busy} className="rounded-md bg-background/80 px-2 py-1 text-xs text-foreground" onClick={()=>notify(d,e)}>Notify batches</button>}
  </div></details>;
}
