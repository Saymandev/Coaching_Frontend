'use client';

import { chapterLabel, useAcademicCatalog } from '@/modules/exam/components/academic-syllabus-picker';
import { FolderQuestionPicker } from '@/modules/exam/components/folder-question-picker';
import { AcademicCatalog, type CatalogPath } from '@/modules/exam/components/academic-catalog';
import { CuratedQuestions } from '@/modules/exam/components/curated-questions';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Eye, Database, RefreshCw, Search, ChevronLeft, ChevronRight, Tags } from 'lucide-react';
import api from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { MathRenderer } from '@/components/ui/math-renderer';

type Difficulty='easy'|'medium'|'hard'|'unrated';
type Classification={subject:string;paper:string;chapter:string};
type Suggestion=Classification&{reason:string};
type Question={id:string;questionText:string;questionImageUrl?:string;type:string;options:string[];optionImageUrls:string[];correctIndex:number;classificationStatus:string;classification?:Classification|null;classificationRevision:number;suggestion?:Suggestion|null;correct:number;wrong:number;skipped:number;invalid:number;answered:number;wrongRate:number|null;difficulty:Difficulty};
type BankResponse={status:string;migrationId?:string;subjects?:{id:string;name:string;bn:string}[];asOf?:string;data:Question[];total:number;page:number;limit:number;totalPages:number;report?:{questions:number;results:number;marksOnly:number;noBatchSnapshot:number}};
const labels:Record<Difficulty,string>={easy:'Easy',medium:'Medium',hard:'Hard',unrated:'Unrated'};
const tone:Record<Difficulty,string>={easy:'text-emerald-600 dark:text-emerald-400',medium:'text-amber-600 dark:text-amber-400',hard:'text-red-600 dark:text-red-400',unrated:'text-muted-foreground'};

export default function QuestionBankPage(){
 const [tab,setTab]=useState<'analytics'|'content'|'folders'>('folders');
 const [folder,setFolder]=useState<CatalogPath|null>(null);
 const tabClass=(id:typeof tab)=>'shrink-0 border-b-2 px-3 py-2.5 text-sm font-medium transition-colors '+(tab===id?'border-primary text-foreground':'border-transparent text-muted-foreground hover:text-foreground');
 return <div className="space-y-5">
  <header><h1 className="text-2xl font-semibold tracking-tight">Question bank</h1><p className="mt-1 text-sm text-muted-foreground">Manage reusable questions, academic classifications and historical performance.</p></header>
  <nav aria-label="Question bank sections" className="flex gap-2 overflow-x-auto border-b">
   <button type="button" aria-pressed={tab==='folders'} onClick={()=>setTab('folders')} className={tabClass('folders')}>Academic folders</button>
   <button type="button" aria-pressed={tab==='content'} onClick={()=>setTab('content')} className={tabClass('content')}>Content management</button>
   <button type="button" aria-pressed={tab==='analytics'} onClick={()=>setTab('analytics')} className={tabClass('analytics')}>Historical analytics</button>
  </nav>
  {tab==='analytics'?<HistoricalBank/>:tab==='content'?<CuratedQuestions/>:<AcademicCatalog onBrowse={setFolder}>{folder?.folderId&&<FolderWorkspace key={folder.folderId} folder={folder}/>}</AcademicCatalog>}
 </div>;
}
function FolderWorkspace({folder}:{folder:CatalogPath}){
 const [showAnalytics,setShowAnalytics]=useState(false);
 return <div className="min-w-0 space-y-3">
  <FolderQuestionPicker fixedFolderId={folder.folderId}/>
  <section className="rounded-lg border bg-card p-3">
   <Button type="button" variant="ghost" className="w-full justify-between text-left" aria-expanded={showAnalytics} onClick={()=>setShowAnalytics(v=>!v)}>Historical analytics for this folder <span aria-hidden="true">{showAnalytics?'−':'+'}</span></Button>
   {showAnalytics&&<div className="mt-3"><HistoricalBank folder={folder}/></div>}
  </section>
 </div>;
}
function HistoricalBank({folder}: {folder?:CatalogPath}){
 const [page,setPage]=useState(1),[search,setSearch]=useState(''),[draft,setDraft]=useState(''),[difficulty,setDifficulty]=useState('all'),[preview,setPreview]=useState<string|null>(null);
 const [classification,setClassification]=useState('all'),[subjectFilter,setSubjectFilter]=useState(folder?.subject??'');
 const [selected,setSelected]=useState<Record<string,number>>({}),[subject,setSubject]=useState(''),[paper,setPaper]=useState(''),[chapter,setChapter]=useState('');
 const [editing,setEditing]=useState(false),[busy,setBusy]=useState(false),[message,setMessage]=useState('');
 const {data,isPending,isError,refetch,isFetching}=useQuery<BankResponse>({
   queryKey:['admin-question-bank',page,search,difficulty,classification,subjectFilter,folder?.paper,folder?.chapter],
   queryFn:async({signal})=>(await api.get('/question-bank',{params:{page,search,difficulty,classification,subject:subjectFilter,paper:folder?.paper,chapter:folder?.chapter},signal})).data,
   staleTime:30000,retry:1,
 });
 const catalog=useAcademicCatalog(editing),catalogNodes=catalog.data?.nodes??[];
 const activeChapters=catalogNodes.filter(n=>{if(n.kind!=='chapter'||n.archived)return false;const p=catalogNodes.find(x=>x.id===n.parentId),s=catalogNodes.find(x=>x.id===p?.parentId);return !!p&&!p.archived&&!!s&&!s.archived;});
 const available=data?.status==='ready';
 const currentRows=data?.data??[], visibleSelected=currentRows.filter(q=>Object.prototype.hasOwnProperty.call(selected,q.id));
 const subjectName=(id:string)=>data?.subjects?.find(s=>s.id===id)?.name??id;
 function resetSelection(){setSelected({});setEditing(false);setMessage('');}
 function toggle(q:Question){setSelected(old=>{const next={...old};if(Object.prototype.hasOwnProperty.call(next,q.id))delete next[q.id];else next[q.id]=q.classificationRevision;return next;});}
 async function apply(action:'manual'|'approve'|'clear'){
   if(!data?.migrationId||!visibleSelected.length||busy)return;
   setBusy(true);setMessage('');
   try{
     const {data:result}=await api.post<{updated:string[];skipped:{id:string;reason:string}[]}>('/question-bank/classification/bulk',{migrationId:data.migrationId,items:visibleSelected.map(q=>({id:q.id,revision:selected[q.id]})),action,...(action==='manual'?{classification:{subject:subject.trim(),paper:paper.trim(),chapter:chapter.trim()}}:{})});
     const reasons=[...new Set(result.skipped.map(s=>s.reason))].join('; ');
     setMessage(result.updated.length+' updated · '+result.skipped.length+' skipped'+(reasons?' — '+reasons:''));
     setSelected({});setEditing(false);await refetch();
   }catch(err){const value=(err as {response?:{data?:{message?:unknown}}})?.response?.data?.message;setMessage(typeof value==='string'?value:'Update failed. Refresh and try again.');}
   finally{setBusy(false);}
 }
 return <main className="space-y-4">
  <header className="flex flex-wrap items-center justify-between gap-3">
   <div><h1 className="flex items-center gap-2 text-xl font-semibold"><Database className="h-5 w-5 text-brand-500"/>Question bank</h1><p className="text-sm text-muted-foreground">Historical question performance · Admin only</p></div>
   <Button variant="outline" size="sm" disabled={isFetching||busy} onClick={()=>{resetSelection();void refetch();}}><RefreshCw className="mr-2 h-4 w-4"/>Refresh</Button>
  </header>
  {isPending&&<div className="space-y-2" aria-label="Loading question bank">{Array.from({length:6},(_,i)=><Skeleton key={i} className="h-16 w-full rounded-lg"/>)}</div>}
  {isError&&<div role="alert" className="rounded-xl border p-4">Could not load the question bank. <Button variant="outline" size="sm" onClick={()=>void refetch()}>Retry</Button></div>}
  {data&&!available&&<div role="status" className="rounded-xl border p-5"><h2 className="font-semibold">{data.status==='processing'?'Question bank is processing':data.status==='migration-required'?'Question import required':'Statistics build required'}</h2><p className="mt-1 text-sm text-muted-foreground">An administrator must complete the controlled database migration and historical statistics job. No example or estimated results are shown here.</p></div>}
  {available&&data&&<>
   <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
    {[['Analyzed questions',data.report?.questions],['Eligible results scanned',data.report?.results],['Marks-only results',data.report?.marksOnly],['Missing batch snapshot',data.report?.noBatchSnapshot]].map(([label,value])=><div key={String(label)} className="rounded-xl border bg-card p-3"><p className="text-xs text-muted-foreground">{label}</p><p className="mt-1 text-xl font-semibold tabular-nums">{typeof value==='number'?value.toLocaleString():'—'}</p></div>)}
   </div>
   <p className="text-xs text-muted-foreground">Snapshot: {data.asOf?new Date(data.asOf).toLocaleString('en-BD',{timeZone:'Asia/Dhaka'}):'Unknown'} (Bangladesh time). Official answered responses only determine difficulty. Missing/invalid answers are not counted as wrong. This is not live analytics.</p>
   <form className="flex flex-wrap items-center gap-2" onSubmit={e=>{e.preventDefault();if(busy)return;setSearch(draft.trim());setPage(1);setPreview(null);resetSelection();}}>
    <Input className="min-w-0 flex-1" placeholder="Search বাংলা / English" aria-label="Search questions" value={draft} maxLength={100} onChange={e=>setDraft(e.target.value)}/>
    <Button type="submit" variant="outline" disabled={busy}><Search className="mr-2 h-4 w-4"/>Search</Button>
    <select className="h-10 rounded-md border bg-background px-3 text-sm" aria-label="Difficulty" value={difficulty} disabled={busy} onChange={e=>{setDifficulty(e.target.value);setPage(1);setPreview(null);}}>{['all','hard','medium','easy','unrated'].map(d=><option key={d} value={d}>{d==='all'?'All difficulties':labels[d as Difficulty]}</option>)}</select>
    <select className="h-10 rounded-md border bg-background px-3 text-sm" aria-label="Classification status" value={classification} disabled={busy} onChange={e=>{setClassification(e.target.value);setPage(1);setPreview(null);resetSelection();}}><option value="all">All classifications</option><option value="unclassified">Needs classification</option><option value="classified">Classified</option></select>
    <select className="h-10 rounded-md border bg-background px-3 text-sm" aria-label="Confirmed subject" value={subjectFilter} disabled={busy||!!folder} onChange={e=>{setSubjectFilter(e.target.value);setPage(1);setPreview(null);resetSelection();}}><option value="">All subjects</option>{data.subjects?.map(s=><option key={s.id} value={s.id}>{s.name} — {s.bn}</option>)}</select>
   </form>
   <p className="text-xs text-muted-foreground">Suggestions use question keywords and source exam metadata. Review before confirming; mixed or unknown subjects can remain unclassified. Classification does not affect marks or difficulty.</p>
   {message&&<p role="status" className="rounded-md border p-2 text-sm">{message}</p>}
   {visibleSelected.length>0&&<div className="sticky top-0 z-10 rounded-lg border bg-card p-3 shadow-sm space-y-3">
    <div className="flex flex-wrap items-center gap-2"><span className="mr-auto text-sm font-medium">{visibleSelected.length} selected on this page</span><Button size="sm" variant="outline" disabled={busy||isFetching} onClick={()=>{setEditing(v=>!v);setSubject('');setPaper('');setChapter('');}}><Tags className="mr-1 h-4 w-4"/>Bulk classify</Button><Button size="sm" variant="outline" disabled={busy||isFetching||!visibleSelected.some(q=>q.suggestion)} onClick={()=>void apply('approve')}>Approve suggestions</Button><Button size="sm" variant="outline" disabled={busy||isFetching} onClick={()=>{if(window.confirm('Clear confirmed classifications for selected questions?'))void apply('clear');}}>Clear tags</Button><Button size="sm" variant="ghost" disabled={busy} onClick={resetSelection}>Deselect</Button></div>
    {editing&&<div className="grid gap-2 sm:grid-cols-3">
      <label className="text-xs sm:col-span-3">Move to an existing academic folder<select className="mt-1 h-10 w-full rounded-md border bg-background px-3 text-sm" aria-label="Academic classification folder" disabled={busy||catalog.isPending} value={activeChapters.find(n=>{const p=catalogNodes.find(x=>x.id===n.parentId),s=catalogNodes.find(x=>x.id===p?.parentId);return n.value===chapter&&p?.value===paper&&s?.value===subject;})?.id??''} onChange={e=>{const n=activeChapters.find(x=>x.id===e.target.value),p=catalogNodes.find(x=>x.id===n?.parentId),s=catalogNodes.find(x=>x.id===p?.parentId);if(n&&p&&s){setSubject(s.value);setPaper(p.value);setChapter(n.value);}}}><option value="">Choose subject / paper / chapter</option>{activeChapters.map(n=><option key={n.id} value={n.id}>{chapterLabel(n.id,catalogNodes)}</option>)}</select></label>
      <label className="text-xs">Subject (or custom)<Input list="question-bank-subjects" maxLength={100} disabled={busy} value={subject} onChange={e=>setSubject(e.target.value)}/><datalist id="question-bank-subjects">{data.subjects?.map(s=><option key={s.id} value={s.name}>{s.bn}</option>)}</datalist></label>
      <label className="text-xs">Paper (optional)<Input maxLength={100} disabled={busy} value={paper} onChange={e=>setPaper(e.target.value)}/></label>
      <label className="text-xs">Chapter (optional)<Input maxLength={200} disabled={busy} value={chapter} onChange={e=>setChapter(e.target.value)}/></label>
      <Button size="sm" disabled={busy||isFetching||!subject.trim()} onClick={()=>void apply('manual')}>Apply to {visibleSelected.length} questions</Button>
    </div>}
   </div>}
   <div className="rounded-xl border bg-card">
    <div className="flex items-center justify-between border-b px-3 py-2 text-xs text-muted-foreground"><label className="flex items-center gap-2"><input type="checkbox" aria-label="Select all visible questions" disabled={busy||isFetching||!currentRows.length} checked={currentRows.length>0&&visibleSelected.length===currentRows.length} onChange={()=>setSelected(visibleSelected.length===currentRows.length?{}:Object.fromEntries(currentRows.map(q=>[q.id,q.classificationRevision])))}/>{data.total.toLocaleString()} matching questions</label><span>Highest wrong rate first</span></div>
    {!data.data.length&&<p className="p-6 text-center text-sm text-muted-foreground">No matching questions.</p>}
    {data.data.map(q=><article key={q.id} className="border-b p-3 last:border-b-0">
     <div className="flex items-start gap-3">
      <input className="mt-1 shrink-0" type="checkbox" aria-label="Select question" checked={Object.prototype.hasOwnProperty.call(selected,q.id)} disabled={busy||isFetching} onChange={()=>toggle(q)}/>
      <div className="min-w-0 flex-1 space-y-1">
       <div className="break-words text-sm font-medium"><MathRenderer content={q.questionText||'Image question'}/></div>
       <p className="text-xs text-muted-foreground">{q.type==='true_false'?'True / False':'MCQ'} · {q.classification? [subjectName(q.classification.subject),q.classification.paper,q.classification.chapter].filter(Boolean).join(' · '):'Unclassified'}</p>
       {q.suggestion&&<p className="text-xs text-amber-600 dark:text-amber-400">Suggested: {[subjectName(q.suggestion.subject),q.suggestion.paper,q.suggestion.chapter].filter(Boolean).join(' · ')} — {q.suggestion.reason}</p>}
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
   <div className="flex flex-wrap items-center justify-end gap-2 text-sm"><Button size="sm" variant="outline" disabled={page<=1||isFetching||busy} onClick={()=>{setPage(p=>p-1);setPreview(null);resetSelection();}}><ChevronLeft className="h-4 w-4"/>Previous</Button><span>Page {page} / {Math.max(1,data.totalPages)}</span><Button size="sm" variant="outline" disabled={page>=data.totalPages||isFetching||busy} onClick={()=>{setPage(p=>p+1);setPreview(null);resetSelection();}}>Next<ChevronRight className="h-4 w-4"/></Button></div>
  </>}
 </main>;
}
