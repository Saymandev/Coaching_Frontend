'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { RefreshCw, Sparkles, ArrowRight } from 'lucide-react';
import api from '@/lib/api-client';
import { useBatches } from '@/hooks/api/use-batches';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { MathRenderer } from '@/components/ui/math-renderer';
import { recommendationUrl, GeneratorSeed } from '@/lib/academic-intelligence-recommendation';

type Counts={confirmedAnswered?:number;inferredAnswered?:number;questions:number;correct:number;wrong:number;answered:number;hard:number;unrated:number;classified:number;skipped:number;invalid:number;wrongRate:number|null};
type Topic={subject:string;paper?:string;chapter?:string};
type Weakness=Counts&{_id:Topic};
type Overview={batchAttribution?:string;batchCoverage?:{confirmed:number|null;inferred:number|null;unresolved:number|null};status:string;asOf?:string;summary?:Counts;subjects?:Weakness[];chapters?:Weakness[];batches?:(Counts&{_id:string})[];mostMistaken?:{id:string;questionText:string;questionImageUrl?:string;answered:number;wrong:number;wrongRate:number|null;difficulty:string}[];coverage?:{results:number|null;marksOnly:number|null;noBatchSnapshot:number|null}};
const fmt=(n:number|null|undefined)=>typeof n==='number'?n.toLocaleString('en-BD'):'—';
const percent=(n:number|null|undefined)=>typeof n==='number'?(n*100).toFixed(1)+'%':'—';
const names:Record<string,string>={physics:'Physics',chemistry:'Chemistry',biology:'Biology','higher-math':'Higher Mathematics',bangla:'Bangla',english:'English',ict:'ICT',gk:'General Knowledge'};
const titleFor=(t:Topic)=>[names[t.subject]??t.subject,t.paper,t.chapter].filter(Boolean).join(' · ');
const rateBar=(rate:number|null)=> <div className="h-1.5 rounded-full bg-muted overflow-hidden"><div className="h-full bg-amber-500 rounded-full" style={{width:Math.max(0,Math.min(100,(rate??0)*100))+'%'}}/></div>;
function ReviewLink({seed,label='Prepare exam'}:{seed:GeneratorSeed;label?:string}){
 return <Button asChild variant="outline" size="sm"><Link href={recommendationUrl(seed)}>{label}<ArrowRight className="ml-1 h-3.5 w-3.5"/></Link></Button>;
}
function Topics({title,rows,batchId}:{title:string;rows:Weakness[];batchId:string}){
 return <section className="rounded-xl border bg-card p-4 space-y-3">
  <h3 className="font-semibold">{title}</h3>
  {!rows.length&&<p className="text-sm text-muted-foreground">No tagged topics have at least 20 valid answers. Review topic tags in the Question Bank.</p>}
  {rows.map(r=><div key={JSON.stringify(r._id)} className="border-t pt-3 space-y-2"><div className="flex items-start gap-2"><div className="min-w-0 flex-1"><p className="text-sm font-medium break-words">{titleFor(r._id)}</p><p className="text-xs text-muted-foreground">{fmt(r.answered)} valid answers · {fmt(r.questions)} questions</p></div><span className="text-sm font-semibold tabular-nums">{percent(r.wrongRate)}</span></div>{rateBar(r.wrongRate)}{batchId&&r.hard>0&&<ReviewLink seed={{batchId,strategy:'hard',count:Math.min(50,r.hard),topic:r._id}} label="Prepare revision exam"/>}</div>)}
 </section>;
}
export function AcademicIntelligence(){
 const {batches}=useBatches();
 const [batch,setBatch]=useState('');
 const {data,isPending,isError,isFetching,refetch}=useQuery<Overview>({
  queryKey:['academic-intelligence',batch],queryFn:async({signal})=>(await api.get('/question-bank/intelligence',{params:batch?{batchId:batch}:{},signal})).data,staleTime:120000,retry:false,refetchOnWindowFocus:false,
 });
 const batchName=(id:string)=>batches.find((b:{_id:string;name:string})=>b._id===id)?.name??id;
 const s=data?.summary;
 return <div className="space-y-4">
  <header className="flex flex-wrap gap-3 items-center justify-between"><div><h2 className="text-2xl sm:text-3xl font-semibold tracking-tight">Academic performance</h2><p className="text-sm text-muted-foreground">Historical question statistics: includes valid past answers from all students, regardless of current restriction. This is not a current active-student ranking.</p></div><Button variant="outline" size="sm" onClick={()=>void refetch()} disabled={isFetching}><RefreshCw className="mr-2 h-4 w-4"/>Refresh</Button></header>
  <label className="block max-w-md text-sm">Filter by batch<select className="mt-1 h-11 w-full rounded-lg border bg-background px-3" value={batch} onChange={e=>setBatch(e.target.value)}><option value="">All eligible exams</option>{batches.map((b:{_id:string;name:string})=><option key={b._id} value={b._id}>{b.name}</option>)}</select></label>
  {isPending&&<div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{Array.from({length:4},(_,i)=><Skeleton key={i} className="h-24 rounded-xl"/>)}</div>}
  {isError&&<div role="alert" className="rounded-xl border p-4 text-sm">Could not load academic performance. <Button variant="outline" size="sm" onClick={()=>void refetch()}>Retry</Button></div>}
  {data&&data.status!=='ready'&&<div role="status" className="rounded-xl border p-5"><h3 className="font-semibold">{data.status==='processing'?'Question bank is processing':data.status==='migration-required'?'Question import required':'Statistics need to be prepared'}</h3><p className="text-sm text-muted-foreground">Statistics are not ready yet. Complete the required question bank maintenance first.</p><Link className="text-sm underline" href="/admin/question-bank">Open Question Bank</Link></div>}
  {data?.status==='ready'&&s&&<>
   <p className="text-xs text-muted-foreground">Snapshot: {data.asOf?new Date(data.asOf).toLocaleString('en-BD',{timeZone:'Asia/Dhaka'}):'Unknown'} (Bangladesh time). Rates use correct + wrong answers only; repeated question exposures are counted, not distinct students. Batch statistics use saved historical snapshots and, when enabled, uniquely matched historical enrollment candidates.</p>
   {data.batchAttribution==='snapshot-and-inferred-enrollment'&&<section className="rounded-xl border border-amber-500/40 p-3 text-sm space-y-1"><p className="font-medium">Historical batch data includes estimates</p><p className="text-xs text-muted-foreground">Global coverage: {fmt(data.batchCoverage?.confirmed)} results with saved batch records · {fmt(data.batchCoverage?.inferred)} results matched to past enrollments · {fmt(data.batchCoverage?.unresolved)} unmatched. Estimated batch membership is not verified. Unmatched records are included only in overall statistics.</p>{batch&&<p className="text-xs">Selected batch valid answers: {fmt(s.confirmedAnswered)} confirmed · {fmt(s.inferredAnswered)} inferred.</p>}</section>}
   <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
    {[['Valid answers',fmt(s.answered)],['Answer accuracy',s.answered?percent(s.correct/s.answered):'—'],['Hard questions',fmt(s.hard)],['Classified questions',fmt(s.classified)+' / '+fmt(s.questions)]].map(([k,v])=><div key={k} className="rounded-xl border bg-card p-4"><p className="text-xs text-muted-foreground">{k}</p><p className="mt-1 text-2xl font-semibold tabular-nums">{v}</p></div>)}
   </div>
   <section className="rounded-xl border bg-card p-4 space-y-3"><h3 className="font-semibold">Answer breakdown</h3><div className="flex flex-wrap gap-x-5 gap-y-2 text-sm"><span className="text-emerald-600 dark:text-emerald-400">Correct {fmt(s.correct)}</span><span className="text-red-600 dark:text-red-400">Wrong {fmt(s.wrong)}</span><span>Skipped {fmt(s.skipped)}</span><span>Invalid {fmt(s.invalid)}</span><span>Questions without a difficulty rating {fmt(s.unrated)}</span></div><div className="flex h-2 overflow-hidden rounded-full bg-muted">{s.answered>0&&<><div className="bg-emerald-500" style={{width:s.correct/s.answered*100+'%'}}/><div className="bg-red-500" style={{width:s.wrong/s.answered*100+'%'}}/></>}</div><p className="text-xs text-muted-foreground">Data coverage: {fmt(data.coverage?.results)} result records · {fmt(data.coverage?.marksOnly)} results without answer details · {fmt(data.coverage?.noBatchSnapshot)} results without saved batch information. Missing answers are not assumed to be skipped.</p></section>
   {batch&&s.hard>0&&<section className="rounded-xl border p-4 flex flex-wrap gap-3 items-center"><Sparkles className="h-5 w-5 text-brand-500"/><div className="flex-1"><h3 className="font-semibold">Revision exam for this batch</h3><p className="text-xs text-muted-foreground">{fmt(s.hard)} hard questions in this batch snapshot. Review available questions and answer keys before saving.</p></div><ReviewLink seed={{batchId:batch,strategy:'hard',count:Math.min(50,s.hard)}}/></section>}
   {!batch&&<section className="rounded-xl border bg-card p-4 space-y-3"><h3 className="font-semibold">Batch comparison</h3><p className="text-xs text-muted-foreground">Up to 30 batches with at least 20 valid answers, sorted by incorrect answer rate. Select a batch to view details.</p>{!(data.batches??[]).length&&<p className="text-sm text-muted-foreground">No batch has enough valid answers yet.</p>}{(data.batches??[]).map(b=><div key={b._id} className="border-t pt-3 space-y-2"><div className="flex flex-wrap items-center gap-2"><button type="button" className="flex-1 text-left text-sm font-medium hover:underline" onClick={()=>setBatch(b._id)}>{batchName(b._id)}<span className="block text-xs text-muted-foreground">{fmt(b.answered)} answers · {fmt(b.hard)} hard questions{data.batchAttribution==='snapshot-and-inferred-enrollment'?' · '+fmt(b.inferredAnswered)+' inferred answers':''}</span></button><span className="text-sm tabular-nums">{percent(b.wrongRate)} wrong</span>{b.hard>0&&<ReviewLink seed={{batchId:b._id,strategy:'hard',count:Math.min(50,b.hard)}}/>}</div>{rateBar(b.wrongRate)}</div>)}</section>}
   <div className="grid gap-4 lg:grid-cols-2"><Topics title="Subjects needing revision" rows={data.subjects??[]} batchId={batch}/><Topics title="Chapters needing revision" rows={data.chapters??[]} batchId={batch}/></div>
   <section className="rounded-xl border bg-card p-4 space-y-3"><div className="flex flex-wrap items-center gap-2"><h3 className="font-semibold flex-1">Frequently missed questions</h3>{batch&&(data.mostMistaken??[]).length>0&&<ReviewLink seed={{batchId:batch,strategy:'mistaken',count:Math.min(20,data.mostMistaken!.length)}} label="Prepare revision exam"/>}</div><p className="text-xs text-muted-foreground">Top 20 questions by incorrect answer count, with at least 20 valid answers each. Incorrect answer rate breaks ties.</p>{!(data.mostMistaken??[]).length&&<p className="text-sm text-muted-foreground">No questions have enough valid answers yet.</p>}{(data.mostMistaken??[]).map((q,i)=><div key={q.id} className="border-t pt-3 flex gap-3"><span className="text-xs text-muted-foreground">{i+1}.</span><div className="min-w-0 flex-1 text-sm"><MathRenderer content={q.questionText||'Image question'}/>{q.questionImageUrl&&<img src={q.questionImageUrl} alt="Question figure" loading="lazy" className="max-h-24 max-w-full object-contain"/>}<p className="text-xs text-muted-foreground">{fmt(q.wrong)} wrong / {fmt(q.answered)} answered · {q.difficulty}</p></div><span className="text-sm font-medium tabular-nums">{percent(q.wrongRate)}</span></div>)}</section>
   <p className="text-xs text-muted-foreground">Unclassified questions remain in overall metrics, but not subject/chapter analysis. The dashboard does not change exams, results, or ranking.</p>
  </>}
 </div>;
}
