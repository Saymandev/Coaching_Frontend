'use client';

import { 
  Users, 
  BookOpen, 
  HelpCircle, 
  Zap, 
  MessageSquare,
  ChevronRight,
  TrendingUp,
  Clock,
  ArrowUpRight,
  LayoutGrid
} from 'lucide-react';
import { useSession } from '@/hooks/api/use-session';
import { useTeacherStats } from '@/hooks/api/use-teacher';
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from '@/lib/utils';
import Link from 'next/link';

export default function TeacherDashboard() {
  const { user } = useSession();
  const { data: stats, isLoading } = useTeacherStats();

  const metrics = [
    { icon: LayoutGrid, label: 'Assigned Batches', value: stats?.assignedBatches || 0, trend: 'Operational Hubs', color: 'text-blue-500' },
    { icon: Users, label: 'Active Students', value: stats?.activeStudents || 0, trend: 'Global Roster', color: 'text-emerald-500' },
    { icon: HelpCircle, label: 'Pending Doubts', value: stats?.pendingDoubts || 0, trend: 'Priority Signal', color: 'text-amber-500' },
    { icon: MessageSquare, label: 'Active Channels', value: stats?.activeChannels || 0, trend: 'Direct Handshakes', color: 'text-purple-500' },
  ];

  if (isLoading) {
    return (
      <div className="space-y-8 animate-pulse">
        <div className="h-32 bg-white/5 rounded-3xl" />
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => <div key={i} className="h-32 bg-white/5 rounded-3xl" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 h-96 bg-white/5 rounded-3xl" />
          <div className="h-96 bg-white/5 rounded-3xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Mentor HUD Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b border-white/5 pb-8">
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-emerald-500">
             <Zap className="h-4 w-4 fill-emerald-500" />
             <span className="text-[10px] font-black uppercase tracking-[0.3em]">Institutional Mentor</span>
          </div>
          <h1 className="text-3xl md:text-6xl font-black tracking-tighter uppercase italic leading-none">
            Welcome Back, <br className="hidden md:block" /> <span className="text-emerald-500 not-italic">{user?.fullName?.split(' ')[0]}</span>
          </h1>
          <div className="flex items-center gap-2 text-[10px] md:text-xs font-bold text-muted-foreground uppercase tracking-widest bg-white/5 py-1 px-3 rounded-full border border-white/5 w-fit">
            Tactical Overview <ChevronRight className="h-3 w-3" /> Optimal
          </div>
        </div>

        <div className="flex items-center gap-3 bg-white/[0.03] border border-white/5 p-4 rounded-2xl w-full md:w-auto">
           <div className="h-9 w-9 md:h-10 md:w-10 bg-amber-500/10 rounded-xl flex items-center justify-center border border-amber-500/20">
              <Clock className="h-4 w-4 md:h-5 md:w-5 text-amber-500" />
           </div>
           <div className="flex flex-col">
              <span className="text-[8px] md:text-[9px] font-black text-muted-foreground uppercase tracking-widest leading-none mb-1">Last Sync</span>
              <span className="text-xs font-black uppercase italic tracking-tighter">
                {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
           </div>
        </div>
      </div>

      {/* Stats Matrix */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((stat, i) => (
          <Card key={i} className="p-5 md:p-6 bg-white/[0.02] border-white/5 rounded-[2rem] hover:bg-white/[0.04] transition-all group cursor-pointer relative overflow-hidden">
             <div className="absolute top-0 right-0 p-8 -m-4 bg-white/5 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-all duration-700" />
             <div className="relative z-10 space-y-4">
                <div className={cn("h-10 w-10 md:h-12 md:w-12 rounded-xl md:rounded-2xl bg-white/5 flex items-center justify-center transition-transform duration-500 group-hover:scale-110", stat.color)}>
                   <stat.icon className="h-5 w-5 md:h-6 md:w-6" />
                </div>
                <div className="space-y-0.5 md:space-y-1">
                   <p className="text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/60">{stat.label}</p>
                   <div className="flex items-end gap-3">
                      <h3 className="text-2xl md:text-3xl font-black italic tracking-tighter leading-none">{stat.value}</h3>
                      <span className="text-[8px] md:text-[9px] font-bold text-emerald-500 mb-1 truncate">{stat.trend}</span>
                   </div>
                </div>
             </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
         {/* Live Intelligence Feed */}
         <div className="lg:col-span-2 space-y-4 md:space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 px-2">
               <h3 className="text-xs md:text-sm font-black uppercase italic tracking-widest">Assigned Curriculum <span className="text-emerald-500 ml-2">Channels</span></h3>
               <Link href="/teacher/batches" className="w-full sm:w-auto">
                 <Button variant="ghost" className="w-full sm:w-auto text-[8px] md:text-[9px] font-black uppercase tracking-widest hover:text-emerald-500 justify-between sm:justify-start">
                   All Protocols <ArrowUpRight className="ml-2 h-3 w-3" />
                 </Button>
               </Link>
            </div>
            
            <div className="space-y-3">
               {stats?.curriculumChannels?.length === 0 ? (
                 <div className="p-10 rounded-3xl bg-white/[0.01] border border-dashed border-white/10 text-center">
                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/40">No Assigned Sectors Detected</p>
                 </div>
               ) : (
                 stats?.curriculumChannels?.map((channel: any) => (
                   <Link key={channel.id} href={`/teacher/batches/${channel.id}`}>
                    <div className="p-4 md:p-5 rounded-[2rem] md:rounded-3xl bg-white/[0.02] border border-white/5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 group hover:bg-white/5 transition-all">
                       <div className="flex items-center gap-4 w-full">
                          <div className="h-12 w-12 md:h-14 md:w-14 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-blue-500/20 flex items-center justify-center border border-white/10 group-hover:border-emerald-500/40 transition-all shrink-0">
                             <BookOpen className="h-5 w-5 md:h-6 md:w-6 text-emerald-500" />
                          </div>
                          <div className="flex flex-col overflow-hidden">
                             <span className="text-[11px] md:text-xs font-black uppercase tracking-tight mb-1 truncate">{channel.name}: {channel.courseTitle}</span>
                             <div className="flex flex-wrap items-center gap-2 md:gap-3">
                                <Badge className="bg-white/5 text-muted-foreground text-[7px] md:text-[8px] font-black uppercase px-2 py-0 h-4 border-none shrink-0">{channel.studentCount} Students</Badge>
                                <div className="flex items-center gap-1.5 text-[8px] md:text-[9px] font-bold text-emerald-500 uppercase tracking-widest truncate">
                                   <TrendingUp className="h-3 w-3 shrink-0" /> {channel.status}
                                </div>
                             </div>
                          </div>
                       </div>
                       <Button className="h-10 w-full sm:h-12 sm:w-12 rounded-xl sm:rounded-2xl bg-white/5 hover:bg-emerald-500 hover:text-black transition-all border border-white/5 shrink-0">
                          <ArrowUpRight className="h-4 w-4 md:h-5 md:w-5" />
                       </Button>
                    </div>
                   </Link>
                  ))
               )}
            </div>
         </div>

         {/* Priority Doubts Section */}
         <div className="space-y-4 md:space-y-6">
            <div className="flex items-center justify-between px-2">
               <h3 className="text-xs md:text-sm font-black uppercase italic tracking-widest text-amber-500">Priority <span className="text-white ml-2">Signals</span></h3>
            </div>
            
            <Card className="bg-black border-white/10 rounded-[2rem] md:rounded-[2.5rem] overflow-hidden p-5 md:p-6 space-y-5 md:space-y-6">
               <div className="space-y-4">
                  {stats?.recentDoubts?.length === 0 ? (
                    <div className="py-8 text-center">
                       <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/30 italic">No signals detected in your sectors.</p>
                    </div>
                  ) : (
                    stats?.recentDoubts?.map((doubt: any) => (
                      <div key={doubt.id} className="flex gap-4 pb-4 border-b border-white/5 last:border-0 last:pb-0 group/doubt">
                         <div className={cn(
                           "h-9 w-9 md:h-10 md:w-10 rounded-xl flex items-center justify-center shrink-0 transition-colors",
                           doubt.status === 'pending' ? "bg-amber-500/10" : "bg-emerald-500/10"
                         )}>
                            <HelpCircle className={cn("h-4 w-4 md:h-5 md:w-5", doubt.status === 'pending' ? "text-amber-500" : "text-emerald-500")} />
                         </div>
                         <div className="flex flex-col gap-0.5 md:gap-1 overflow-hidden">
                            <span className="text-[10px] font-black uppercase tracking-tight truncate">{doubt.studentName}</span>
                            <p className="text-[9px] md:text-[10px] text-muted-foreground leading-relaxed line-clamp-1 italic">{doubt.title}</p>
                            <span className="text-[7px] md:text-[8px] font-black uppercase text-amber-500/60 mt-1">
                               {new Date(doubt.createdAt).toLocaleDateString()}
                            </span>
                         </div>
                      </div>
                    ))
                  )}
               </div>
               
               <Link href="/teacher/doubts">
                 <Button className="w-full h-11 md:h-12 rounded-xl md:rounded-2xl bg-amber-500 hover:bg-amber-600 text-black text-[9px] font-black uppercase tracking-widest shadow-xl shadow-amber-500/20">
                    Resolution Matrix
                 </Button>
               </Link>
            </Card>
         </div>
      </div>
    </div>
  );
}
