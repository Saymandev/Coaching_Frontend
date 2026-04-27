'use client';

import { useAnalytics } from '@/hooks/api/use-analytics';
import { 
  Users, 
  CreditCard, 
  BookOpen, 
  Activity, 
  TrendingUp, 
  ShieldCheck,
  Zap,
  ArrowUpRight,
  HelpCircle
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import { cn } from '@/lib/utils';

export default function DashboardPage() {
  const { stats, revenueTrends, isLoading } = useAnalytics();

  const metrics = [
    {
      name: 'Collective Revenue',
      value: stats ? `৳${stats.revenue.toLocaleString()}` : '৳0',
      change: '+12.5%',
      icon: CreditCard,
      color: 'emerald'
    },
    {
      name: 'Total Enrollments',
      value: stats?.enrollments || '0',
      change: '+4.2%',
      icon: Users,
      color: 'blue'
    },
    {
      name: 'Active Assessments',
      value: stats?.examsCount || '0',
      change: '+2',
      icon: BookOpen,
      color: 'purple'
    },
    {
      name: 'Unresolved Doubts',
      value: stats?.pendingDoubts || '0',
      change: '-5',
      icon: HelpCircle,
      color: 'orange'
    }
  ];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* HUD Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b border-white/5 pb-8">
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-emerald-500">
             <ShieldCheck className="h-4 w-4" />
             <span className="text-[10px] font-black uppercase tracking-[0.3em]">Institutional Core</span>
          </div>
          <h1 className="text-3xl md:text-6xl font-black tracking-tighter uppercase italic leading-none">
            Institutional <br className="hidden md:block" /> <span className="text-emerald-500 not-italic">Telemetry</span>
          </h1>
          <div className="flex items-center gap-2 text-[10px] md:text-xs font-bold text-muted-foreground uppercase tracking-widest bg-white/5 py-1 px-3 rounded-full border border-white/5 w-fit">
            System Online <Zap className="h-3 w-3 text-emerald-500 fill-emerald-500 animate-pulse" /> Real-time
          </div>
        </div>

        <div className="px-4 md:px-6 py-3 md:py-4 rounded-3xl bg-white/5 border border-white/10 flex items-center gap-4 w-full md:w-auto">
           <Activity className="h-5 w-5 md:h-6 md:w-6 text-emerald-500" />
           <div className="flex flex-col">
              <span className="text-[8px] md:text-[10px] font-black uppercase text-muted-foreground tracking-widest leading-none mb-1">Heartbeat Signal</span>
              <span className="text-lg md:text-xl font-black text-white italic uppercase">Synchronized</span>
           </div>
        </div>
      </div>

      {/* Metric Matrix */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
         {metrics.map((metric, i) => (
           <div 
             key={i} 
             className="p-5 md:p-8 rounded-[2rem] md:rounded-[2.5rem] bg-white/[0.02] border border-white/5 hover:border-emerald-500/30 transition-all group relative overflow-hidden"
           >
              <div className="absolute top-0 right-0 p-12 bg-white/5 rounded-full -m-12 group-hover:scale-110 transition-transform" />
              
              <div className="flex justify-between items-start mb-4 md:mb-6 relative z-10">
                 <div className="p-2.5 md:p-3 rounded-xl md:rounded-2xl bg-white/5 border border-white/10 group-hover:border-emerald-500/20 transition-colors">
                    <metric.icon className="h-4 w-4 md:h-5 md:w-5 text-emerald-500" />
                 </div>
                 <div className="flex items-center gap-1 text-[8px] md:text-[10px] font-black text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                    <TrendingUp className="h-3 w-3" />
                    {metric.change}
                 </div>
              </div>

              <div className="space-y-0.5 md:space-y-1 relative z-10">
                 <span className="text-[9px] md:text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">{metric.name}</span>
                 <h3 className="text-3xl md:text-4xl font-black italic tracking-tighter leading-none">{metric.value}</h3>
              </div>
           </div>
         ))}
      </div>

      {/* Intelligence Sector */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
         {/* Main Chart */}
         <div className="lg:col-span-2 p-6 md:p-10 rounded-[2rem] md:rounded-[3rem] bg-white/[0.02] border border-white/5 space-y-6 md:space-y-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-32 bg-emerald-500/5 rounded-full -m-16 blur-3xl pointer-events-none" />
            
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 relative z-10">
               <div className="space-y-1 md:space-y-2">
                 <h3 className="text-[10px] md:text-xs font-black uppercase tracking-[0.4em] text-emerald-500">Revenue Velocity</h3>
                 <p className="text-xl md:text-2xl font-black uppercase italic tracking-tighter">Diagnostic Analytics</p>
               </div>
               <div className="flex items-center gap-2 text-[9px] md:text-[10px] font-bold text-muted-foreground uppercase bg-white/5 px-3 py-1.5 rounded-xl border border-white/5">
                  Last 30 Cycles <ArrowUpRight className="h-3 w-3" />
               </div>
            </div>

            <div className="h-[250px] md:h-[350px] w-full relative z-10">
               <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={revenueTrends}>
                    <defs>
                      <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                    <XAxis 
                      dataKey="date" 
                      stroke="rgba(255,255,255,0.2)" 
                      fontSize={10} 
                      tickLine={false} 
                      axisLine={false}
                      tickFormatter={(value) => value.split('-').slice(2).join('')}
                    />
                    <YAxis 
                      stroke="rgba(255,255,255,0.2)" 
                      fontSize={10} 
                      tickLine={false} 
                      axisLine={false} 
                      tickFormatter={(value) => `৳${value}`}
                    />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#000', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '1rem' }}
                      itemStyle={{ color: '#10b981', fontSize: '10px', fontWeight: 'bold' }}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="amount" 
                      stroke="#10b981" 
                      strokeWidth={4} 
                      fillOpacity={1} 
                      fill="url(#colorAmount)" 
                      dot={{ fill: '#10b981', strokeWidth: 2, r: 4 }}
                      activeDot={{ r: 6, strokeWidth: 0 }}
                    />
                  </AreaChart>
               </ResponsiveContainer>
            </div>
         </div>

         {/* Secondary Intelligence */}
         <div className="p-6 md:p-10 rounded-[2rem] md:rounded-[3rem] bg-emerald-500 text-black shadow-2xl shadow-emerald-500/20 flex flex-col justify-between relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-32 bg-white/10 rounded-full -m-16 group-hover:scale-110 transition-transform blur-2xl pointer-events-none" />
            
            <div className="space-y-3 md:space-y-4 relative z-10">
               <div className="h-10 w-10 md:h-12 md:w-12 rounded-xl md:rounded-2xl bg-black/20 flex items-center justify-center">
                  <Zap className="h-5 w-5 md:h-6 md:w-6" />
               </div>
               <h3 className="text-2xl md:text-3xl font-black uppercase italic tracking-tighter leading-tight">Institutional <br className="hidden md:block" /> Optimization</h3>
               <p className="text-[9px] md:text-[10px] font-bold uppercase tracking-widest leading-relaxed opacity-60">
                 System performance is currently at {stats?.passRate || '0.0'}%. Academic qualification rates have stabilized based on the last deployment cycle results.
               </p>
            </div>

            <button className="w-full h-12 md:h-14 bg-black rounded-xl md:rounded-2xl text-[9px] md:text-[10px] font-black uppercase tracking-[0.3em] text-white hover:bg-white hover:text-black transition-all shadow-xl relative z-10 mt-6 md:mt-8">
               Launch Intelligence Sector
            </button>
         </div>
      </div>
    </div>
  );
}
