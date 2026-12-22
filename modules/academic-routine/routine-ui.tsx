'use client';

import type { ReactNode } from 'react';
import { ChevronLeft, ChevronRight, Printer } from 'lucide-react';
import { addDays, dayLabel, startOfWeek, timeLabel, completionLabel, type Entry, type ActualExam, type CoverageStatus } from './routine-api';

export const inputClass='min-h-10 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary';
export const buttonClass='inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-border bg-background px-3 py-2 text-sm font-medium hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50';
export const primaryClass=buttonClass+' border-transparent !bg-brand-600 !text-white hover:!bg-brand-700';
export const cardClass='rounded-xl border border-border bg-card p-4 sm:p-5 shadow-sm';
export function Field({label,children}:{label:string;children:ReactNode}) {
  return <label className="grid gap-1.5 text-sm font-medium">{label}{children}</label>;
}
export function WeekControls({week,onChange}:{week:string;onChange:(week:string)=>void}) {
  return <div className="flex flex-wrap items-center gap-2 print:hidden">
    <button className={buttonClass} type="button" aria-label="Previous week" onClick={()=>onChange(addDays(week,-7))}><ChevronLeft className="h-4 w-4"/></button>
    <span className="min-w-36 text-center text-sm font-semibold">{dayLabel(week,true)} – {dayLabel(addDays(week,6),true)}</span>
    <button className={buttonClass} type="button" aria-label="Next week" onClick={()=>onChange(addDays(week,7))}><ChevronRight className="h-4 w-4"/></button>
    <button className={buttonClass} type="button" onClick={()=>onChange(startOfWeek())}>Today</button>
    <input aria-label="Week starting date" className={inputClass+' !w-auto'} type="date" value={week} min="2000-01-01" max="2099-12-24" onChange={e=>{if(e.target.value)onChange(e.target.value)}}/>
  </div>;
}
export function PrintButton(){return <button type="button" className={buttonClass+' print:hidden'} onClick={()=>window.print()}><Printer className="h-4 w-4"/> Print / PDF</button>}
export function PrintStyles(){return <style>{`@media print { @page { size: landscape; margin: 10mm; } body * { visibility: hidden; } #routine-print, #routine-print * { visibility: visible; color: #111827 !important; } #routine-print { position: absolute; left: 0; top: 0; width: 100%; overflow: visible !important; font-size: 11px; } #routine-print [data-routine-scroll] { display:block !important; overflow: visible !important; } #routine-print [data-routine-mobile] { display:none !important; } #routine-print table { min-width: 0 !important; width:100%; table-layout: fixed; } #routine-print tr, #routine-print article { break-inside: avoid; } #routine-print .print-hidden { display: none !important; } }`}</style>}
export function Status({value}:{value:CoverageStatus}){
  const labels={complete:'Completed',partial:'Partial',scheduled:'Planned',missing:'Missing'};
  const colors={complete:'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',partial:'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',scheduled:'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300',missing:'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300'};
  return <span className={'inline-flex rounded-full px-2 py-0.5 text-xs font-medium '+colors[value]}>{labels[value]}</span>;
}
export function EntryCard({entry,teacherName,children}:{entry:Entry;teacherName?:string|null;children?:ReactNode}) {
  const status=completionLabel(entry);
  const tint=entry.status==='cancelled'?'border-border bg-muted/50 text-muted-foreground':
    entry.kind==='class'?'border-blue-200 bg-blue-50 text-blue-950 dark:border-blue-900 dark:bg-blue-950/50 dark:text-blue-100':
    'border-amber-200 bg-amber-50 text-amber-950 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-100';
  return <article className={'min-w-0 space-y-1.5 rounded-lg border p-2.5 '+tint}>
    <div className="flex flex-wrap items-center justify-between gap-1 text-xs font-semibold"><span>{entry.kind==='class'?'Class':'Exam plan'}</span><span className="font-normal opacity-80">{status}</span></div>
    <div className="text-xs font-medium">{timeLabel(entry.start)} – {timeLabel(entry.end)}</div>
    <div className={'break-words text-sm font-semibold '+(entry.status==='cancelled'?'line-through':'')}>{entry.title}</div>
    {entry.topics.length>0&&<ul className="list-inside list-disc space-y-0.5 break-words text-xs">{entry.topics.map(t=><li key={t.id} title={t.path}>{t.name}</li>)}</ul>}
    {(teacherName||entry.room)&&<div className="break-words text-xs opacity-80">{[teacherName,entry.room].filter(Boolean).join(' · ')}</div>}
    {children}
  </article>
}
export function ActualExamCard({exam}:{exam:ActualExam}){
  return <article className="space-y-1 rounded-lg border border-violet-200 bg-violet-50 p-2.5 text-violet-950 dark:border-violet-900 dark:bg-violet-950/50 dark:text-violet-100">
    <div className="flex flex-wrap justify-between gap-1 text-xs font-medium"><span>Existing exam</span><span>{exam.status}</span></div>
    <div className="text-xs">{timeLabel(exam.start)}{exam.durationMinutes? ' · '+exam.durationMinutes+' min':''}</div>
    <div className="break-words text-sm font-semibold">{exam.title}</div>
  </article>
}
