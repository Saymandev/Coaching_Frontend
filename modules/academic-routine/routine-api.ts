import api from '@/lib/api-client';

export type Batch = { id:string; name:string; courseId:string; teacherId:string|null; days:string[]; startTime:string; status:string };
export type Topic = { id:string; chapterId:string; name:string; path:string; priority:number; active:boolean };
export type Syllabus = { revision:number; deadline:string|null; topics:Topic[] };
export type TopicRef = Pick<Topic,'id'|'chapterId'|'name'|'path'>;
export type CoverageStatus = 'complete'|'partial'|'scheduled'|'missing';
export type CoverageTopic = Topic & {classStatus:CoverageStatus;examStatus:CoverageStatus};
export type Summary = {total:number; completed:number; remaining:number; unscheduled:number; partial:number; tested:number; examPending:number; percent:number|null};
export type Progress = {batchId:string;deadline:string|null;configured:boolean;summary:Summary;topics:CoverageTopic[]};
export type Completion = {batchId:string;states:{id:string;status:'complete'|'partial'}[]};
export type Entry = {
  id:string;kind:'class'|'exam';title:string;start:string;end:string;batchIds:string[];teacherId:string|null;teacherName?:string|null;
  room:string;topics:TopicRef[];examId:string|null;status:'draft'|'published'|'cancelled';completion:Completion[];
};
export type EntryInput = Pick<Entry,'kind'|'title'|'start'|'end'|'batchIds'|'teacherId'|'room'|'examId'> & {topicIds:string[]};
export type Day = {date:string;revision:number;entries:Entry[]};
export type ActualExam = {id:string;date:string;start:string;title:string;endTime:string|null;durationMinutes:number|null;status:string;batchIds:string[];isPublic:boolean;examVisibility:string};
export type Week = {days:Day[];exams:ActualExam[]};
export type Setup = {batches:Batch[];teachers:{id:string;name:string}[];chapters:{id:string;path:string}[];timezone:string};
export type StudentWeek = {batches:Pick<Batch,'id'|'name'>[];days:Omit<Day,'revision'>[];exams:ActualExam[]};
export type Suggestions = {suggestions:{date:string;entry:Entry}[];blocked:{date:string;reason:string}[];remaining:number};
export const emptyEntry = (batchIds:string[]=[]):EntryInput => ({kind:'class',title:'',start:'08:30',end:'09:30',batchIds,teacherId:null,room:'',examId:null,topicIds:[]});
export const entryInput = (e:Entry):EntryInput => ({
  kind:e.kind,title:e.title,start:e.start,end:e.end,batchIds:e.batchIds,teacherId:e.teacherId,room:e.room,examId:e.examId,topicIds:e.topics.map(t=>t.id),
});
const root='/academic-routine';
export const routineApi = {
  setup:()=>api.get<Setup>(root+'/setup').then(r=>r.data),
  week:(start:string)=>api.get<Week>(root+'/week',{params:{start}}).then(r=>r.data),
  myWeek:(start:string)=>api.get<StudentWeek>(root+'/my-week',{params:{start}}).then(r=>r.data),
  syllabus:(id:string)=>api.get<Syllabus>(root+'/syllabus/'+id).then(r=>r.data),
  saveSyllabus:(id:string,body:{revision:number;deadline:string|null;topics:Pick<Topic,'chapterId'|'name'|'priority'|'active'>[]})=>api.post<Syllabus>(root+'/syllabus/'+id,body).then(r=>r.data),
  commonTopics:(ids:string[])=>api.get<Topic[]>(root+'/common-topics',{params:{batchIds:ids.join(',')}}).then(r=>r.data),
  mutateDay:(date:string,revision:number,body:Record<string,unknown>)=>api.post<Day>(root+'/day/'+date,{...body,revision}).then(r=>r.data),
  progress:(id:string)=>api.get<Progress>(root+'/progress/'+id).then(r=>r.data),
  compare:(batchIds:string[])=>api.post<Pick<Progress,'batchId'|'configured'|'deadline'|'summary'>[]>(root+'/compare',{batchIds}).then(r=>r.data),
  suggest:(body:Record<string,unknown>)=>api.post<Suggestions>(root+'/suggest',body).then(r=>r.data),
};
export const dateKey=(date:Date=new Date())=>new Date(date.getTime()+6*60*60*1000).toISOString().slice(0,10);
export const addDays=(date:string,days:number)=>new Date(Date.parse(date+'T00:00:00Z')+days*86400000).toISOString().slice(0,10);
export const startOfWeek=(date=dateKey())=>addDays(date,-new Date(date+'T00:00:00Z').getUTCDay());
export const dayLabel=(date:string,short=false)=>new Intl.DateTimeFormat('en-GB',{weekday:short?'short':'long',day:'numeric',month:'short',timeZone:'UTC'}).format(new Date(date+'T00:00:00Z'));
export const timeLabel=(time:string)=>{
  const [h,m]=time.split(':').map(Number);
  return (h%12||12)+':'+String(m).padStart(2,'0')+(h>=12?' PM':' AM');
};
export const formatError=(e:unknown)=>{
  const err=e as {response?:{data?:{message?:string|string[]}};message?:string};
  const message=err?.response?.data?.message;
  return Array.isArray(message)?message.join(', '):typeof message==='string'?message:err?.message||'Something went wrong.';
};
export const completionLabel=(entry:Entry)=>{
  if (entry.status==='cancelled') return 'Cancelled';
  if (entry.status==='draft') return 'Draft';
  const done=entry.batchIds.every(batch=>entry.completion.some(c=>c.batchId===batch&&entry.topics.every(t=>c.states.some(s=>s.id===t.id&&s.status==='complete'))));
  return done?'Completed':entry.completion.length?'Partially completed':'Published';
};
