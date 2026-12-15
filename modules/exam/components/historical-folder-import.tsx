'use client';
import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import api from '@/lib/api-client';
import type { Catalog } from './academic-catalog';

type Path={subject:string;paper:string;chapter:string;questions:number};
type Page={migrationId:string;page:number;limit:number;total:number;data:Path[]};
const key=(p:Path)=>JSON.stringify([p.subject,p.paper,p.chapter]);
const endpoint='/question-bank/academic-catalog';
export function HistoricalFolderImport({catalog,onClose}:{catalog:Catalog;onClose:()=>void}){
 const client=useQueryClient();
 const [page,setPage]=useState(1),[selected,setSelected]=useState<Set<string>>(()=>new Set()),[busy,setBusy]=useState(false),[message,setMessage]=useState(''),[skipped,setSkipped]=useState<Omit<Path,'questions'>[]>([]);
 const q=useQuery<Page>({queryKey:['academic-historical-paths',page],queryFn:async({signal})=>(await api.get(endpoint+'/historical-paths',{params:{page},signal})).data,staleTime:0,retry:false});
 const rows=q.data?.data??[],chosen=rows.filter(r=>selected.has(key(r)));
 const all=rows.length>0&&rows.every(r=>selected.has(key(r)));
 async function apply(){
  if(!q.data||!chosen.length||busy||!window.confirm('Create folders from these confirmed classifications? Existing questions and results will not be edited.'))return;
  setBusy(true);setMessage('');setSkipped([]);
  try{
   const {data}=await api.post<{catalog:Catalog;created:number;skipped:Omit<Path,'questions'>[]}>(endpoint+'/import-historical',{revision:catalog.revision,migrationId:q.data.migrationId,paths:chosen.map(({subject,paper,chapter})=>({subject,paper,chapter}))});
   client.setQueryData(['academic-catalog'],data.catalog);
   setMessage(data.created+' new folders created. '+data.skipped.length+' paths require manual review. Existing matching folders were retained.');
   setSkipped(data.skipped);setSelected(new Set());
   await q.refetch();
  }catch(e){const value=(e as {response?:{data?:{message?:unknown}}})?.response?.data?.message;setMessage(typeof value==='string'?value:'Import failed. Refresh and retry.');await client.invalidateQueries({queryKey:['academic-catalog']});await q.refetch();}
  finally{setBusy(false);}
 }
 return <section className="space-y-3 rounded-xl border bg-card p-4">
  <div className="flex items-start justify-between gap-2"><div><h3 className="font-semibold">Import confirmed folders</h3><p className="text-sm text-muted-foreground">Preview existing complete classifications. This creates catalog folders only; it does not change any question, result or answer key.</p></div><Button type="button" variant="ghost" size="sm" disabled={busy} onClick={onClose}>Close</Button></div>
  {q.isPending&&<div className="space-y-2">{[1,2,3].map(i=><Skeleton key={i} className="h-10 w-full"/>)}</div>}
  {q.isError&&<p role="alert" className="text-sm">Could not load historical classifications. <Button type="button" variant="outline" size="sm" onClick={()=>void q.refetch()}>Retry</Button></p>}
  {q.data&&<><div className="flex flex-wrap items-center gap-2 text-sm"><label className="flex items-center gap-2"><input type="checkbox" disabled={busy||!rows.length} checked={all} onChange={e=>setSelected(e.target.checked?new Set(rows.map(key)):new Set())}/>Select page</label><span className="ml-auto text-muted-foreground">{q.data.total} confirmed paths</span></div>
   <div className="max-h-80 overflow-auto rounded-md border divide-y">{rows.map(r=><label key={key(r)} className="flex items-start gap-3 p-3 text-sm hover:bg-muted/30"><input type="checkbox" className="mt-1" checked={selected.has(key(r))} disabled={busy} onChange={e=>setSelected(old=>{const next=new Set(old);if(e.target.checked)next.add(key(r));else next.delete(key(r));return next;})}/><span className="min-w-0 flex-1 break-words">{r.subject} / {r.paper} / {r.chapter}</span><span className="shrink-0 text-xs tabular-nums text-muted-foreground">{r.questions} questions</span></label>)}{!rows.length&&<p className="p-4 text-sm text-muted-foreground">No complete confirmed classifications. Use Historical analytics to review unclassified questions.</p>}</div>
   <div className="flex flex-wrap items-center gap-2"><Button type="button" variant="outline" size="sm" disabled={busy||page===1} onClick={()=>{setSelected(new Set());setPage(p=>p-1);}}>Previous</Button><span className="text-xs">Page {page} / {Math.max(1,Math.ceil(q.data.total/q.data.limit))}</span><Button type="button" variant="outline" size="sm" disabled={busy||page*q.data.limit>=q.data.total} onClick={()=>{setSelected(new Set());setPage(p=>p+1);}}>Next</Button><Button type="button" size="sm" className="ml-auto" disabled={busy||!chosen.length||q.isFetching} onClick={()=>void apply()}>{busy?'Creating…':'Import '+chosen.length+' paths'}</Button></div></>}
  {message&&<p role="status" className="rounded-md border p-3 text-sm">{message}</p>}
  {!!skipped.length&&<div className="space-y-1 text-xs text-muted-foreground">{skipped.map(p=><p key={JSON.stringify(p)}>{p.subject} / {p.paper} / {p.chapter}</p>)}</div>}
 </section>;
}
