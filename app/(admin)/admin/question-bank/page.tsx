'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Eye, Database, RefreshCw, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import api from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { MathRenderer } from '@/components/ui/math-renderer';

type Difficulty='easy'|'medium'|'hard'|'unrated';
type Question={id:string;questionText:string;questionImageUrl?:string;type:string;options:string[];optionImageUrls:string[];correctIndex:number;classificationStatus:string;correct:number;wrong:number;skipped:number;invalid:number;answered:number;wrongRate:number|null;difficulty:Difficulty};
type BankResponse={status:string;asOf?:string;data:Question[];total:number;page:number;limit:number;totalPages:number;report?:{questions:number;results:number;marksOnly:number;noBatchSnapshot:number}};
const labels:Record<Difficulty,string>={easy:'Easy',medium:'Medium',hard:'Hard',unrated:'Unrated'};
const tone:Record<Difficulty,string>={easy:'text-emerald-600 dark:text-emerald-400',medium:'text-amber-600 dark:text-amber-400',hard:'text-red-600 dark:text-red-400',unrated:'text-muted-foreground'};

export default function QuestionBankPage(){
 const [page,setPage]=useState(1),[search,setSearch]=useState(''),[draft,setDraft]=useState(''),[difficulty,setDifficulty]=useState('all'),[preview,setPreview]=useState<string|null>(null);
 const {data,isPending,isError,refetch,isFetching}=useQuery<BankResponse>({
   queryKey:['admin-question-bank',page,search,difficulty],
   queryFn:async({signal})=>(await api.get('/question-bank',{params:{page,search,difficulty},signal})).data,
   staleTime:30000,retry:1,
 });
 const available=data?.status==='ready';
 return <main className="space-y-4">
  <header className="flex flex-wrap items-center justify-between gap-3">
   <div><h1 className="flex items-center gap-2 text-xl font-semibold"><Database className="h-5 w-5 text-brand-500"/>Question Bank</h1><p className="text-sm text-muted-foreground">Historical question performance · Admin only</p></div>
   <Button variant="outline" size="sm" disabled={isFetching} onClick={()=>void refetch()}><RefreshCw className="mr-2 h-4 w-4"/>Refresh</Button>
  </header>
  {isPending&&<div className="space-y-2" aria-label="Loading question bank">{Array.from({length:6},(_,i)=><Skeleton key={i} className="h-16 w-full rounded-lg"/>)}</div>}
  {isError&&<div role="alert" className="rounded-xl border p-4">Could not load the question bank. <Button variant="outline" size="sm" onClick={()=>void refetch()}>Retry</Button></div>}
  {data&&!available&&<div role="status" className="rounded-xl border p-5"><h2 className="font-semibold">{data.status==='processing'?'Question bank is processing':data.status==='migration-required'?'Question import required':'Statistics build required'}</h2><p className="mt-1 text-sm text-muted-foreground">An administrator must complete the controlled database migration and historical statistics job. No example or estimated results are shown here.</p></div>}
  {available&&data&&<>
   <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
    {[['Analyzed questions',data.report?.questions],['Eligible results scanned',data.report?.results],['Marks-only results',data.report?.marksOnly],['Missing batch snapshot',data.report?.noBatchSnapshot]].map(([label,value])=><div key={String(label)} className="rounded-xl border bg-card p-3"><p className="text-xs text-muted-foreground">{label}</p><p className="mt-1 text-xl font-semibold tabular-nums">{typeof value==='number'?value.toLocaleString():'—'}</p></div>)}
   </div>
   <p className="text-xs text-muted-foreground">Snapshot: {data.asOf?new Date(data.asOf).toLocaleString('en-BD',{timeZone:'Asia/Dhaka'}):'Unknown'} (Bangladesh time). Official answered responses only determine difficulty. Missing/invalid answers are not counted as wrong. This is not live analytics.</p>
   <form className="flex flex-wrap items-center gap-2" onSubmit={e=>{e.preventDefault();setSearch(draft.trim());setPage(1);setPreview(null);}}>
    <Input className="min-w-0 flex-1" placeholder="Search বাংলা / English" aria-label="Search questions" value={draft} maxLength={100} onChange={e=>setDraft(e.target.value)}/>
    <Button type="submit" variant="outline"><Search className="mr-2 h-4 w-4"/>Search</Button>
    <select className="h-10 rounded-md border bg-background px-3 text-sm" aria-label="Difficulty" value={difficulty} onChange={e=>{setDifficulty(e.target.value);setPage(1);setPreview(null);}}>{['all','hard','medium','easy','unrated'].map(d=><option key={d} value={d}>{d==='all'?'All difficulties':labels[d as Difficulty]}</option>)}</select>
   </form>
   <div className="rounded-xl border bg-card">
    <div className="flex items-center justify-between border-b px-3 py-2 text-xs text-muted-foreground"><span>{data.total.toLocaleString()} matching questions</span><span>Highest wrong rate first</span></div>
    {!data.data.length&&<p className="p-6 text-center text-sm text-muted-foreground">No matching questions.</p>}
    {data.data.map(q=><article key={q.id} className="border-b p-3 last:border-b-0">
     <div className="flex items-start gap-3">
      <div className="min-w-0 flex-1 space-y-1">
       <div className="break-words text-sm font-medium"><MathRenderer content={q.questionText||'Image question'}/></div>
       <p className="text-xs text-muted-foreground">{q.type==='true_false'?'True / False':'MCQ'} · {q.classificationStatus==='unclassified'?'Unclassified':q.classificationStatus}</p>
       <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs"><span className={tone[q.difficulty]}>{labels[q.difficulty]}</span><span>{q.wrongRate===null?'No valid answers':(q.wrongRate*100).toFixed(1)+'% wrong'}</span><span className="text-muted-foreground">{q.answered} answered · {q.skipped} skipped · {q.invalid} invalid</span></div>
      </div>
      <Button variant="ghost" size="icon" aria-label="Preview question" aria-expanded={preview===q.id} onClick={()=>setPreview(preview===q.id?null:q.id)}><Eye className="h-4 w-4"/></Button>
     </div>
     {preview===q.id&&<div className="mt-3 space-y-2 rounded-lg border p-3">
      {q.questionImageUrl&&<img src={q.questionImageUrl} alt="Question figure" loading="lazy" className="max-h-56 max-w-full object-contain"/>}
      {q.options.map((option,i)=><div key={i} className="flex gap-2 text-sm"><span>{String.fromCharCode(65+i)}.</span><div className="min-w-0 flex-1"><MathRenderer content={option}/>{q.optionImageUrls[i]&&<img src={q.optionImageUrls[i]} alt={'Option '+(i+1)} loading="lazy" className="max-h-40 max-w-full object-contain"/>}</div>{i===q.correctIndex&&<span className="text-xs text-emerald-600 dark:text-emerald-400">Source key</span>}</div>)}
      <p className="text-xs text-muted-foreground">Correct {q.correct} · Wrong {q.wrong} · Skipped {q.skipped}. Source keys are imported candidates, not independently approved.</p>
     </div>}
    </article>)}
   </div>
   <div className="flex items-center justify-end gap-2 text-sm"><Button size="sm" variant="outline" disabled={page<=1||isFetching} onClick={()=>{setPage(p=>p-1);setPreview(null);}}><ChevronLeft className="h-4 w-4"/>Previous</Button><span>Page {page} / {Math.max(1,data.totalPages)}</span><Button size="sm" variant="outline" disabled={page>=data.totalPages||isFetching} onClick={()=>{setPage(p=>p+1);setPreview(null);}}>Next<ChevronRight className="h-4 w-4"/></Button></div>
  </>}
 </main>;
}
