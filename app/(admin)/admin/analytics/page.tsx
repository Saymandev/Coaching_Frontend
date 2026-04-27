'use client';

import { useState } from 'react';
import { useAnalytics } from '@/hooks/api/use-analytics';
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
  ExternalLink,
  Mail,
  Phone,
  Search,
  Users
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
import { format } from 'date-fns';

export default function AnalyticsPage() {
  const { revenueTrends, stats, isLoading } = useAnalytics();
  const [isRiskModalOpen, setIsRiskModalOpen] = useState(false);
  const [atRiskStudents, setAtRiskStudents] = useState<any[]>([]);
  const [isFetchingRisk, setIsFetchingRisk] = useState(false);

  const fetchRiskStudents = async () => {
    setIsFetchingRisk(true);
    try {
      const data = await AnalyticsService.getAtRiskStudents();
      setAtRiskStudents(data);
      setIsRiskModalOpen(true);
    } catch (error) {
      console.error('Failed to fetch at-risk students:', error);
    } finally {
      setIsFetchingRisk(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-1000 pb-20">
      {/* Sector Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b border-white/5 pb-8">
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-emerald-500">
             <LayoutGrid className="h-4 w-4" />
             <span className="text-[10px] font-black uppercase tracking-[0.3em]">Institutional Analytics Engine</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-black tracking-tighter uppercase italic leading-none">
            Intelligence <br/> <span className="text-emerald-500 not-italic">Diagnostic</span>
          </h1>
          <div className="flex items-center gap-2 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] bg-white/5 py-1.5 px-4 rounded-full border border-white/10 w-fit">
            System Telemetry <ChevronRight className="h-3 w-3" /> Real-time Audit
          </div>
        </div>

        <div className="flex gap-4">
           <button className="h-14 px-8 rounded-2xl bg-white/5 border border-white/10 text-[10px] font-black uppercase tracking-[0.3em] hover:bg-white/10 transition-all">
              Export Dataset
           </button>
           <button className="h-14 px-8 rounded-2xl bg-emerald-500 text-black text-[10px] font-black uppercase tracking-[0.3em] shadow-xl shadow-emerald-500/20 active:scale-95 transition-transform">
              Generate Report
           </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
         {/* Financial Growth Pulse */}
         <div className="lg:col-span-2 p-10 rounded-[3rem] bg-[#0a0a0a] border border-white/5 space-y-8 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-32 bg-emerald-500/5 blur-[100px] rounded-full" />
            
            <div className="flex justify-between items-center relative z-10">
               <div className="space-y-1">
                  <h3 className="text-xs font-black uppercase tracking-[0.4em] text-emerald-500">Revenue Growth Pulse</h3>
                  <p className="text-[10px] font-bold text-muted-foreground/40 uppercase tracking-widest">30-day transactional telemetry</p>
               </div>
               <div className="flex items-center gap-6">
                  <div className="text-right">
                     <span className="text-[8px] font-black uppercase tracking-widest text-muted-foreground/30">Total Revenue</span>
                     <p className="text-xl font-black italic tracking-tighter">৳{stats?.revenue?.toLocaleString() || '0'}</p>
                  </div>
                  <div className="text-right border-l border-white/10 pl-6">
                     <span className="text-[8px] font-black uppercase tracking-widest text-muted-foreground/30">Target Projection</span>
                     <p className="text-xl font-black italic tracking-tighter text-emerald-500/60">৳{stats?.projectedRevenue?.toLocaleString() || '0'}</p>
                  </div>
               </div>
            </div>

            <div className="h-[400px] relative z-10 w-full">
               <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={revenueTrends}>
                    <defs>
                      <linearGradient id="lineGradient" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#10b981" />
                        <stop offset="100%" stopColor="#34d399" />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.03)" />
                    <XAxis 
                      dataKey="date" 
                      stroke="rgba(255,255,255,0.2)" 
                      fontSize={8} 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: 'rgba(255,255,255,0.3)', fontWeight: 'bold' }}
                    />
                    <YAxis 
                      stroke="rgba(255,255,255,0.2)" 
                      fontSize={8} 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: 'rgba(255,255,255,0.3)', fontWeight: 'bold' }}
                    />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#000', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '1.5rem', padding: '1rem' }}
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
            {/* Success Index */}
            <div className="p-8 rounded-[2.5rem] bg-white/[0.02] border border-white/5 flex items-center gap-6 group hover:border-emerald-500/40 transition-all cursor-default relative overflow-hidden">
               <div className="h-14 w-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                  <Target className="h-7 w-7 text-emerald-500 shrink-0" />
               </div>
               <div className="flex-1">
                  <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/40">Success Index</span>
                  <div className="flex items-baseline gap-2">
                     <h4 className="text-4xl font-black italic tracking-tighter leading-none mt-1">{stats?.passRate || '0'}%</h4>
                     <TrendingUp className="h-3 w-3 text-emerald-500" />
                  </div>
               </div>
               <div className="absolute -right-4 -bottom-4 opacity-10 rotate-12 group-hover:rotate-45 transition-transform duration-1000">
                  <ShieldCheck className="h-24 w-24 text-emerald-500" />
               </div>
            </div>

            {/* Attendance Matrix */}
            <div className="p-8 rounded-[2.5rem] bg-white/[0.02] border border-white/5 flex items-center gap-6 group hover:border-blue-500/40 transition-all cursor-default relative overflow-hidden">
               <div className="h-14 w-14 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
                  <UserCheck className="h-7 w-7 text-blue-400 shrink-0" />
               </div>
               <div className="flex-1">
                  <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/40">Attendance Matrix</span>
                  <div className="flex items-baseline gap-2">
                     <h4 className="text-4xl font-black italic tracking-tighter leading-none mt-1 text-white">{stats?.attendanceRate || '0'}%</h4>
                     <Activity className="h-3 w-3 text-blue-400" />
                  </div>
               </div>
               <div className="absolute -right-4 -bottom-4 opacity-5 rotate-12 group-hover:rotate-45 transition-transform duration-1000">
                  <BarChart3 className="h-24 w-24 text-blue-500" />
               </div>
            </div>

            {/* Risk Assessment */}
            <div className="p-8 rounded-[2.5rem] bg-white/[0.02] border border-white/5 space-y-4 group hover:border-rose-500/40 transition-all relative overflow-hidden">
               <div className="flex items-center gap-6">
                  <div className="h-14 w-14 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center">
                     <AlertTriangle className="h-7 w-7 text-rose-500 shrink-0" />
                  </div>
                  <div className="flex-1">
                     <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/40">Risk Assessment</span>
                     <div className="flex items-baseline gap-2">
                        <h4 className="text-4xl font-black italic tracking-tighter leading-none mt-1 text-white">{stats?.dropoutRiskCount || '0'}</h4>
                        <span className="text-[10px] font-black uppercase text-rose-500/60 tracking-widest">In-Active</span>
                     </div>
                  </div>
               </div>
               
               <Button 
                  variant="outline" 
                  size="sm" 
                  className="w-full bg-white/5 border-white/10 text-[10px] font-black uppercase tracking-widest hover:bg-rose-500 hover:text-white transition-all h-10 rounded-xl relative z-10"
                  onClick={fetchRiskStudents}
                  disabled={isFetchingRisk || !stats?.dropoutRiskCount}
               >
                  {isFetchingRisk ? 'Analyzing Grid...' : 'Scan Risk Vector'}
               </Button>

               <div className="absolute -right-4 -top-4 opacity-5 rotate-12 group-hover:rotate-45 transition-transform duration-1000">
                  <TrendingDown className="h-24 w-24 text-rose-500" />
               </div>
            </div>

            {/* Engagement Feed */}
            <div className="p-10 rounded-[3rem] bg-emerald-500 text-black flex flex-col justify-between h-[280px] shadow-2xl shadow-emerald-500/20 group relative overflow-hidden">
               <div className="absolute top-0 right-0 p-24 bg-white/20 rounded-full blur-[60px]" />
               
               <div className="relative z-10">
                  <div className="flex items-center gap-2 mb-4">
                     <div className="h-2 w-2 rounded-full bg-black animate-pulse" />
                     <span className="text-[10px] font-black uppercase tracking-[0.3em]">Live Pulse</span>
                  </div>
                  <h4 className="text-6xl font-black italic tracking-tighter leading-none mb-2">{stats?.activeEngagement || '0'}%</h4>
                  <p className="text-[10px] font-black uppercase tracking-widest opacity-60">System-wide Active Engagement</p>
               </div>

               <div className="relative z-10 pt-6 border-t border-black/10 flex justify-between items-end">
                  <div className="space-y-1">
                     <span className="text-[8px] font-black uppercase tracking-widest opacity-40 italic">Last Sync</span>
                     <p className="text-[10px] font-black uppercase tracking-widest">Institutional Block verified</p>
                  </div>
                  <Zap className="h-5 w-5 fill-current" />
               </div>
            </div>
         </div>
      </div>

      {/* Risk Discovery Dialog */}
      <Dialog open={isRiskModalOpen} onOpenChange={setIsRiskModalOpen}>
        <DialogContent className="max-w-4xl bg-[#0a0a0a] border-white/10 text-white rounded-[2rem] p-0 overflow-hidden shadow-2xl">
          <div className="p-8 border-b border-white/5 bg-white/[0.02]">
            <DialogHeader>
               <div className="flex items-center gap-3 text-rose-500 mb-2">
                  <AlertTriangle className="h-5 w-5" />
                  <span className="text-[10px] font-black uppercase tracking-[0.3em]">Diagnostic Alert: Dropout Vector</span>
               </div>
               <DialogTitle className="text-3xl font-black italic tracking-tighter uppercase">At-Risk Student Registry</DialogTitle>
               <DialogDescription className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
                  The following students have demonstrated 0% active engagement across all tactical units for more than 14 cycles.
               </DialogDescription>
            </DialogHeader>
          </div>

          <div className="p-8 max-h-[60vh] overflow-y-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-white/5 hover:bg-transparent">
                  <TableHead className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/40">Student Identity</TableHead>
                  <TableHead className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/40">Contact Channel</TableHead>
                  <TableHead className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/40">Last Presence</TableHead>
                  <TableHead className="text-right text-[10px] font-black uppercase tracking-widest text-muted-foreground/40">Intervention</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {atRiskStudents.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="h-32 text-center">
                       <div className="flex flex-col items-center gap-2 opacity-20">
                          <Users className="h-8 w-8" />
                          <p className="text-[10px] font-black uppercase tracking-widest">All student vectors are active</p>
                       </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  atRiskStudents.map((student) => (
                    <TableRow key={student._id} className="border-white/5 hover:bg-white/[0.02] group transition-colors">
                      <TableCell>
                        <div className="flex items-center gap-3">
                           <div className="h-10 w-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-xs font-black">
                              {student.fullName.charAt(0)}
                           </div>
                           <div className="space-y-0.5">
                              <p className="font-black italic tracking-tight">{student.fullName}</p>
                              <p className="text-[8px] font-black text-muted-foreground uppercase tracking-widest">ID: {student._id.toString().slice(-6)}</p>
                           </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                           <div className="flex items-center gap-2 text-[10px] font-black text-muted-foreground group-hover:text-white transition-colors uppercase tracking-tight">
                              <Mail className="h-3 w-3 text-rose-500/40" />
                              {student.email}
                           </div>
                           <div className="flex items-center gap-2 text-[10px] font-black text-muted-foreground group-hover:text-white transition-colors uppercase tracking-tight">
                              <Phone className="h-3 w-3 text-rose-500/40" />
                              {student.phoneNumber}
                           </div>
                        </div>
                      </TableCell>
                      <TableCell>
                         <Badge variant="outline" className="bg-rose-500/5 text-rose-500 border-rose-500/20 text-[8px] font-black uppercase">
                            {student.lastActive ? format(new Date(student.lastActive), 'MMM dd, yyyy') : 'Never Active'}
                         </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                         <div className="flex justify-end gap-2 text-rose-500">
                            <Button size="icon" variant="ghost" className="h-8 w-8 hover:bg-rose-500 hover:text-white rounded-lg">
                               <Mail className="h-4 w-4" />
                            </Button>
                            <Button size="icon" variant="ghost" className="h-8 w-8 hover:bg-rose-500 hover:text-white rounded-lg">
                               <ExternalLink className="h-4 w-4" />
                            </Button>
                         </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          <div className="p-8 border-t border-white/5 bg-white/[0.01] flex justify-between items-center">
             <div className="flex items-center gap-2 text-rose-500">
                <AlertTriangle className="h-4 w-4" />
                <span className="text-[10px] font-black uppercase tracking-widest">Proactive Intervention Recommended</span>
             </div>
             <Button 
                onClick={() => setIsRiskModalOpen(false)}
                className="bg-white text-black text-[10px] font-black uppercase tracking-widest h-10 px-8 rounded-xl hover:bg-white/90"
             >
                Close Registry
             </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
