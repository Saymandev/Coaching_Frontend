'use client';
import {useState} from 'react';
import {useQuery,useQueryClient} from '@tanstack/react-query';
import {Plus,Trash2} from 'lucide-react';
import api from '@/lib/api-client';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
import type {Catalog,CatalogNode,CatalogKind} from './academic-catalog';
const endpoint='/question-bank/academic-catalog';
const selectStyle='h-10 min-w-0 w-full rounded-md border bg-background px-2 text-sm';
export function useAcademicCatalog(enabled=true){
 return useQuery<Catalog>({queryKey:['academic-catalog'],queryFn:async({signal})=>(await api.get(endpoint,{signal})).data,enabled,retry:1});
}
export function chapterLabel(id:string,nodes:CatalogNode[]):string {
 const chapter=nodes.find(n=>n.id===id),paper=nodes.find(n=>n.id===chapter?.parentId),subject=nodes.find(n=>n.id===paper?.parentId);
 return chapter?[subject?.name,paper?.name,chapter.name].filter(Boolean).join(' / '):'Chapter '+id.slice(0,8);
}
export function AcademicSyllabusPicker({value,onChange}:{value:string[];onChange:(ids:string[])=>void}){
 const q=useAcademicCatalog(),client=useQueryClient();
 const [subject,setSubject]=useState(''),[paper,setPaper]=useState(''),[chapter,setChapter]=useState('');
 const [creating,setCreating]=useState<CatalogKind|null>(null),[name,setName]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const nodes=q.data?.nodes??[];
 const subjects=nodes.filter(n=>n.kind==='subject'&&!n.archived);
 const papers=nodes.filter(n=>n.kind==='paper'&&n.parentId===subject&&!n.archived);
 const chapters=nodes.filter(n=>n.kind==='chapter'&&n.parentId===paper&&!n.archived);
 const validSubject=subjects.some(n=>n.id===subject),validPaper=validSubject&&papers.some(n=>n.id===paper),validChapter=validPaper&&chapters.some(n=>n.id===chapter);
 const canAdd=validChapter&&!value.includes(chapter)&&value.length<200;
 async function create(){
  if(!creating||!q.data||!name.trim()||busy)return;
  const kind=creating,parentId=kind==='subject'?null:kind==='paper'?subject:paper;
  if(kind==='paper'&&!validSubject||kind==='chapter'&&!validPaper)return;
  setBusy(true);setError('');
  try{
   const {data}=await api.post<Catalog>(endpoint,{action:'create',kind,parentId,name:name.trim(),revision:q.data.revision});
   const old=new Set(q.data.nodes.map(n=>n.id)),created=data.nodes.find(n=>!old.has(n.id)&&n.kind===kind&&n.parentId===parentId);
   client.setQueryData(['academic-catalog'],data);
   if(created){if(kind==='subject'){setSubject(created.id);setPaper('');setChapter('');}else if(kind==='paper'){setPaper(created.id);setChapter('');}else setChapter(created.id);}
   setCreating(null);setName('');
  }catch(e){const msg=(e as {response?:{data?:{message?:unknown}}})?.response?.data?.message;setError(typeof msg==='string'?msg:'Could not create folder. Refresh and retry.');void q.refetch();}
  finally{setBusy(false);}
 }
 const start=(kind:CatalogKind)=>{setCreating(kind);setName('');setError('');};
 return <section className="space-y-3 rounded-xl border p-3 sm:p-4">
  <div><h3 className="font-semibold">Exam syllabus <span className="text-destructive">*</span></h3><p className="text-xs text-muted-foreground">Add chapter folders from one or more subjects. Every exam question must be assigned to one of these folders.</p></div>
  {q.isPending&&<p role="status" className="text-sm">Loading academic catalog…</p>}
  {q.isError&&<p role="alert" className="text-sm">Could not load academic catalog. <Button type="button" size="sm" variant="outline" onClick={()=>void q.refetch()}>Retry</Button></p>}
  <div className="grid gap-3 lg:grid-cols-3">
   <div className="space-y-1"><label htmlFor="syllabus-subject" className="text-xs font-medium">Subject *</label><div className="flex gap-1"><select id="syllabus-subject" className={selectStyle} value={validSubject?subject:''} onChange={e=>{setSubject(e.target.value);setPaper('');setChapter('');setCreating(null);}}><option value="">Select subject</option>{subjects.map(n=><option key={n.id} value={n.id}>{n.name}</option>)}</select><Button type="button" size="icon" variant="outline" aria-label="Create subject" disabled={!q.data||busy} onClick={()=>start('subject')}><Plus className="h-4 w-4"/></Button></div></div>
   <div className="space-y-1"><label htmlFor="syllabus-paper" className="text-xs font-medium">Paper *</label><div className="flex gap-1"><select id="syllabus-paper" className={selectStyle} disabled={!validSubject} value={validPaper?paper:''} onChange={e=>{setPaper(e.target.value);setChapter('');setCreating(null);}}><option value="">Select paper</option>{papers.map(n=><option key={n.id} value={n.id}>{n.name}</option>)}</select><Button type="button" size="icon" variant="outline" aria-label="Create paper" disabled={!validSubject||busy} onClick={()=>start('paper')}><Plus className="h-4 w-4"/></Button></div></div>
   <div className="space-y-1"><label htmlFor="syllabus-chapter" className="text-xs font-medium">Chapter *</label><div className="flex gap-1"><select id="syllabus-chapter" className={selectStyle} disabled={!validPaper} value={validChapter?chapter:''} onChange={e=>{setChapter(e.target.value);setCreating(null);}}><option value="">Select chapter</option>{chapters.map(n=><option key={n.id} value={n.id}>{n.name}</option>)}</select><Button type="button" size="icon" variant="outline" aria-label="Create chapter" disabled={!validPaper||busy} onClick={()=>start('chapter')}><Plus className="h-4 w-4"/></Button></div></div>
  </div>
  {creating&&<div className="space-y-2 rounded-md border p-3"><label className="block text-sm">Create new {creating}<Input className="mt-1" maxLength={creating==='chapter'?200:100} value={name} onChange={e=>setName(e.target.value)}/></label><div className="flex gap-2"><Button type="button" size="sm" disabled={busy||!name.trim()} onClick={()=>void create()}>Create & select</Button><Button type="button" size="sm" variant="outline" disabled={busy} onClick={()=>setCreating(null)}>Cancel</Button></div></div>}
  {error&&<p role="alert" className="text-sm text-destructive">{error}</p>}
  <Button type="button" variant="outline" size="sm" disabled={!canAdd} onClick={()=>{onChange([...value,chapter]);setChapter('');}}><Plus className="mr-1 h-4 w-4"/>Add chapter to exam</Button>
  <div className="space-y-1">{value.map((id,i)=><div className="flex items-center gap-2 rounded-md border p-2 text-sm" key={id}><span className="text-muted-foreground">{i+1}.</span><span className="min-w-0 flex-1 break-words">{chapterLabel(id,nodes)}</span><Button type="button" variant="ghost" size="icon" aria-label={'Remove '+chapterLabel(id,nodes)} onClick={()=>onChange(value.filter(x=>x!==id))}><Trash2 className="h-4 w-4"/></Button></div>)}</div>
  {!value.length&&<p className="text-xs text-muted-foreground">Add at least one chapter before saving a structured exam.</p>}
 </section>;
}
