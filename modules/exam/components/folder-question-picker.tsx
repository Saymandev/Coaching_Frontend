'use client';
import {useRef,useState} from 'react';
import {useQuery} from '@tanstack/react-query';
import {ArrowUp,ArrowDown,GripVertical,X} from 'lucide-react';
import api from '@/lib/api-client';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
import type {Question} from '@/types/exam';
import {QuestionDetails} from './previous-question-picker';
import {chapterLabel,useAcademicCatalog} from './academic-syllabus-picker';
import type {CatalogNode} from './academic-catalog';
type Row={id:string;chapterId:string;type:'mcq'|'true_false';questionText:string;questionImageUrl:string;options:string[];optionImageUrls:string[];correctIndex:number;explanation:string;explanationImageUrl:string;selectable:boolean;reviewed:boolean;occurrences:number;sourceTitle?:string};
type Page={data:Row[];total:number;page:number;limit:number};
const active=(nodes:CatalogNode[],n:CatalogNode):boolean=>!n.archived&&(!n.parentId||nodes.some(p=>p.id===n.parentId&&active(nodes,p)));
function folderLabel(n:CatalogNode,nodes:CatalogNode[]){
 if(n.kind==='chapter')return chapterLabel(n.id,nodes);
 if(n.kind==='paper')return [nodes.find(p=>p.id===n.parentId)?.name,n.name].filter(Boolean).join(' / ');
 return n.name;
}
const errorText=(e:unknown)=>{const msg=(e as {response?:{data?:{message?:unknown}}})?.response?.data?.message;return typeof msg==='string'?msg:'Could not load folder questions. Refresh and retry.';};
export function FolderQuestionPicker({onAdd,allowedChapterIds,fixedFolderId}:{onAdd?:(questions:Question[])=>void;allowedChapterIds?:string[];fixedFolderId?:string}){
 const catalog=useAcademicCatalog(),nodes=catalog.data?.nodes??[];
 const [folder,setFolder]=useState(fixedFolderId??allowedChapterIds?.[0]??''),[mode,setMode]=useState<'structured'|'historical'>('structured'),[page,setPage]=useState(1),[draft,setDraft]=useState(''),[search,setSearch]=useState('');
 const [selected,setSelected]=useState<Row[]>([]),[details,setDetails]=useState(true);
 const drag=useRef<{side:'source'|'selected';id:string;chapterId:string}|null>(null);
 const q=useQuery<Page>({queryKey:['academic-library',folder,mode,page,search],queryFn:async({signal})=>(await api.get('/question-bank/academic-library',{params:{folderId:folder,mode,page,search},signal})).data,enabled:!!folder,retry:1,staleTime:0});
 const rows=q.data?.data??[];
 const eligible=(row:Row)=>row.selectable&&!!row.id&&(!allowedChapterIds||allowedChapterIds.includes(row.chapterId));
 const selectedIds=new Set(selected.map(row=>row.id));
 function add(items:Row[],before?:string){setSelected(old=>{const seen=new Set(old.map(r=>r.id));const incoming=items.filter(r=>{if(!eligible(r)||seen.has(r.id))return false;seen.add(r.id);return true;});const index=before?old.findIndex(r=>r.id===before):-1;return index<0?[...old,...incoming]:[...old.slice(0,index),...incoming,...old.slice(index)];});}
 function remove(id:string){setSelected(old=>old.filter(r=>r.id!==id));}
 function move(id:string,to:number){setSelected(old=>{const from=old.findIndex(r=>r.id===id);if(from<0||to<0||to>=old.length)return old;const next=[...old];const [row]=next.splice(from,1);next.splice(to,0,row);return next;});}
 function drop(before?:string){const d=drag.current;drag.current=null;if(!d)return;if(d.side==='source'){const row=rows.find(r=>r.id===d.id&&r.chapterId===d.chapterId);if(row)add([row],before);return;}setSelected(old=>{if(d.id===before)return old;const row=old.find(r=>r.id===d.id);if(!row)return old;const next=old.filter(r=>r.id!==d.id),index=before?next.findIndex(r=>r.id===before):-1;next.splice(index<0?next.length:index,0,row);return next;});}
 function copy(){if(!onAdd||!selected.length||!selected.every(eligible))return;onAdd(selected.map(r=>({type:r.type,questionText:r.questionText,questionImageUrl:r.questionImageUrl,options:[...r.options],optionImageUrls:[...r.optionImageUrls],correctAnswer:String.fromCharCode(65+r.correctIndex),explanation:r.explanation,explanationImageUrl:r.explanationImageUrl,marks:1,...(allowedChapterIds?{academicChapterId:r.chapterId}:{})})));setSelected([]);}
 const visibleEligible=rows.filter(eligible);
 return <section className="space-y-3 rounded-xl border bg-card p-3 sm:p-4">
  <div><h3 className="font-semibold">Folder question library</h3><p className="text-xs text-muted-foreground">Browse saved structured questions or confirmed historical classifications. Historical keys are candidates unless reviewed. Conflicting or invalid keys cannot be copied.</p></div>
  {!fixedFolderId&&<label className="block text-xs font-medium">Subject / Paper / Chapter<select aria-label="Source academic folder" className="mt-1 block w-full rounded border bg-background p-2 text-sm" value={folder} onChange={e=>{setFolder(e.target.value);setPage(1);}}><option value="">Select folder</option>{nodes.filter(n=>active(nodes,n)).map(n=><option key={n.id} value={n.id}>{folderLabel(n,nodes)}</option>)}</select></label>}
  {catalog.isPending&&<p role="status" className="text-sm">Loading folders…</p>}{catalog.isError&&<p role="alert" className="text-sm">Could not load catalog. <Button type="button" size="sm" variant="outline" onClick={()=>void catalog.refetch()}>Retry</Button></p>}
  <div className="flex flex-wrap items-center gap-2"><Button type="button" size="sm" variant={mode==='structured'?'default':'outline'} onClick={()=>{setMode('structured');setPage(1);}}>Saved structured exams</Button><Button type="button" size="sm" variant={mode==='historical'?'default':'outline'} onClick={()=>{setMode('historical');setPage(1);}}>Historical bank</Button></div>
  <div className="flex gap-2"><Input value={draft} placeholder="Search questions or options" maxLength={100} aria-label="Search folder questions" onChange={e=>setDraft(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();setSearch(draft.trim());setPage(1);}}}/><Button type="button" variant="outline" onClick={()=>{setSearch(draft.trim());setPage(1);}}>Search</Button></div>
  {!folder&&<p className="text-sm text-muted-foreground">Choose a folder to view questions.</p>}
  {folder&&q.isPending&&<p role="status" className="text-sm">Loading questions…</p>}
  {q.isError&&<p role="alert" className="text-sm text-destructive">{errorText(q.error)} <Button type="button" size="sm" variant="outline" onClick={()=>void q.refetch()}>Retry</Button></p>}
  <div className={onAdd?'grid gap-3 lg:grid-cols-2':'space-y-3'}>
   <div className="min-w-0 rounded-lg border">
    <div className="flex flex-wrap items-center gap-2 border-b p-3"><div className="mr-auto"><h4 className="text-sm font-semibold">Available questions</h4><p className="text-xs text-muted-foreground">{q.data?.total??0} unique folder entries</p></div>{onAdd&&<label className="flex gap-1 text-xs"><input type="checkbox" disabled={!visibleEligible.length} checked={visibleEligible.length>0&&visibleEligible.every(r=>selectedIds.has(r.id))} onChange={e=>{if(e.target.checked)add(visibleEligible);else{const ids=new Set(visibleEligible.map(r=>r.id));setSelected(old=>old.filter(r=>!ids.has(r.id)));}}}/>Select page</label>}</div>
    <div className={onAdd?'max-h-[55vh] min-h-48 space-y-3 overflow-auto p-2':'space-y-3 p-2'}>
     {rows.map(r=><article key={r.id+':'+r.chapterId} className="space-y-2 rounded-lg border bg-background p-3">
       <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">{onAdd&&<><span draggable={eligible(r)&&!selectedIds.has(r.id)} onDragStart={e=>{drag.current={side:'source',id:r.id,chapterId:r.chapterId};e.dataTransfer.setData('text/plain',r.id);e.dataTransfer.effectAllowed='copy';}} onDragEnd={()=>{drag.current=null;}} className="cursor-grab"><GripVertical className="h-4 w-4"/></span><input type="checkbox" aria-label="Select question" checked={selectedIds.has(r.id)} disabled={!eligible(r)} onChange={e=>e.target.checked?add([r]):remove(r.id)}/></>}<span className="flex-1">{chapterLabel(r.chapterId,nodes)}</span><span>{r.occurrences} source occurrence(s)</span></div>
       <QuestionDetails q={r}/><p className="text-xs text-muted-foreground">{r.reviewed?'Reviewed question':r.sourceTitle?'Source: '+r.sourceTitle:'Historical key candidate — review before use'}</p>
       {onAdd&&<Button type="button" size="sm" variant="outline" disabled={!eligible(r)||selectedIds.has(r.id)} onClick={()=>add([r])}>{!r.selectable?'Key needs review':!eligible(r)?'Add chapter to syllabus first':selectedIds.has(r.id)?'Selected':'Add question'}</Button>}
     </article>)}
     {folder&&!q.isFetching&&!q.isError&&!rows.length&&<p className="p-5 text-center text-sm text-muted-foreground">No matching questions in this source.</p>}
    </div>
    <div className="flex flex-wrap items-center justify-center gap-2 border-t p-2 text-xs"><Button type="button" variant="outline" size="sm" disabled={page<=1||q.isFetching} onClick={()=>setPage(p=>p-1)}>Previous</Button><span>Page {page} / {Math.max(1,Math.ceil((q.data?.total??0)/(q.data?.limit??20)))}</span><Button type="button" variant="outline" size="sm" disabled={q.isFetching||!q.data||page*q.data.limit>=q.data.total} onClick={()=>setPage(p=>p+1)}>Next</Button></div>
   </div>
   {onAdd&&<div className="min-w-0 rounded-lg border"><div className="flex flex-wrap items-center gap-2 border-b p-3"><div className="mr-auto"><h4 className="text-sm font-semibold">Selected questions</h4><p className="text-xs text-muted-foreground">{selected.length} selected across folders</p></div><label className="text-xs flex gap-1"><input type="checkbox" checked={details} onChange={e=>setDetails(e.target.checked)}/>Details</label><Button type="button" size="sm" variant="ghost" disabled={!selected.length} onClick={()=>setSelected([])}>Clear</Button></div>
    <div className="max-h-[55vh] min-h-48 space-y-3 overflow-auto p-2">{selected.map((r,i)=><article key={r.id} className="space-y-2 rounded-lg border bg-background p-3" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();e.stopPropagation();drop(r.id);}}><div className="flex items-center gap-1"><span draggable onDragStart={e=>{drag.current={side:'selected',id:r.id,chapterId:r.chapterId};e.dataTransfer.setData('text/plain',r.id);e.dataTransfer.effectAllowed='move';}} onDragEnd={()=>{drag.current=null;}} className="cursor-grab"><GripVertical className="h-4 w-4"/></span><span className="flex-1 text-sm font-medium">Question {i+1}</span><Button type="button" size="icon" variant="ghost" disabled={i===0} aria-label="Move up" onClick={()=>move(r.id,i-1)}><ArrowUp className="h-4 w-4"/></Button><Button type="button" size="icon" variant="ghost" disabled={i===selected.length-1} aria-label="Move down" onClick={()=>move(r.id,i+1)}><ArrowDown className="h-4 w-4"/></Button><Button type="button" size="icon" variant="ghost" aria-label="Remove question" onClick={()=>remove(r.id)}><X className="h-4 w-4"/></Button></div><p className="text-xs text-muted-foreground">{chapterLabel(r.chapterId,nodes)}</p>{details?<QuestionDetails q={r}/>:<p className="text-sm">{r.questionText||'Image question'}</p>}</article>)}<div className="rounded-md border border-dashed p-4 text-center text-xs text-muted-foreground" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();drop();}}>Drop questions here</div></div>
    <div className="border-t p-3"><Button type="button" className="w-full" disabled={!selected.length||!selected.every(eligible)} onClick={copy}>Add {selected.length} questions to exam</Button></div>
   </div>}
  </div>
 </section>;
}
