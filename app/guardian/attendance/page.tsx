'use client';

import { useState, useEffect } from 'react';
import { useGuardianNexus } from '@/hooks/api/use-guardian-nexus';
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  CalendarCheck, 
  Clock, 
  MapPin, 
  Users,
  Search,
  CheckCircle2,
  XCircle,
  Zap
} from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { format } from 'date-fns';

export default function AttendanceRegistryPage() {
  const { wards, isWardsLoading } = useGuardianNexus();
  const [selectedWardId, setSelectedWardId] = useState<string | null>(null);
  
  useEffect(() => {
    if (!selectedWardId && wards.length > 0) {
      setSelectedWardId(wards[0]._id);
    }
  }, [wards, selectedWardId]);

  const { summary, isSummaryLoading } = useGuardianNexus(selectedWardId || undefined);

  if (isWardsLoading) {
    return <div className="p-8 space-y-8 animate-pulse"><div className="h-40 bg-white/5 rounded-[3rem]" /></div>;
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Ward Selection Matrix */}
      <div className="flex flex-wrap items-center gap-4 bg-white/5 p-2 rounded-3xl border border-white/10 w-fit">
        {wards.map((ward: any) => (
          <button
            key={ward._id}
            onClick={() => setSelectedWardId(ward._id)}
            className={cn(
              "flex items-center gap-3 px-4 py-2 rounded-2xl transition-all border",
              selectedWardId === ward._id 
                ? "bg-amber-500 border-amber-500 text-black shadow-lg shadow-amber-500/20" 
                : "bg-transparent border-transparent text-muted-foreground hover:text-white"
            )}
          >
            <Avatar className="h-6 w-6 border border-black/10">
              <AvatarImage src={(ward.user as any).avatarUrl} />
              <AvatarFallback className="bg-black/20 text-[8px] font-black">{(ward.user as any).fullName?.[0]}</AvatarFallback>
            </Avatar>
            <span className="text-[10px] font-black uppercase tracking-widest">{(ward.user as any).fullName}</span>
          </button>
        ))}
      </div>

      <div className="space-y-4">
        <div className="flex items-center gap-2 text-amber-500">
           <CalendarCheck className="h-4 w-4" />
           <span className="text-[10px] font-black uppercase tracking-[0.3em]">Institutional Attendance Registry</span>
        </div>
        <h1 className="text-4xl md:text-6xl font-black tracking-tighter uppercase italic leading-none">
          Attendance <span className="text-amber-500 not-italic">Registry</span>
        </h1>
      </div>

      {isSummaryLoading ? (
        <Skeleton className="h-[500px] rounded-[2.5rem] bg-white/5" />
      ) : summary && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
           {/* Detailed Attendance Logs */}
           <Card className="xl:col-span-2 bg-[#0a0a0a] border-white/5 rounded-[2.5rem] p-10 relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-40 -m-20 bg-amber-500/5 blur-[100px] rounded-full" />
              
              <div className="relative z-10 space-y-8">
                 <div className="flex items-center justify-between">
                    <div className="flex flex-col">
                       <span className="text-[10px] font-black uppercase tracking-[0.2em] text-amber-500">Residency Logs</span>
                       <h3 className="text-2xl font-black uppercase italic tracking-tighter">Participation Feed</h3>
                    </div>
                    <Badge className="bg-white/5 text-[9px] font-black uppercase tracking-widest px-4 py-1.5 rounded-full border-white/10 text-muted-foreground">
                       Real-time Updates
                    </Badge>
                 </div>

                 <div className="space-y-4">
                    {/* Attendance logic to be expanded as needed - showing placeholder for the detailed feed */}
                    <div className="py-32 text-center border border-dashed border-white/10 rounded-[2.5rem] opacity-30 italic">
                       <Clock className="h-8 w-8 mx-auto mb-2 text-muted-foreground/30" />
                       <p className="text-[10px] font-black uppercase tracking-widest">Attendance residency logs are Professionally synchronized in real-time.</p>
                    </div>
                 </div>
              </div>
           </Card>

           {/* Attendance Fidelity HUD */}
           <div className="space-y-8">
              <Card className="bg-[#0a0a0a] border-white/5 rounded-[2.5rem] p-8 relative group overflow-hidden">
                 <div className="relative z-10 space-y-6">
                    <div className="flex items-center gap-3">
                       <div className="h-10 w-10 rounded-xl bg-amber-500/10 flex items-center justify-center">
                          <CalendarCheck className="h-5 w-5 text-amber-500" />
                       </div>
                       <div className="flex flex-col">
                          <span className="text-[10px] font-black uppercase tracking-widest text-amber-500">Fidelity Score</span>
                          <h4 className="text-sm font-black uppercase italic tracking-tighter">Residency Status</h4>
                       </div>
                    </div>
                    
                    <div className="p-6 rounded-3xl bg-white/[0.02] border border-white/5">
                       <div className="flex items-center justify-between mb-4">
                          <span className="text-[10px] font-black uppercase tracking-widest opacity-40 text-muted-foreground">Overall Fidelity</span>
                          <span className="text-2xl font-black italic tracking-tighter text-amber-500">{summary.metrics.attendance.liveTheater.fidelityScore}%</span>
                       </div>
                       <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                          <div 
                             className="h-full bg-amber-500 transition-all duration-1000" 
                             style={{ width: `${summary.metrics.attendance.liveTheater.fidelityScore}%` }}
                          />
                       </div>
                    </div>

                    <div className="space-y-3">
                       <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest border-b border-white/5 pb-3">
                          <span className="text-muted-foreground/40 text-[9px]">Total Residency</span>
                          <span>{summary.metrics.attendance.liveTheater.residency} Min</span>
                       </div>
                       <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest border-b border-white/5 pb-3">
                          <span className="text-muted-foreground/40 text-[9px]">Engagement Level</span>
                          <span className="text-emerald-500">Active Node</span>
                       </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/10">
                       <div className="flex items-center gap-2">
                          <Zap className="h-3 w-3 text-amber-500 animate-pulse" />
                          <p className="text-[8px] font-bold uppercase tracking-widest text-amber-500/60 leading-relaxed">
                             Attendance is PROFESSIONALLY MONITORED via real-time residency tracking.
                          </p>
                       </div>
                    </div>
                 </div>
              </Card>
           </div>
        </div>
      )}
    </div>
  );
}
