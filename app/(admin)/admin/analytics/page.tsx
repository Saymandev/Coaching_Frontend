'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useAnalytics } from '@/hooks/api/use-analytics';
import { useBatches } from '@/hooks/api/use-batches';
import { AnalyticsService } from '@/services/analytics-service';
import { 
  Activity, 
  Target, 
  ShieldCheck,
  ChevronRight,
  TrendingUp,
  AlertTriangle,
  UserCheck,
  TrendingDown,
  LayoutGrid,
  Zap,
  BarChart3,
  
  PhoneCall,
  CalendarDays,
  Filter,
  Search,
  Users,
  Clock3,
  CheckCircle2,
  MessageSquareText,
  UserRoundCheck,
  RefreshCw,
  Download
} from 'lucide-react';
import { 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis
} from 'recharts';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { collectRiskRegistry, riskRegistryCsv } from '@/lib/risk-registry-export';
import { useToast } from '@/hooks/use-toast';

import { StudentWeakness } from '@/modules/exam/components/student-weakness';
import { AcademicIntelligence } from '@/modules/exam/components/academic-intelligence';

export default function AnalyticsPage(){
 const [tab,setTab]=useState<'overview'|'academic'|'student'>('overview');
 return <div className="space-y-4"><nav aria-label="Analytics sections" className="flex flex-wrap gap-2"><Button variant={tab==='overview'?'default':'outline'} onClick={()=>setTab('overview')}>Overview</Button><Button variant={tab==='academic'?'default':'outline'} onClick={()=>setTab('academic')}>Academic performance</Button><Button variant={tab==='student'?'default':'outline'} onClick={()=>setTab('student')}>Student performance</Button></nav>{tab==='overview'?<AnalyticsOverview/>:tab==='academic'?<AcademicIntelligence/>:<StudentWeakness/>}</div>;
}
function AnalyticsOverview() {
  const { revenueTrends, stats, isLoading } = useAnalytics();
  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-1000 pb-12 sm:pb-20">
      {/* BATCH Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-5 sm:gap-6 border-b border-border/50 pb-6 sm:pb-8">
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-brand-500">
             <LayoutGrid className="h-4 w-4" />
             <span className="text-[10px] font-black uppercase tracking-[0.3em]">Reports</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
            Analytics
          </h1>
          <div className="max-w-full flex items-center gap-2 text-[8px] sm:text-[10px] font-black text-muted-foreground uppercase tracking-[0.12em] sm:tracking-[0.2em] bg-muted/50 py-1.5 px-3 sm:px-4 rounded-full border border-border w-fit">
            Student activity, exam performance and revenue
          </div>
        </div>

        <div className="grid w-full grid-cols-1 gap-2 sm:flex sm:w-auto sm:gap-4">
           <button className="h-12 sm:h-14 px-4 sm:px-8 rounded-2xl bg-muted/50 border border-border text-[9px] sm:text-[10px] font-black uppercase tracking-[0.15em] sm:tracking-[0.3em] hover:bg-muted transition-all">
              Export Dataset
           </button>
           <button className="h-12 sm:h-14 px-4 sm:px-8 rounded-2xl bg-brand-500 text-black text-[9px] sm:text-[10px] font-black uppercase tracking-[0.15em] sm:tracking-[0.3em] shadow-xl shadow-brand-500/20 active:scale-95 transition-transform">
              Generate Report
           </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-8">
         {/* Financial Growth Pulse */}
         <div className="lg:col-span-2 p-5 sm:p-8 lg:p-10 rounded-[2rem] sm:rounded-[3rem] bg-card border border-border/50 space-y-6 sm:space-y-8 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-32 bg-brand-500/5 blur-[100px] rounded-full" />
            
            <div className="flex flex-col gap-5 sm:flex-row sm:justify-between sm:items-center relative z-10">
               <div className="space-y-1">
                  <h3 className="text-[10px] sm:text-xs font-black uppercase tracking-[0.2em] sm:tracking-[0.4em] text-brand-500">Revenue overview</h3>
                  <p className="text-[8px] sm:text-[10px] font-bold text-muted-foreground/40 uppercase tracking-widest">Last 30 days</p>
               </div>
               <div className="grid grid-cols-2 gap-3 sm:flex sm:items-center sm:gap-6 w-full sm:w-auto">
                  <div className="text-right">
                     <span className="text-[8px] font-black uppercase tracking-widest text-muted-foreground/30">Total Revenue</span>
                     <p className="text-xl font-black italic tracking-tighter">৳{stats?.revenue?.toLocaleString() || '0'}</p>
                  </div>
                  <div className="text-right border-l border-border pl-3 sm:pl-6">
                     <span className="text-[8px] font-black uppercase tracking-widest text-muted-foreground/30">Projected revenue</span>
                     <p className="text-xl font-black italic tracking-tighter text-brand-500/60">৳{stats?.projectedRevenue?.toLocaleString() || '0'}</p>
                  </div>
               </div>
            </div>

            <div className="h-[260px] sm:h-[360px] lg:h-[400px] relative z-10 w-full">
               <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={revenueTrends}>
                    <defs>
                      <linearGradient id="lineGradient" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#10b981" />
                        <stop offset="100%" stopColor="#34d399" />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--muted-foreground)" />
                    <XAxis 
                      dataKey="date" 
                      stroke="var(--muted-foreground)" 
                      fontSize={8} 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: 'rgba(255,255,255,0.3)', fontWeight: 'bold' }}
                    />
                    <YAxis 
                      stroke="var(--muted-foreground)" 
                      fontSize={8} 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: 'rgba(255,255,255,0.3)', fontWeight: 'bold' }}
                    />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'var(--background)', border: '1px solid var(--border)', borderRadius: '1rem', color: 'var(--foreground)' }}
                      itemStyle={{ color: '#10b981', fontSize: '10px', fontWeight: '900', textTransform: 'uppercase' }}
                      labelStyle={{ display: 'none' }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="amount" 
                      stroke="url(#lineGradient)" 
                      strokeWidth={6} 
                      dot={false}
                      activeDot={{ r: 8, strokeWidth: 0, fill: '#10b981' }} 
                    />
                  </LineChart>
               </ResponsiveContainer>
            </div>
         </div>

         {/* Metric Matrix */}
         <div className="space-y-6">
            {/* Exam pass rate */}
            <div className="p-5 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] bg-muted/50 border border-border/50 flex items-center gap-4 sm:gap-6 group hover:border-brand-500/40 transition-all cursor-default relative overflow-hidden">
               <div className="h-14 w-14 rounded-2xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center">
                  <Target className="h-7 w-7 text-brand-500 shrink-0" />
               </div>
               <div className="flex-1">
                  <span className="text-sm font-medium text-muted-foreground">Exam pass rate</span>
                  <div className="flex items-baseline gap-2">
                     <h4 className="text-4xl font-black italic tracking-tighter leading-none mt-1">{stats?.passRate || '0'}%</h4>
                     <TrendingUp className="h-3 w-3 text-brand-500" />
                  </div>
               </div>
               <div className="absolute -right-4 -bottom-4 opacity-10 rotate-12 group-hover:rotate-45 transition-transform duration-1000">
                  <ShieldCheck className="h-24 w-24 text-brand-500" />
               </div>
            </div>

            {/* Attendance rate */}
            <div className="p-5 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] bg-muted/50 border border-border/50 flex items-center gap-4 sm:gap-6 group hover:border-blue-500/40 transition-all cursor-default relative overflow-hidden">
               <div className="h-14 w-14 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
                  <UserCheck className="h-7 w-7 text-blue-400 shrink-0" />
               </div>
               <div className="flex-1">
                  <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/40">Attendance rate</span>
                  <div className="flex items-baseline gap-2">
                     <h4 className="text-4xl font-black italic tracking-tighter leading-none mt-1 text-foreground">{stats?.attendanceRate || '0'}%</h4>
                     <Activity className="h-3 w-3 text-blue-400" />
                  </div>
               </div>
               <div className="absolute -right-4 -bottom-4 opacity-5 rotate-12 group-hover:rotate-45 transition-transform duration-1000">
                  <BarChart3 className="h-24 w-24 text-blue-500" />
               </div>
            </div>

            {/* Risk Assessment */}
            <div id="student-attendance" className="scroll-mt-24 p-4 sm:p-5 rounded-xl bg-card border border-border space-y-4 relative">
               <div className="flex items-center gap-6">
                  <div className="h-14 w-14 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center">
                     <AlertTriangle className="h-7 w-7 text-rose-500 shrink-0" />
                  </div>
                  <div className="flex-1">
                     <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/40">Inactive students</span>
                     <div className="flex items-baseline gap-2">
                        <h4 className="text-4xl font-black italic tracking-tighter leading-none mt-1 text-foreground">{stats?.dropoutRiskCount || '0'}</h4>
                        <span className="text-xs font-medium text-muted-foreground">14 days</span>
                     </div>
                  </div>
               </div>
               
               <p className="text-sm text-muted-foreground">Students with no recorded learning activity in the last 14 days.</p>
               <Button asChild variant="outline" className="w-full min-h-11"><Link href="/admin/inactive-students">View inactive students</Link></Button>
               <div className="border-t pt-3 space-y-2 relative z-10">
                 <h3 className="text-sm font-semibold">Missed exams</h3>
                 <p className="text-sm text-muted-foreground">Find students who missed a completed exam, contact guardians and manage follow-ups. This is separate from the inactivity count.</p>
               <Button asChild variant="outline" className="w-full min-h-11"><Link href="/admin/missed-exams">View missed exams</Link></Button>
               <Button asChild variant="outline" className="w-full min-h-11"><Link href="/admin/student-follow-ups">Student follow-ups</Link></Button>
               </div>

               <div className="absolute -right-4 -top-4 opacity-5 rotate-12 group-hover:rotate-45 transition-transform duration-1000">
                  <TrendingDown className="h-24 w-24 text-rose-500" />
               </div>
            </div>

            {/* Engagement Feed */}
            <div className="p-6 sm:p-10 rounded-[2rem] sm:rounded-[3rem] bg-brand-500 text-black flex flex-col justify-between min-h-[240px] sm:h-[280px] shadow-2xl shadow-brand-500/20 group relative overflow-hidden">
               <div className="absolute top-0 right-0 p-24 bg-accent rounded-full blur-[60px]" />
               
               <div className="relative z-10">
                  <div className="flex items-center gap-2 mb-4">
                     <div className="h-2 w-2 rounded-full bg-background animate-pulse" />
                     <span className="text-[10px] font-black uppercase tracking-[0.3em]">Student activity</span>
                  </div>
                  <h4 className="text-5xl sm:text-6xl font-black italic tracking-tighter leading-none mb-2">{stats?.activeEngagement || '0'}%</h4>
                  <p className="text-[10px] font-black uppercase tracking-widest opacity-60">Active students (last 7 days)</p>
               </div>

               <div className="relative z-10 pt-6 border-t border-black/10 flex justify-between items-end">
                  <div className="space-y-1">
                     <span className="text-[8px] font-black uppercase tracking-widest opacity-40 italic">Activity period</span>
                     <p className="text-[10px] font-black uppercase tracking-widest">Last 7 days</p>
                  </div>
                  <Zap className="h-5 w-5 fill-current" />
               </div>
            </div>
         </div>
      </div>

    </div>
  );
}
