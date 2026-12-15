'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useSocket } from '@/providers/socket-provider';
import { ArrowLeft, ChevronLeft, ChevronRight, Copy, CornerUpLeft, Forward, MessageSquare, Paperclip, Plus, RefreshCw, Search, Send, X } from 'lucide-react';
import api from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';

type Page={id:string;name:string};
type Status={enabled:boolean;pages:Page[];attachmentsEnabled:boolean;webhookEnabled?:boolean;fileUploadEnabled?:boolean};
type Thread={id:string;recipient:{id:string;name:string};updatedAt:string;folderId:string|null;assigneeId?:string|null};
type Message={id:string;text:string;fromId:string;fromName:string;createdAt:string;attachments:{name:string;url:string;kind:string}[];unsupported:boolean;deliveryStatus?:'sent'|'delivered'|'seen'};
type MessagePage={id:string;recipient:{id:string;name:string};messages:Message[];next:string|null;canReply:boolean;expiresAt:string|null};
type Folder={id:string;name:string};
type SavedReply={id:string;title:string;text:string};
type Assignee={id:string;name:string};
type ThreadPage={data:Thread[];next:string|null};
const base='/messenger';
const errorText=(e:unknown)=>{const v=(e as {response?:{data?:{message?:unknown}}})?.response?.data?.message;return typeof v==='string'?v:'Request failed. Refresh and retry.';};
const date=(value:string)=>{const t=new Date(value);return Number.isNaN(t.getTime())?'':t.toLocaleString('en-GB',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Dhaka'});};
const field='h-9 min-w-0 rounded-md border bg-background px-2 text-sm';
const request=(page:string)=>base+'/pages/'+encodeURIComponent(page);
const threadPath=(page:string,id:string)=>request(page)+'/conversations/'+encodeURIComponent(id);
const safeLink=(url:string)=>{try{const u=new URL(url);return u.protocol==='https:'&&!u.username&&!u.password?u.href:null;}catch{return null;}};

export default function MessengerPage(){
 const status=useQuery<Status>({queryKey:['messenger-status'],queryFn:async({signal})=>(await api.get(base+'/status',{signal})).data,retry:false,gcTime:0});
 const [pageId,setPageId]=useState('');
 const page=status.data?.pages.find(p=>p.id===pageId)??status.data?.pages[0];
 return <div className="space-y-4">
  <header className="flex flex-wrap items-center justify-between gap-3"><div><h1 className="text-2xl font-semibold tracking-tight">Messenger inbox</h1><p className="text-sm text-muted-foreground">Manage Facebook Page conversations and organize inquiries.</p></div>{page&&<label className="flex min-w-0 max-w-full items-center gap-2 text-sm">Page <select className={field} value={page.id} onChange={e=>setPageId(e.target.value)}>{status.data?.pages.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>}</header>
  {status.isPending&&<Skeleton className="h-64 w-full rounded-xl"/>}
  {status.isError&&<div className="rounded-xl border bg-card p-5" role="alert">{errorText(status.error)} <Button type="button" variant="outline" size="sm" onClick={()=>void status.refetch()}>Retry</Button></div>}
  {status.data&&!status.data.enabled&&<div className="rounded-xl border bg-card p-8 text-center space-y-3"><MessageSquare className="mx-auto h-10 w-10 text-muted-foreground"/><h2 className="font-semibold">Connect a Facebook Page</h2><p className="mx-auto max-w-md text-sm text-muted-foreground">A server administrator must configure a Meta Page access token and the required permissions. Messaging is disabled until configured. No token is entered into or stored in this browser.</p><Button type="button" variant="outline" onClick={()=>void status.refetch()}><RefreshCw className="mr-2 h-4 w-4"/>Check connection</Button></div>}
  {page&&status.data?.enabled&&<Inbox key={page.id} page={page} attachmentsEnabled={status.data.attachmentsEnabled} webhookEnabled={!!status.data.webhookEnabled} fileUploadEnabled={!!status.data.fileUploadEnabled}/>}
 </div>;
}

function Inbox({page,attachmentsEnabled,webhookEnabled,fileUploadEnabled}:{page:Page;attachmentsEnabled:boolean;webhookEnabled:boolean;fileUploadEnabled:boolean}){
 const client=useQueryClient();
 const [cursorHistory,setCursorHistory]=useState<(string|undefined)[]>([undefined]);
 const after=cursorHistory[cursorHistory.length-1];
 const [thread,setThread]=useState<Thread|null>(null),[folderFilter,setFolderFilter]=useState('all'),[search,setSearch]=useState('');
 const [mobileThread,setMobileThread]=useState(false),[newFolder,setNewFolder]=useState(''),[creatingFolder,setCreatingFolder]=useState(false),[busyFolder,setBusyFolder]=useState(false),[notice,setNotice]=useState('');
 const [forward,setForward]=useState<{text:string;source:string}|null>(null),[forwardDraft,setForwardDraft]=useState<{threadId:string;text:string}|null>(null);
 const list=useQuery<ThreadPage>({queryKey:['messenger-threads',page.id,after],queryFn:async({signal})=>(await api.get(request(page.id)+'/conversations',{params:{after},signal})).data,retry:false,gcTime:0,staleTime:5000,refetchOnWindowFocus:true});
 const folders=useQuery<{data:Folder[]}>({queryKey:['messenger-folders',page.id],queryFn:async({signal})=>(await api.get(request(page.id)+'/folders',{signal})).data,retry:false,gcTime:0});
 const assignees=useQuery<{data:Assignee[]}>({queryKey:['messenger-assignees',page.id],queryFn:async({signal})=>(await api.get(request(page.id)+'/assignees',{signal})).data,retry:false,gcTime:0,refetchOnWindowFocus:false});
 const [assigneeFilter,setAssigneeFilter]=useState('all');
 const {socket,isConnected}=useSocket();
 const [lastMessageEvent, setLastMessageEvent] = useState('');
 const [liveSubscribed,setLiveSubscribed]=useState(false);
 useEffect(()=>{
  setLastMessageEvent('');
  if(!socket||!webhookEnabled)return;
  let disposed=false, timer:ReturnType<typeof setTimeout>|undefined;
  type Change={contactId:string;messageChanged?:boolean;readAt?:number;deliveredAt?:number};
  const pending=new Set<string>();
  let retry: ReturnType<typeof setTimeout> | undefined;
  let generation = 0;
  const refresh=async(all=false)=>{
   const request = ++generation;
   clearTimeout(retry);
   const contacts=new Set(pending);
   pending.clear();
   const threads={queryKey:['messenger-threads',page.id],type:'active' as const};
   const messages={
    queryKey:['messenger-messages',page.id],
    type:'active' as const,
    predicate:(query:{state:{data:unknown}})=>{
     const data=query.state.data as MessagePage|undefined;
     return all||!data||contacts.has(data.recipient.id);
    },
   };
   const latestIds = () => client.getQueriesData<MessagePage>(messages)
    .filter(([key]) => !key[3])
    .map(([,data]) => data?.messages.map(message => message.id).join(',')).join('|');
   const before = all ? '' : latestIds();
   // An initial fetch can predate the webhook. Restart it with the new event.
   await Promise.all([client.cancelQueries(threads),client.cancelQueries(messages)]);
   if(disposed)return;
   await Promise.all([
    client.invalidateQueries({...threads,refetchType:'active'}),
    client.invalidateQueries({...messages,refetchType:'active'}),
   ]);
   if (disposed || request !== generation || all) return;
   // One delayed reconciliation if Graph still returned the pre-event conversation.
   if (before === latestIds()) {
    retry = setTimeout(() => {
     if (disposed || request !== generation || !socket?.connected) return;
     void client.refetchQueries(threads, {cancelRefetch:false});
     if (before === latestIds()) void client.refetchQueries(messages, {cancelRefetch:false});
    }, 2500);
   }
  };
  function activity(event:{pageId:string;changes:Change[]}){
   if(disposed||event?.pageId!==page.id||!Array.isArray(event.changes))return;
   for(const change of event.changes){
    if(!change||typeof change.contactId!=='string')continue;
    if(change.messageChanged){
     pending.add(change.contactId);
     setLastMessageEvent(new Date().toLocaleTimeString());
    }
    if(typeof change.readAt==='number'||typeof change.deliveredAt==='number'){
     for(const [key,data] of client.getQueriesData<MessagePage>({queryKey:['messenger-messages',page.id]})){
      if(data?.recipient.id!==change.contactId)continue;
      client.setQueryData<MessagePage>(key,old=>old?{...old,messages:old.messages.map(m=>{
       if(m.fromId!==page.id)return m;
       const time=Date.parse(m.createdAt);
       if(!Number.isFinite(time))return m;
       const deliveryStatus=m.deliveryStatus==='seen'||(change.readAt??0)>=time?'seen':m.deliveryStatus==='delivered'||(change.deliveredAt??0)>=time?'delivered':m.deliveryStatus??'sent';
       return {...m,deliveryStatus};
      })}:old);
     }
    }
   }
   if(pending.size&&!timer)timer=setTimeout(()=>{timer=undefined;if(!disposed)void refresh();},650);
  }
  function subscribe(){
   socket?.timeout(5000).emit('messenger:subscribe',{pageId:page.id},(err:unknown,ack?:{ok:boolean})=>{
    if(disposed)return;
    setLiveSubscribed(!err&&ack?.ok===true);
    // One catch-up read on initial subscription/reconnect closes the gap; never poll.
    if(!err&&ack?.ok===true)void refresh(true);
   });
  }
  function disconnected(){generation++;clearTimeout(retry);setLiveSubscribed(false);if(timer)clearTimeout(timer);timer=undefined;pending.clear();}
  socket.on('messenger:activity',activity);socket.on('connect',subscribe);socket.on('disconnect',disconnected);
  if(socket.connected)subscribe();
  return ()=>{disposed=true;clearTimeout(retry);if(timer)clearTimeout(timer);socket.off('messenger:activity',activity);socket.off('connect',subscribe);socket.off('disconnect',disconnected);if(socket.connected)socket.emit('messenger:unsubscribe',{pageId:page.id});};
 },[socket,webhookEnabled,client,page.id]);
 const rows=list.data?.data??[];
 const folderRows=folders.data?.data??[];
 const visible=rows.filter(r=>(assigneeFilter==='all'||(assigneeFilter==='none'?!r.assigneeId:r.assigneeId===assigneeFilter))&&(folderFilter==='all'||(folderFilter==='none'?!r.folderId:r.folderId===folderFilter))&&r.recipient.name.toLocaleLowerCase().includes(search.toLocaleLowerCase()));
 function open(t:Thread){setThread(t);setMobileThread(true);setForwardDraft(null);}
 async function createFolder(){
  if(!newFolder.trim()||busyFolder)return;
  setBusyFolder(true);setNotice('');
  try{await api.post(request(page.id)+'/folders',{name:newFolder.trim()});setNewFolder('');setCreatingFolder(false);await folders.refetch();}
  catch(e){setNotice(errorText(e));}finally{setBusyFolder(false);}
 }
 async function assign(folderId:string|null){
  if(!thread||busyFolder)return;
  const selectedId=thread.id;setBusyFolder(true);setNotice('');
  try{await api.post(threadPath(page.id,selectedId)+'/folder',{folderId});setThread(current=>current?.id===selectedId?{...current,folderId}:current);await client.invalidateQueries({queryKey:['messenger-threads',page.id]});}
  catch(e){setNotice(errorText(e));}finally{setBusyFolder(false);}
 }
 async function assignAdmin(assigneeId:string|null){
  if(!thread||busyFolder)return;
  const selectedId=thread.id;setBusyFolder(true);setNotice('');
  try{await api.post(threadPath(page.id,selectedId)+'/assignee',{assigneeId});setThread(current=>current?.id===selectedId?{...current,assigneeId}:current);await client.invalidateQueries({queryKey:['messenger-threads',page.id]});}
  catch(e){setNotice(errorText(e));}finally{setBusyFolder(false);}
 }
 function prepareForward(t:Thread){
  if(!forward||t.id===forward.source||!window.confirm('Prepare a new message to '+t.recipient.name+'? Review the recipient and text before sending.'))return;
  setForwardDraft({threadId:t.id,text:forward.text});setThread(t);setMobileThread(true);setForward(null);
 }
 return <div className="space-y-3">
  {notice&&<p role="status" className="rounded-md border bg-card p-3 text-sm">{notice}</p>}
  {forward&&<div className="flex flex-wrap items-center gap-2 rounded-lg border bg-muted/30 p-3 text-sm"><Forward className="h-4 w-4"/><span className="flex-1">Choose a different conversation to prepare the forwarded text. Nothing is sent automatically.</span><Button type="button" size="sm" variant="outline" onClick={()=>setForward(null)}>Cancel</Button></div>}
  <div className="grid min-w-0 overflow-hidden rounded-xl border bg-card lg:grid-cols-[minmax(240px,300px)_minmax(0,1fr)]">
   <aside className={(mobileThread&&!forward?'hidden lg:flex':'flex')+' min-w-0 flex-col border-b lg:border-b-0 lg:border-r'}>
    <div className="space-y-2 border-b p-3">
      <div className="flex items-center gap-2"><h2 className="mr-auto text-sm font-semibold">Conversations</h2><Button type="button" size="icon" variant="ghost" title="Refresh conversations" aria-label="Refresh conversations" disabled={list.isFetching} onClick={()=>void list.refetch()}><RefreshCw className="h-4 w-4"/></Button></div>
      <div className="relative"><Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground"/><Input className="pl-9" aria-label="Search conversations on this page" placeholder="Search this page" value={search} onChange={e=>setSearch(e.target.value)}/></div>
      <div className="flex gap-1"><select aria-label="Filter folder" className={field+' flex-1'} value={folderFilter} onChange={e=>setFolderFilter(e.target.value)}><option value="all">All folders</option><option value="none">Unfiled</option>{folderRows.map(f=><option value={f.id} key={f.id}>{f.name}</option>)}</select><Button type="button" size="icon" variant="outline" aria-label="Create folder" onClick={()=>setCreatingFolder(v=>!v)}><Plus className="h-4 w-4"/></Button></div>
      <select aria-label="Filter assigned admin" className={field+' w-full'} value={assigneeFilter} onChange={e=>setAssigneeFilter(e.target.value)}><option value="all">All assignees</option><option value="none">Unassigned</option>{assignees.data?.data.map(a=><option key={a.id} value={a.id}>{a.name}</option>)}</select>
      {assignees.isError&&<p role="alert" className="text-xs text-muted-foreground">Could not load admins. <button type="button" className="underline" onClick={()=>void assignees.refetch()}>Retry</button></p>}
      {creatingFolder&&<div className="flex gap-1"><Input aria-label="Folder name" placeholder="Folder name" maxLength={80} value={newFolder} onChange={e=>setNewFolder(e.target.value)}/><Button type="button" size="sm" disabled={busyFolder||!newFolder.trim()} onClick={()=>void createFolder()}>Add</Button></div>}
      {folders.isError&&<p role="alert" className="text-xs text-muted-foreground">Could not load folders. <button type="button" className="underline" onClick={()=>void folders.refetch()}>Retry</button></p>}
    </div>
    <div className="min-h-48 max-h-[65dvh] overflow-auto overscroll-contain p-2 lg:h-[60dvh]">
      {list.isPending&&<div className="space-y-2">{[1,2,3,4,5].map(i=><Skeleton key={i} className="h-14 w-full"/>)}</div>}
      {list.isError&&<p role="alert" className="p-3 text-sm">{errorText(list.error)} <button type="button" className="underline" onClick={()=>void list.refetch()}>Retry</button></p>}
      {visible.map(t=><button type="button" key={t.id} disabled={!!forward&&forward.source===t.id} onClick={()=>forward?prepareForward(t):open(t)} aria-pressed={thread?.id===t.id} className={'flex w-full items-start gap-3 rounded-lg p-3 text-left transition-colors '+(thread?.id===t.id?'bg-primary/10 ring-1 ring-inset ring-primary/20':'hover:bg-muted/60')}><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-semibold">{t.recipient.name.slice(0,1).toUpperCase()}</span><span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{t.recipient.name}</span><span className="block text-xs text-muted-foreground">{date(t.updatedAt)}</span>{t.folderId&&<span className="block text-xs text-muted-foreground">{folderRows.find(f=>f.id===t.folderId)?.name??'Folder'}</span>}{t.assigneeId&&<span className="block truncate text-xs text-muted-foreground">Assigned: {assignees.data?.data.find(a=>a.id===t.assigneeId)?.name??'Unavailable admin'}</span>}</span></button>)}
      {!list.isPending&&!list.isError&&!visible.length&&<p className="p-5 text-center text-sm text-muted-foreground">No conversations on this page.</p>}
    </div>
    <div className="flex items-center justify-between gap-2 border-t p-2 text-xs"><Button type="button" size="icon" variant="ghost" aria-label="Previous conversation page" disabled={cursorHistory.length<=1||list.isFetching} onClick={()=>setCursorHistory(old=>old.slice(0,-1))}><ChevronLeft className="h-4 w-4"/></Button><span>Page {cursorHistory.length}</span><Button type="button" size="icon" variant="ghost" aria-label="Next conversation page" disabled={!list.data?.next||list.isFetching} onClick={()=>setCursorHistory(old=>[...old,list.data!.next!])}><ChevronRight className="h-4 w-4"/></Button></div>
   </aside>
   <section className={(!mobileThread?'hidden lg:flex':'flex')+' min-w-0 flex-col'}>
    {thread?<Conversation key={thread.id} page={page} thread={thread} attachmentsEnabled={attachmentsEnabled} fileUploadEnabled={fileUploadEnabled} folders={folderRows} assignees={assignees.data?.data??[]} assigneesReady={assignees.isSuccess} busyFolder={busyFolder} onAssign={assign} onAssignAdmin={assignAdmin} onBack={()=>setMobileThread(false)} onForward={m=>{setForward({text:m.text,source:thread.id});setMobileThread(false);}} initialText={forwardDraft?.threadId===thread.id?forwardDraft.text:''} onSent={()=>void list.refetch()}/>:<div className="flex min-h-96 flex-1 flex-col items-center justify-center gap-3 p-8 text-center text-muted-foreground"><MessageSquare className="h-10 w-10"/><p className="text-sm">Select a conversation to view and reply to messages.</p></div>}
   </section>
  </div>
  <p className="text-xs text-muted-foreground">{webhookEnabled?(isConnected&&liveSubscribed?'Live updates connected.':'Live updates disconnected. Use Refresh to catch up.'):'Messages are retrieved from Meta on request.'} {lastMessageEvent && <span role="status">Last message event · {lastMessageEvent}</span>} Folders are local to this admin inbox. Search and folder filtering apply to the current conversation page.</p>
 </div>;
}

function Conversation({page,thread,attachmentsEnabled,fileUploadEnabled,folders,assignees,assigneesReady,busyFolder,onAssign,onAssignAdmin,onBack,onForward,initialText,onSent}:{page:Page;thread:Thread;attachmentsEnabled:boolean;fileUploadEnabled:boolean;folders:Folder[];assignees:Assignee[];assigneesReady:boolean;busyFolder:boolean;onAssign:(id:string|null)=>void;onAssignAdmin:(id:string|null)=>void;onBack:()=>void;onForward:(m:Message)=>void;initialText:string;onSent:()=>void}){
 const [history,setHistory]=useState<(string|undefined)[]>([undefined]),after=history[history.length-1];
 const [draft,setDraft]=useState(initialText),[reply,setReply]=useState<Message|null>(null),[attachment,setAttachment]=useState(false),[mediaType,setMediaType]=useState('image'),[mediaUrl,setMediaUrl]=useState('');
 const [busy,setBusy]=useState(false),[error,setError]=useState('');
 const [uploadMode,setUploadMode]=useState<'file'|'url'>(fileUploadEnabled?'file':'url'),[localFile,setLocalFile]=useState<File|null>(null);
 const fileInput=useRef<HTMLInputElement>(null);
 const sentRequest=useRef<{fingerprint:string;id:string}|null>(null);
 const lastTyping=useRef(0);
 const [actionBusy,setActionBusy]=useState(false);
 const [showReplies,setShowReplies]=useState(false);
 const q=useQuery<MessagePage>({queryKey:['messenger-messages',page.id,thread.id,after],queryFn:async({signal})=>(await api.get(threadPath(page.id,thread.id)+'/messages',{params:{after},signal})).data,retry:false,gcTime:0,staleTime:5000,refetchOnWindowFocus:true});
 const messages=useMemo(()=>[...(q.data?.messages??[])].sort((a,b)=>Date.parse(a.createdAt)-Date.parse(b.createdAt)),[q.data?.messages]);
 const messageScroll=useRef<HTMLDivElement>(null);
 const followLatest=useRef(true);
 const lastPage=useRef<string|undefined>(undefined);
 const lastMessageId=messages[messages.length-1]?.id;
 useEffect(()=>{
  const el=messageScroll.current;
  if(!el||!lastMessageId)return;
  const pageChanged=lastPage.current!==after;
  lastPage.current=after;
  if(pageChanged&&after){el.scrollTop=0;return;}
  if(!after&&(pageChanged||followLatest.current))el.scrollTop=el.scrollHeight;
 },[after,lastMessageId]);
 function jumpToLatest(){
  followLatest.current=true;
  if(after){setReply(null);setHistory([undefined]);}
  else if(messageScroll.current)messageScroll.current.scrollTop=messageScroll.current.scrollHeight;
 }
 const open=!!q.data?.canReply&&!after;
 async function senderAction(action:'mark_seen'|'typing_on'|'typing_off',quiet=false){
  if(!open)return;
  try{await api.post(threadPath(page.id,thread.id)+'/action',{action});}catch(e){if(!quiet)setError(errorText(e));}
 }
 async function markSeen(){if(actionBusy)return;setActionBusy(true);try{await senderAction('mark_seen');}finally{setActionBusy(false);}}
 function typeDraft(value:string){setDraft(value);const now=Date.now();if(value.trim()&&open&&now-lastTyping.current>20000){lastTyping.current=now;void senderAction('typing_on',true);}}
 async function send(){
  if(busy||!open||!(attachment?(uploadMode==='file'?localFile:mediaUrl.trim()):draft.trim()))return;
  setBusy(true);setError('');
  const direct=attachment&&uploadMode==='file'?localFile:null;
  const body=attachment?{attachment:{type:mediaType,url:mediaUrl.trim()},replyTo:reply?.id}:{text:draft.trim(),replyTo:reply?.id};
  const fingerprint=JSON.stringify(direct?{file:direct.name,size:direct.size,lastModified:direct.lastModified,replyTo:reply?.id}:body);
  if(sentRequest.current?.fingerprint!==fingerprint)sentRequest.current={fingerprint,id:crypto.randomUUID()};
  try{if(direct){const form=new FormData();form.append('file',direct);form.append('requestId',sentRequest.current.id);if(reply)form.append('replyTo',reply.id);await api.post(threadPath(page.id,thread.id)+'/send-file',form);}else await api.post(threadPath(page.id,thread.id)+'/send',{...body,requestId:sentRequest.current.id});followLatest.current=true;setDraft('');setMediaUrl('');setLocalFile(null);setReply(null);setAttachment(false);sentRequest.current=null;await q.refetch();onSent();}
  catch(e){setError(errorText(e));}finally{setBusy(false);}
 }
 async function copy(m:Message){try{await navigator.clipboard.writeText(m.text);setError('');}catch{setError('Clipboard unavailable. Select the message text to copy it.');}}
 return <>
  <header className="flex flex-wrap items-center gap-2 border-b p-3"><Button type="button" size="icon" variant="ghost" className="lg:hidden" aria-label="Back to conversations" onClick={onBack}><ArrowLeft className="h-4 w-4"/></Button><div className="min-w-0 flex-1"><h2 className="truncate font-semibold">{thread.recipient.name}</h2><p className="text-xs text-muted-foreground">{page.name} · Facebook Messenger</p></div><select className={field+' max-w-full flex-1 sm:max-w-40'} aria-label="Assign conversation folder" disabled={busyFolder} value={thread.folderId??''} onChange={e=>onAssign(e.target.value||null)}><option value="">Unfiled</option>{folders.map(f=><option key={f.id} value={f.id}>{f.name}</option>)}</select><select className={field+' max-w-full flex-1 sm:max-w-40'} aria-label="Assign admin" disabled={busyFolder||!assigneesReady} value={thread.assigneeId??''} onChange={e=>onAssignAdmin(e.target.value||null)}><option value="">Unassigned</option>{thread.assigneeId&&!assignees.some(a=>a.id===thread.assigneeId)&&<option value={thread.assigneeId}>Unavailable admin</option>}{assignees.map(a=><option key={a.id} value={a.id}>{a.name}</option>)}</select><Button type="button" size="icon" variant="ghost" aria-label="Refresh messages" disabled={q.isFetching} onClick={()=>void q.refetch()}><RefreshCw className="h-4 w-4"/></Button></header>
  <div className="flex items-center justify-between flex-wrap gap-2 border-b px-3 py-2 text-xs text-muted-foreground"><Button type="button" size="sm" variant="ghost" disabled={!q.data?.next||q.isFetching} onClick={()=>{setReply(null);setHistory(old=>[...old,q.data!.next!]);}}>Older messages</Button><span className="hidden sm:inline">Page {history.length}</span><Button type="button" size="sm" variant="ghost" onClick={jumpToLatest}>Latest</Button><Button type="button" size="sm" variant="ghost" disabled={!after||q.isFetching} onClick={()=>{setReply(null);setHistory(old=>old.slice(0,-1));}}>Newer</Button></div>
  <div ref={messageScroll} aria-label="Conversation messages" onScroll={e=>{const el=e.currentTarget;followLatest.current=el.scrollHeight-el.clientHeight-el.scrollTop<96;}} className="min-h-36 max-h-[45dvh] flex-1 overflow-y-auto overscroll-contain p-3 space-y-3 lg:min-h-[45dvh] lg:max-h-[55dvh]">
   {q.isPending&&<div className="space-y-3"><Skeleton className="h-12 w-2/3"/><Skeleton className="ml-auto h-12 w-1/2"/><Skeleton className="h-12 w-2/3"/></div>}
   {q.isError&&<p role="alert" className="text-sm text-destructive">{errorText(q.error)} <Button type="button" variant="outline" size="sm" onClick={()=>void q.refetch()}>Retry</Button></p>}
   {messages.map(m=>{const outgoing=m.fromId===page.id;return <article key={m.id} className={'flex flex-col '+(outgoing?'items-end':'items-start')}><div className={'max-w-[90%] rounded-2xl px-3 py-2 text-sm [overflow-wrap:anywhere] whitespace-pre-wrap '+(outgoing?'bg-primary text-primary-foreground':'bg-muted text-foreground')}>{m.text||(!m.attachments.length?'Unsupported or unavailable message':'')}{m.attachments.map((a,i)=>{const url=safeLink(a.url);return url?<a key={i} className="mt-1 flex items-center gap-1 break-all underline" href={url} target="_blank" rel="noreferrer noopener"><Paperclip className="h-3 w-3 shrink-0"/>{a.name} ({a.kind})</a>:null;})}</div><div className="flex flex-wrap items-center gap-1 text-[11px] text-muted-foreground"><span>{date(m.createdAt)}{outgoing&&m.deliveryStatus?' · '+(m.deliveryStatus==='seen'?'Seen':m.deliveryStatus==='delivered'?'Delivered':'Sent'):''}</span><Button type="button" variant="ghost" size="icon" className="h-7 w-7" title="Reply" aria-label="Reply to message" disabled={!open} onClick={()=>setReply(m)}><CornerUpLeft className="h-3.5 w-3.5"/></Button>{m.text&&<><Button type="button" variant="ghost" size="icon" className="h-7 w-7" title="Copy" aria-label="Copy message" onClick={()=>void copy(m)}><Copy className="h-3.5 w-3.5"/></Button><Button type="button" variant="ghost" size="icon" className="h-7 w-7" title="Forward as new text" aria-label="Forward message text" onClick={()=>onForward(m)}><Forward className="h-3.5 w-3.5"/></Button></>}</div></article>;})}
   {!q.isPending&&!q.isError&&!messages.length&&<p className="text-center text-sm text-muted-foreground">No messages found.</p>}
  </div>
  <div className="space-y-2 border-t p-3">
   {q.data&&!q.data.canReply&&<p role="status" className="rounded-md border bg-muted/30 p-2 text-xs">Reply unavailable: no incoming message within the verified 24-hour window.</p>}
   {after&&<p className="text-xs text-muted-foreground">Return to the newest page to reply.</p>}
   {reply&&<div className="flex items-start gap-2 rounded-md border p-2 text-xs"><CornerUpLeft className="h-4 w-4 shrink-0"/><span className="min-w-0 flex-1 truncate">Replying to: {reply.text||'Attachment'}</span><Button type="button" variant="ghost" size="icon" className="h-6 w-6" aria-label="Cancel reply" onClick={()=>setReply(null)}><X className="h-4 w-4"/></Button></div>}
   {showReplies&&!attachment&&<SavedReplies pageId={page.id} canUse={open&&!busy} onUse={text=>{if(!draft.trim()||window.confirm('Replace the current draft with this saved reply?')){setDraft(text);setShowReplies(false);}}}/>}
   {attachment?<div className="space-y-2">{attachmentsEnabled&&fileUploadEnabled&&<div className="flex gap-2"><Button type="button" size="sm" variant={uploadMode==='file'?'default':'outline'} disabled={busy} onClick={()=>setUploadMode('file')}>Upload file</Button><Button type="button" size="sm" variant={uploadMode==='url'?'default':'outline'} disabled={busy} onClick={()=>setUploadMode('url')}>Media URL</Button></div>}{uploadMode==='file'?<div className="space-y-2"><input ref={fileInput} type="file" accept="image/jpeg,image/png,application/pdf,audio/mpeg,video/mp4" aria-label="Choose attachment" className="block w-full text-sm" disabled={busy||!open} onChange={e=>{const file=e.target.files?.[0];if(file&&file.size>0&&file.size<=8*1024*1024&&['image/jpeg','image/png','application/pdf','audio/mpeg','video/mp4'].includes(file.type)){setLocalFile(file);sentRequest.current=null;setError('');}else{setLocalFile(null);e.target.value='';if(file)setError('Choose JPEG, PNG, PDF, MP3 or MP4 up to 8 MB.');}}}/>{localFile&&<p className="text-xs break-all">{localFile.name} · {(localFile.size/1024/1024).toFixed(2)} MB</p>}<p className="text-xs text-muted-foreground">JPEG, PNG, PDF, MP3 or MP4 · up to 8 MB. The selected file is sent only when you press Send.</p></div>:<><div className="flex gap-2"><select aria-label="Attachment type" className={field} value={mediaType} onChange={e=>setMediaType(e.target.value)}>{['image','video','audio','file'].map(t=><option key={t}>{t}</option>)}</select><Input aria-label="Approved HTTPS media URL" placeholder="Approved HTTPS media URL" value={mediaUrl} onChange={e=>setMediaUrl(e.target.value)} disabled={busy||!open}/></div><p className="text-xs text-muted-foreground">Only configured public media hosts are allowed.</p></>}</div>:<Textarea rows={3} maxLength={2000} aria-label="Write a reply" placeholder="Write a reply..." value={draft} onChange={e=>typeDraft(e.target.value)} onBlur={()=>{if(lastTyping.current){lastTyping.current=0;void senderAction('typing_off',true);}}} disabled={busy||!open}/>}
   {error&&<p role="alert" className="text-xs text-destructive">{error}</p>}
   <div className="flex flex-wrap items-center gap-2"><Button type="button" size="sm" variant="outline" disabled={busy||attachment} aria-expanded={showReplies} onClick={()=>setShowReplies(v=>!v)}>Saved replies</Button><Button type="button" size="sm" variant="outline" disabled={(!attachmentsEnabled&&!fileUploadEnabled)||busy||!open} onClick={()=>setAttachment(v=>!v)}><Paperclip className="mr-1 h-4 w-4"/>{attachment?'Text message':'Attachment'}</Button><Button type="button" size="sm" variant="ghost" disabled={!open||actionBusy} onClick={()=>void markSeen()}>Mark seen</Button><span className="mr-auto text-xs text-muted-foreground">{attachment?'':draft.length+'/2000'}</span><Button type="button" size="sm" disabled={busy||!open||!(attachment?(uploadMode==='file'?localFile:mediaUrl.trim()):draft.trim())} onClick={()=>void send()}><Send className="mr-1.5 h-4 w-4"/>{busy?'Sending…':'Send'}</Button></div>
  </div>
 </>;
}

function SavedReplies({pageId,canUse,onUse}:{pageId:string;canUse:boolean;onUse:(text:string)=>void}){
 const q=useQuery<{data:SavedReply[]}>({queryKey:['messenger-saved-replies',pageId],queryFn:async({signal})=>(await api.get(request(pageId)+'/saved-replies',{signal})).data,retry:false,gcTime:0,refetchOnWindowFocus:false});
 const [title,setTitle]=useState(''),[text,setText]=useState(''),[creating,setCreating]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState('');
 async function create(){if(busy||!title.trim()||!text.trim())return;setBusy(true);setError('');try{await api.post(request(pageId)+'/saved-replies',{title,text});setTitle('');setText('');setCreating(false);await q.refetch();}catch(e){setError(errorText(e));}finally{setBusy(false);}}
 async function remove(reply:SavedReply){if(busy||!window.confirm('Delete saved reply "'+reply.title+'"?'))return;setBusy(true);setError('');try{await api.post(request(pageId)+'/saved-replies/'+encodeURIComponent(reply.id)+'/delete');await q.refetch();}catch(e){setError(errorText(e));}finally{setBusy(false);}}
 return <section className="space-y-2 rounded-lg border bg-card p-3">
  <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="text-sm font-semibold">Saved replies</h3><Button type="button" size="sm" variant="outline" disabled={busy} onClick={()=>setCreating(v=>!v)}>{creating?'Cancel':'New reply'}</Button></div>
  {creating&&<div className="space-y-2"><Input aria-label="Reply title" placeholder="e.g. Admission information" maxLength={80} value={title} onChange={e=>setTitle(e.target.value)}/><Textarea aria-label="Reply text" placeholder="Write reusable reply text" maxLength={2000} rows={3} value={text} onChange={e=>setText(e.target.value)}/><Button type="button" size="sm" disabled={busy||!title.trim()||!text.trim()} onClick={()=>void create()}>Save reply</Button></div>}
  {q.isPending&&<Skeleton className="h-12 w-full"/>}
  {q.isError&&<p role="alert" className="text-xs">{errorText(q.error)} <button type="button" className="underline" onClick={()=>void q.refetch()}>Retry</button></p>}
  <div className="max-h-48 space-y-1 overflow-auto">{q.data?.data.map(r=><div key={r.id} className="flex flex-wrap items-center gap-2 rounded-md border p-2"><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{r.title}</p><p className="line-clamp-2 break-words text-xs text-muted-foreground">{r.text}</p></div><Button type="button" variant="outline" size="sm" disabled={!canUse||busy} onClick={()=>onUse(r.text)}>Use</Button><Button type="button" variant="ghost" size="sm" disabled={busy} onClick={()=>void remove(r)}>Delete</Button></div>)}</div>
  {q.isSuccess&&!q.data.data.length&&!creating&&<p className="text-xs text-muted-foreground">Create a reply to reuse common answers.</p>}
  {error&&<p role="alert" className="text-xs text-destructive">{error}</p>}
  <p className="text-xs text-muted-foreground">Using a reply fills the draft only. Review and press Send yourself.</p>
 </section>;
}
