'use client';

import Link from 'next/link';
import { useAnalytics } from '@/hooks/api/use-analytics';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowRight, BarChart3, Users, CalendarX, PhoneCall, Trophy, Wallet } from 'lucide-react';
import { CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, XAxis, YAxis } from 'recharts';

const money = (amount?: number) => typeof amount === 'number' ? '৳'+amount.toLocaleString('en-BD') : '—';
const percent = (value?: string) => value == null ? '—' : value+'%';
const destinations = [
  { title:'Academic performance', description:'Review answer accuracy, difficult questions and batch performance.', href:'/admin/academic-performance', icon:BarChart3 },
  { title:'Student performance', description:'Find topics an individual student needs to revise.', href:'/admin/student-performance', icon:Trophy },
  { title:'Inactive students', description:'Find enrolled students with no recorded learning activity in the last 14 days.', href:'/admin/inactive-students', icon:Users },
  { title:'Missed exams', description:'Review students who missed completed exams.', href:'/admin/missed-exams', icon:CalendarX },
  { title:'Student follow-ups', description:'Review contact records and follow-up needs by exam date.', href:'/admin/student-follow-ups', icon:PhoneCall },
  { title:'Financial reports', description:'Review revenue, expenses and transactions.', href:'/admin/reports', icon:Wallet },
];

export default function AnalyticsPage(){
  const {revenueTrends, stats, isLoading}=useAnalytics();
  return <div className="space-y-5">
    <header><h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Analytics</h1><p className="mt-1 text-sm text-muted-foreground">Monitor exam performance, student activity and revenue.</p></header>
    {!isLoading&&!stats&&<p role="alert" className="rounded-lg border p-3 text-sm text-muted-foreground">Could not load statistics. Refresh the page to try again.</p>}
    <section aria-label="Overview" className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      {[
        {label:'Exam pass rate',value:percent(stats?.passRate),note:'Across recorded results'},
        {label:'Attendance rate',value:percent(stats?.attendanceRate),note:'Across attendance records'},
        {label:'Inactive students',value:stats?.dropoutRiskCount?.toLocaleString()??'—',note:'Overview count · 14 days'},
        {label:'Student activity',value:percent(stats?.activeEngagement),note:'Last 7 days'},
      ].map(metric=><div key={metric.label} className="min-w-0 rounded-xl border bg-card p-4"><p className="text-sm text-muted-foreground">{metric.label}</p>{isLoading&&!stats?<Skeleton className="mt-3 h-8 w-20"/>:<p className="mt-2 text-2xl font-semibold tabular-nums">{metric.value}</p>}<p className="mt-2 text-xs text-muted-foreground">{metric.note}</p></div>)}
    </section>
    <section aria-labelledby="reports-heading" className="space-y-3">
      <h2 id="reports-heading" className="text-lg font-semibold">Reports and follow-ups</h2>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{destinations.map(({title,description,href,icon:Icon})=><Link key={href} href={href} className="flex min-w-0 items-start gap-3 rounded-xl border bg-card p-4 hover:border-brand-500"><Icon className="mt-0.5 h-5 w-5 shrink-0 text-brand-700 dark:text-brand-400"/><div className="min-w-0 flex-1"><p className="font-medium">{title}</p><p className="mt-1 text-sm text-muted-foreground">{description}</p></div><ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground"/></Link>)}</div>
    </section>
    <section aria-labelledby="revenue-heading" className="min-w-0 rounded-xl border bg-card p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 id="revenue-heading" className="text-lg font-semibold">Revenue overview</h2><p className="text-sm text-muted-foreground">Last 30 days</p></div><Button variant="outline" asChild><Link href="/admin/reports">View financial reports</Link></Button></div>
      <div className="mt-4 grid grid-cols-2 gap-3"><div className="rounded-lg bg-muted p-3"><p className="text-sm text-muted-foreground">Total revenue</p><p className="mt-1 text-lg font-semibold break-words">{money(stats?.revenue)}</p></div><div className="rounded-lg bg-muted p-3"><p className="text-sm text-muted-foreground">Projected revenue</p><p className="mt-1 text-lg font-semibold break-words">{money(stats?.projectedRevenue)}</p></div></div>
      {isLoading&&!revenueTrends.length?<Skeleton className="mt-4 h-64 rounded-lg"/>:revenueTrends.length?<div className="mt-4 h-[280px] w-full"><ResponsiveContainer width="100%" height="100%"><LineChart data={revenueTrends.map(row=>({...row,chartDate:(row as typeof row&{date?:string}).date??row._id}))} margin={{left:4,right:12}}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)"/><XAxis dataKey="chartDate" fontSize={12} axisLine={false} tickLine={false} tickFormatter={v=>String(v??'').slice(5)} minTickGap={24}/><YAxis width={72} fontSize={12} axisLine={false} tickLine={false} tickFormatter={v=>money(Number(v))}/><Tooltip formatter={v=>[money(Number(v)),'Revenue']} contentStyle={{backgroundColor:'var(--background)',border:'1px solid var(--border)',borderRadius:8}}/><Line type="monotone" dataKey="amount" stroke="#10b981" strokeWidth={2} dot={false}/></LineChart></ResponsiveContainer></div>:<p className="flex min-h-48 items-center justify-center text-sm text-muted-foreground">No revenue data available.</p>}
    </section>
  </div>;
}
