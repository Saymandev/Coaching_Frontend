'use client';

import { useParams } from 'next/navigation';
import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  Zap, 
  ChevronRight,
  ShieldCheck,
  Target,
  ArrowUpRight,
  LineChart,
  PieChart,
  Activity
} from 'lucide-react';
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api-client';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from "@/components/ui/progress";

export default function BatchAnalyticsPage() {
  const { id } = useParams();

  const { data: batch, isLoading } = useQuery({
    queryKey: ['batch', id],
    queryFn: async () => {
      const { data } = await api.get(`/batch/${id}`);
      return data;
    },
    enabled: !!id
  });

  if (isLoading) {
    return (
      <div className="space-y-8 animate-in fade-in duration-700">
         <Skeleton className="h-40 rounded-[2.5rem] bg-white/5" />
         <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Skeleton className="h-32 rounded-[2rem] bg-white/5" />
            <Skeleton className="h-32 rounded-[2rem] bg-white/5" />
            <Skeleton className="h-32 rounded-[2rem] bg-white/5" />
         </div>
         <Skeleton className="h-[400px] rounded-[3rem] bg-white/5" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header HUD */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-emerald-500">
             <BarChart3 className="h-4 w-4" />
             <span className="text-[10px] font-black uppercase tracking-[0.3em]">Institutional Telemetry: Batch Analytics</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-black tracking-tighter uppercase italic leading-none">
            Performance <br/> <span className="text-emerald-500 not-italic">Intelligence Matrix</span>
          </h1>
          <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground uppercase tracking-widest bg-white/5 py-1 px-3 rounded-full border border-white/5 w-fit">
            Cohort: {batch?.name} <ChevronRight className="h-3 w-3" /> Performance Tier: HIGH PERF
          </div>
        </div>

        <div className="flex items-center gap-3">
           <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 text-[10px] font-black uppercase px-4 py-2 h-10 rounded-xl italic">
              Institutional Verified
           </Badge>
        </div>
      </div>

      {/* Analytics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         <Card className="bg-[#0a0a0a] border-white/5 rounded-[2rem] p-8 space-y-4 group hover:border-emerald-500/30 transition-all duration-500">
            <div className="flex items-center justify-between">
               <div className="h-12 w-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
                  <Activity className="h-6 w-6 text-emerald-500" />
               </div>
               <Badge className="bg-emerald-500 text-black text-[8px] font-black uppercase">+12.5%</Badge>
            </div>
            <div className="space-y-1">
               <span className="text-[8px] font-black text-muted-foreground uppercase tracking-widest">Attendance Velocity</span>
               <h3 className="text-3xl font-black italic tracking-tighter">94.2%</h3>
            </div>
         </Card>

         <Card className="bg-[#0a0a0a] border-white/5 rounded-[2rem] p-8 space-y-4 group hover:border-emerald-500/30 transition-all duration-500">
            <div className="flex items-center justify-between">
               <div className="h-12 w-12 rounded-2xl bg-blue-500/10 flex items-center justify-center border border-blue-500/20">
                  <Target className="h-6 w-6 text-blue-500" />
               </div>
               <Badge className="bg-blue-500 text-white text-[8px] font-black uppercase">Tier 1</Badge>
            </div>
            <div className="space-y-1">
               <span className="text-[8px] font-black text-muted-foreground uppercase tracking-widest">Curriculum Progress</span>
               <h3 className="text-3xl font-black italic tracking-tighter">68.4%</h3>
            </div>
         </Card>

         <Card className="bg-[#0a0a0a] border-white/5 rounded-[2rem] p-8 space-y-4 group hover:border-emerald-500/30 transition-all duration-500">
            <div className="flex items-center justify-between">
               <div className="h-12 w-12 rounded-2xl bg-amber-500/10 flex items-center justify-center border border-amber-500/20">
                  <Zap className="h-6 w-6 text-amber-500" />
               </div>
               <Badge className="bg-amber-500 text-black text-[8px] font-black uppercase">Strategic</Badge>
            </div>
            <div className="space-y-1">
               <span className="text-[8px] font-black text-muted-foreground uppercase tracking-widest">Average Assignment Grade</span>
               <h3 className="text-3xl font-black italic tracking-tighter">8.2 <span className="text-sm text-muted-foreground">/ 10</span></h3>
            </div>
         </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
         <Card className="bg-[#0a0a0a] border-white/5 rounded-[3rem] p-10 space-y-8">
            <div className="flex items-center justify-between">
               <div className="space-y-1">
                  <h3 className="text-xl font-black uppercase italic tracking-tighter">Syllabus Synchronization</h3>
                  <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Live curriculum node progress tracking</p>
               </div>
               <LineChart className="h-6 w-6 text-emerald-500/40" />
            </div>

            <div className="space-y-6">
               {[
                  { label: 'Core Fundamentals', value: 100 },
                  { label: 'Advanced Handshakes', value: 85 },
                  { label: 'Institutional Protocols', value: 42 },
                  { label: 'Matrix Initialization', value: 10 },
               ].map((item, i) => (
                  <div key={i} className="space-y-2">
                     <div className="flex justify-between items-end">
                        <span className="text-[9px] font-black uppercase tracking-widest text-white/80">{item.label}</span>
                        <span className="text-[10px] font-black italic text-emerald-500">{item.value}%</span>
                     </div>
                     <Progress value={item.value} className="h-1.5 bg-white/5" />
                  </div>
               ))}
            </div>
         </Card>

         <Card className="bg-[#0a0a0a] border-white/5 rounded-[3rem] p-10 flex flex-col items-center justify-center text-center space-y-6 relative overflow-hidden group">
            <div className="absolute inset-0 bg-emerald-500/[0.02] opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="h-32 w-32 rounded-full border-8 border-emerald-500/10 border-t-emerald-500 flex items-center justify-center mb-4">
               <div className="text-3xl font-black italic">88%</div>
            </div>
            <div className="space-y-2 relative z-10">
               <h3 className="text-2xl font-black uppercase italic tracking-tighter">Cohort Health Score</h3>
               <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest max-w-xs mx-auto">
                  Aggregate success metric based on participation, assignment velocity, and doubt resolution.
               </p>
            </div>
            <Button className="h-12 px-10 rounded-xl bg-white/[0.03] hover:bg-emerald-500 hover:text-black border border-white/10 text-[9px] font-black uppercase tracking-[0.2em] transition-all gap-3 shadow-xl mt-4 relative z-10">
               Generate Technical Report <ArrowUpRight className="h-4 w-4" />
            </Button>
         </Card>
      </div>
    </div>
  );
}
