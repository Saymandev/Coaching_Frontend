'use client';

import {useState} from 'react';
import Link from 'next/link';
import {useQuery} from '@tanstack/react-query';
import {CalendarDays} from 'lucide-react';
import {routineApi,startOfWeek,dayLabel,addDays,dateKey,formatError} from '@/modules/academic-routine/routine-api';
import {ActualExamCard,EntryCard,WeekControls,PrintButton,PrintStyles,cardClass,buttonClass,inputClass} from '@/modules/academic-routine/routine-ui';
import {useAuthStore} from '@/store/use-auth-store';

export default function StudentAcademicRoutinePage(){
  const [week,setWeek]=useState(startOfWeek);
  const [batch,setBatch]=useState('all');
  const userId=useAuthStore(s=>s.user?.id);
  // Scope cache by signed-in identity; central JWT and enrollment rules remain server-side.
  const q=useQuery({queryKey:['routine','my-week',userId,week],queryFn:()=>routineApi.myWeek(week),enabled:!!userId,retry:false});
  const data=q.data;
  const match=(batchIds:string[])=>batch==='all'||batchIds.includes(batch);
  return <main className="min-w-0 space-y-4">
    <header className="flex flex-wrap items-center justify-between gap-3 print:hidden"><div className="flex items-center gap-3"><div className="rounded-xl bg-brand-500/10 p-3 text-brand-600"><CalendarDays className="h-6 w-6"/></div><div><h1 className="text-2xl font-semibold">My routine</h1><p className="text-sm text-muted-foreground">Your batch classes, exam plans and scheduled exams.</p></div></div><PrintButton/></header>
    <div className={cardClass+' flex flex-wrap items-center justify-between gap-3 print:hidden'}><WeekControls week={week} onChange={setWeek}/><select aria-label="Choose batch" value={batch} onChange={e=>setBatch(e.target.value)} className={inputClass+' !w-auto'}><option value="all">All my batches</option>{data?.batches.map(b=><option key={b.id} value={b.id}>{b.name}</option>)}</select></div>
    {q.isError&&<section role="alert" className={cardClass+' space-y-2'}><p className="text-sm text-red-600">{formatError(q.error)}</p><button className={buttonClass} onClick={()=>void q.refetch()}>Retry</button></section>}
    {q.isPending&&<div className="h-60 animate-pulse rounded-xl bg-muted" aria-label="Loading routine"/>}
    {data&&<section id="routine-print" className="space-y-3"><PrintStyles/><div className={cardClass}><h2 className="text-lg font-semibold">{dayLabel(week)} – {dayLabel(addDays(week,6))}</h2><p className="text-xs text-muted-foreground">Bangladesh time · Published sessions only</p></div>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{data.days.map(d=>{
        const entries=d.entries.filter(e=>match(e.batchIds)).sort((a,b)=>a.start.localeCompare(b.start));
        const actual=data.exams.filter(e=>e.date===d.date&&(e.isPublic||match(e.batchIds))&&!entries.some(r=>r.status!=='cancelled'&&r.examId===e.id&&r.start===e.start&&e.batchIds.every(id=>r.batchIds.includes(id))));
        return <section className={cardClass+' space-y-3'} key={d.date}>
          <div className="flex justify-between items-center gap-2"><h3 className="font-semibold">{dayLabel(d.date)}</h3>{d.date===dateKey()&&<span className="rounded-full bg-brand-500/10 px-2 py-1 text-xs font-medium text-brand-600">Today</span>}</div>
          {entries.map(e=><div key={e.id} className="space-y-1"><p className="text-xs text-muted-foreground">{e.batchIds.map(id=>data.batches.find(b=>b.id===id)?.name||'').filter(Boolean).join(', ')}</p><EntryCard entry={e} teacherName={e.teacherName}/></div>)}
          {actual.map(e=><ActualExamCard key={e.id} exam={e}/>)}
          {!entries.length&&!actual.length&&<p className="py-3 text-sm text-muted-foreground">No scheduled sessions.</p>}
        </section>;
      })}</div>
    </section>}
    <Link href="/courses/exams" className="inline-flex text-sm text-primary underline print:hidden">Open exams and admit cards</Link>
  </main>;
}
