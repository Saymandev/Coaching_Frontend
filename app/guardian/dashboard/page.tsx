'use client';

import { useEffect, useState } from 'react';
import { useGuardianNexus } from '@/hooks/api/use-guardian-nexus';
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  BarChart3, 
  CalendarCheck, 
  CreditCard, 
  ShieldCheck, 
  TrendingUp, 
  User,
  ChevronRight,
  ArrowUpRight,
  Award,
  Zap,
  Target
} from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { formatDistanceToNow } from 'date-fns';

import { useToast } from '@/hooks/use-toast';

export default function GuardianDashboardPage() {
  const { wards, isWardsLoading, refetchWards } = useGuardianNexus();
  const { toast } = useToast();
  const [selectedWardId, setSelectedWardId] = useState<string | null>(null);
  
  // Auto-select first ward if available
  useEffect(() => {
    if (!selectedWardId && wards.length > 0) {
      setSelectedWardId(wards[0]._id);
    }
  }, [wards, selectedWardId]);

  const { summary, isSummaryLoading } = useGuardianNexus(selectedWardId || undefined);

  if (isWardsLoading) {
    return (
      <div className="space-y-8 animate-pulse">
        <div className="h-40 bg-muted/50 rounded-[3rem]" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="h-32 bg-muted/50 rounded-3xl" />
          <div className="h-32 bg-muted/50 rounded-3xl" />
          <div className="h-32 bg-muted/50 rounded-3xl" />
        </div>
      </div>
    );
  }

  if (wards.length === 0) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center space-y-6">
        <div className="h-20 w-20 rounded-3xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
          <ShieldCheck className="h-10 w-10 text-amber-500" />
        </div>
        <div className="space-y-2">
           <h2 className="text-2xl font-black uppercase italic tracking-tighter">No Linked Wards Detected</h2>
           <p className="text-muted-foreground text-sm max-w-md">Your guardian identity is active, but no student nodes have been professionals synchronized with your profile. Please contact the institutional registrar.</p>
        </div>
        <Button 
          onClick={() => {
            refetchWards();
            toast({
              title: "Nexus Synchronization Initiated",
              description: "System is scanning the institutional roster for your ward nodes. Please wait for real-time anchoring.",
              className: "bg-amber-500 text-black font-black uppercase tracking-widest border-none"
            });
          }}
          className="bg-amber-500 text-black font-black uppercase tracking-widest px-8 rounded-xl hover:bg-amber-600 transition-all active:scale-95"
        >
           Request Synchronization
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Ward Selector & Identity HUD */}
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-6 border-b border-border/50 pb-8">
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-amber-500">
             <Target className="h-4 w-4" />
             <span className="text-[10px] font-black uppercase tracking-[0.3em]">Institutional Ward Oversight</span>
          </div>
          <h1 className="text-3xl md:text-6xl font-black tracking-tighter uppercase italic leading-none">
            Nexus <span className="text-amber-500 not-italic">Oversight</span>
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3 md:gap-4 bg-muted/50 p-2 rounded-2xl md:rounded-3xl border border-border w-full xl:w-auto">
          {wards.map((ward: any) => (
            <button
              key={ward._id}
              onClick={() => setSelectedWardId(ward._id)}
              className={cn(
                "flex items-center gap-2 md:gap-3 px-3 md:px-4 py-2 md:py-3 rounded-xl md:rounded-2xl transition-all border",
                selectedWardId === ward._id 
                  ? "bg-amber-500 border-amber-500 text-black shadow-lg shadow-amber-500/20" 
                  : "bg-transparent border-transparent text-muted-foreground hover:text-foreground"
              )}
            >
              <Avatar className="h-6 w-6 md:h-8 md:w-8 border border-black/10">
                <AvatarImage src={(ward.user as any).avatarUrl} />
                <AvatarFallback className="bg-background/20 text-[8px] md:text-[10px] font-black">{(ward.user as any).fullName?.[0]}</AvatarFallback>
              </Avatar>
              <div className="flex flex-col items-start">
                 <span className="text-[8px] md:text-[10px] font-black uppercase tracking-widest truncate max-w-[80px] md:max-w-none">{(ward.user as any).fullName}</span>
                 <span className={cn("text-[7px] md:text-[8px] font-bold uppercase tracking-widest opacity-60", selectedWardId === ward._id ? "text-black" : "text-amber-500")}>
                    {ward.studentId}
                 </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {isSummaryLoading ? (
         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            {Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-32 rounded-3xl bg-muted/50" />)}
         </div>
      ) : summary && (
        <>
          {/* Performance Diagnostic HUD */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            <DiagnosticCard 
              title="Academic Mastery" 
              value={summary.metrics.performance.status}
              label={summary.metrics.performance.label}
              icon={BarChart3}
              trend={summary.metrics.performance.trend}
              subValue={summary.metrics.performance.velocity}
              color="amber"
            />
            <DiagnosticCard 
              title="Attendance Fidelity" 
              value={`${summary.metrics.attendance.liveTheater.fidelityScore}%`}
              label="Real-time Participation"
              icon={CalendarCheck}
              subValue={`${summary.metrics.attendance.liveTheater.residency} Min`}
              color="emerald"
            />
            <DiagnosticCard 
              title="Fiscal Standing" 
              value={`৳${summary.metrics.totalBalance}`}
              label={summary.metrics.financialStatus}
              icon={CreditCard}
              status={summary.metrics.totalBalance > 0 ? 'warning' : 'success'}
              color="blue"
            />
            <DiagnosticCard 
              title="Merit Vault" 
              value={summary.metrics.certificatesCount}
              label="Achieved Credentials"
              icon={Award}
              color="purple"
            />
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 md:gap-8">
            {/* Academic Matrix Feed */}
            <Card className="xl:col-span-2 bg-card border-border/50 rounded-[2rem] md:rounded-[2.5rem] p-5 md:p-8 overflow-hidden relative group">
               <div className="absolute top-0 right-0 p-20 -m-10 bg-amber-500/5 blur-[80px] rounded-full" />
               
               <div className="relative z-10 flex flex-col h-full">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 md:mb-8">
                     <div className="flex flex-col">
                        <span className="text-[10px] font-black uppercase tracking-widest text-amber-500">Academic Feed</span>
                        <h3 className="text-xl md:text-2xl font-black uppercase italic tracking-tighter">Evaluation Streams</h3>
                     </div>
                     <Button variant="outline" className="w-full sm:w-auto rounded-xl border-border text-[8px] md:text-[9px] font-black uppercase tracking-widest h-10 hover:bg-amber-500 hover:text-black hover:border-amber-500 transition-all">
                        Detailed Records
                     </Button>
                  </div>

                  <div className="space-y-3 md:space-y-4">
                     {summary.results.length === 0 ? (
                        <div className="py-12 md:py-20 text-center opacity-30 border border-dashed border-border rounded-2xl md:rounded-3xl">
                           <BarChart3 className="h-6 w-6 md:h-8 md:w-8 mx-auto mb-2" />
                           <p className="text-[9px] md:text-[10px] font-black uppercase tracking-widest">No signals detected</p>
                        </div>
                     ) : (
                        summary.results.map((result: any) => (
                           <div key={result.id} className="flex items-center justify-between p-4 md:p-6 rounded-2xl md:rounded-3xl bg-muted/50 border border-border/50 hover:border-amber-500/30 transition-all group/item">
                              <div className="flex items-center gap-3 md:gap-5">
                                 <div className={cn(
                                   "h-10 w-10 md:h-12 md:w-12 rounded-xl md:rounded-2xl flex items-center justify-center border transition-all",
                                   result.isPassed ? "bg-brand-500/10 border-brand-500/20 text-brand-500" : "bg-red-500/10 border-red-500/20 text-red-500"
                                 )}>
                                    <TrendingUp className="h-5 w-5 md:h-6 md:w-6" />
                                 </div>
                                 <div className="flex flex-col overflow-hidden">
                                    <span className="text-xs md:text-sm font-black uppercase tracking-tight group-hover/item:text-amber-500 transition-colors truncate max-w-[120px] md:max-w-none">{result.examTitle}</span>
                                    <span className="text-[9px] md:text-[10px] font-bold text-muted-foreground/40 uppercase tracking-widest">{formatDistanceToNow(new Date(result.date))} ago</span>
                                 </div>
                              </div>
                              <div className="flex flex-col items-end shrink-0">
                                 <span className="text-lg md:text-xl font-black italic tracking-tighter">{result.score}<span className="text-[10px] md:text-xs text-muted-foreground opacity-30"> / {result.maxMarks}</span></span>
                                 <Badge className={cn(
                                    "text-[7px] md:text-[8px] font-black uppercase border-none px-1.5 py-0",
                                    result.isPassed ? "bg-brand-500/10 text-brand-500" : "bg-red-500/10 text-red-500"
                                 )}>
                                    {result.isPassed ? 'Achieved' : 'Retry'}
                                 </Badge>
                              </div>
                           </div>
                        ))
                     )}
                  </div>
               </div>
            </Card>

            {/* Quick Handshake Matrix */}
            <div className="space-y-6">
               <Card className="bg-amber-500 text-black rounded-[2rem] md:rounded-[2.5rem] p-6 md:p-8 shadow-2xl shadow-amber-500/10 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-accent blur-[60px] rounded-full -translate-y-1/2 translate-x-1/2" />
                  <div className="relative z-10 space-y-4 md:space-y-6">
                     <div className="space-y-1 md:space-y-2">
                        <span className="text-[9px] md:text-[10px] font-black uppercase tracking-widest opacity-60">Strategic Action</span>
                        <h3 className="text-xl md:text-2xl font-black uppercase italic tracking-tighter leading-tight">Financial <br className="hidden md:block" /> Handshake</h3>
                     </div>
                     <div className="p-4 md:p-5 rounded-2xl md:rounded-3xl bg-background/5 border border-black/10">
                        <div className="flex items-center justify-between mb-1">
                           <span className="text-[8px] md:text-[9px] font-black uppercase tracking-widest opacity-40">Settlement</span>
                           <CreditCard className="h-4 w-4 opacity-40" />
                        </div>
                        <span className="text-2xl md:text-3xl font-black tracking-tighter">৳{summary.metrics.totalBalance}</span>
                     </div>
                     <Button className="w-full h-12 md:h-14 rounded-xl md:rounded-2xl bg-background text-amber-500 font-black uppercase tracking-widest hover:bg-background/90 transition-all gap-2 group-hover:scale-[1.02] text-[9px] md:text-[10px]">
                        Settle Dues <ArrowUpRight className="h-4 w-4" />
                     </Button>
                  </div>
               </Card>

               <Card className="bg-card border-border/50 rounded-[2rem] md:rounded-[2.5rem] p-6 md:p-8 relative group overflow-hidden">
                  <div className="relative z-10 space-y-5 md:space-y-6">
                     <div className="flex items-center gap-3">
                        <div className="h-9 w-9 md:h-10 md:w-10 rounded-xl bg-muted/50 flex items-center justify-center">
                           <ShieldCheck className="h-4 w-4 md:h-5 md:w-5 text-amber-500" />
                        </div>
                        <div className="flex flex-col">
                           <span className="text-[9px] md:text-[10px] font-black uppercase tracking-widest text-amber-500">Security Node</span>
                           <h4 className="text-xs md:text-sm font-black uppercase italic tracking-tighter">Verified Identity</h4>
                        </div>
                     </div>
                     
                     <div className="space-y-2 md:space-y-3">
                        <div className="flex items-center justify-between text-[9px] md:text-[10px] font-bold uppercase tracking-widest border-b border-border/50 pb-2 md:pb-3">
                           <span className="text-muted-foreground/40 text-[8px] md:text-[9px]">Linked Wards</span>
                           <span>{wards.length} Nodes</span>
                        </div>
                        <div className="flex items-center justify-between text-[9px] md:text-[10px] font-bold uppercase tracking-widest border-b border-border/50 pb-2 md:pb-3">
                           <span className="text-muted-foreground/40 text-[8px] md:text-[9px]">Latency</span>
                           <span className="text-brand-500">Operational</span>
                        </div>
                        <div className="flex items-center justify-between text-[9px] md:text-[10px] font-bold uppercase tracking-widest">
                           <span className="text-muted-foreground/40 text-[8px] md:text-[9px]">Last Sync</span>
                           <span>Real-time</span>
                        </div>
                     </div>

                     <Button variant="ghost" className="w-full h-11 md:h-12 rounded-xl bg-muted/50 hover:bg-muted text-[8px] md:text-[9px] font-black uppercase tracking-widest text-muted-foreground hover:text-foreground transition-all">
                        Support Matrix
                     </Button>
                  </div>
               </Card>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function DiagnosticCard({ title, value, label, icon: Icon, trend, subValue, status, color }: any) {
  const colorMap: any = {
    amber: 'from-amber-500/20 text-amber-500 border-amber-500/30',
    emerald: 'from-brand-500/20 text-brand-500 border-brand-500/30',
    blue: 'from-blue-500/20 text-blue-500 border-blue-500/30',
    purple: 'from-purple-500/20 text-purple-500 border-purple-500/30',
  };

  return (
    <Card className={cn(
      "bg-card border-border/50 rounded-3xl p-6 relative overflow-hidden group hover:border-border transition-all duration-500",
    )}>
       <div className={cn("absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-100 transition-all duration-700", colorMap[color].split(' ')[0])} />
       
       <div className="relative z-10 space-y-4">
          <div className="flex items-center justify-between">
             <div className={cn("h-10 w-10 rounded-xl bg-muted/50 flex items-center justify-center border transition-all duration-500 group-hover:scale-110", colorMap[color].split(' ').slice(1).join(' '))}>
                <Icon className="h-5 w-5" />
             </div>
             {trend && (
                <div className={cn("flex items-center gap-1 text-[8px] font-black uppercase tracking-widest", trend === 'up' ? 'text-brand-500' : 'text-red-500')}>
                   {trend === 'up' ? <TrendingUp className="h-3 w-3" /> : <TrendingUp className="h-3 w-3 rotate-180" />}
                   {trend === 'up' ? 'Gaining' : 'Declining'}
                </div>
             )}
             {status && (
                <Badge className={cn(
                   "text-[8px] font-black uppercase border-none",
                   status === 'success' ? 'bg-brand-500/10 text-brand-500' : 'bg-amber-500/10 text-amber-500'
                )}>
                   {status === 'success' ? 'Synchronized' : 'Action Required'}
                </Badge>
             )}
          </div>

          <div className="space-y-1">
             <p className="text-[9px] font-black text-muted-foreground/40 uppercase tracking-widest">{title}</p>
             <h4 className="text-2xl font-black italic tracking-tighter uppercase">{value}</h4>
             <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-muted-foreground/60">{label}</span>
                {subValue && <span className="text-[9px] font-black text-muted-foreground/50 uppercase tracking-widest">{subValue}</span>}
             </div>
          </div>
       </div>
    </Card>
  );
}
