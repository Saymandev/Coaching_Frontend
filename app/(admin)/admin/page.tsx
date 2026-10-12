'use client';

import { useRouter } from 'next/navigation';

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
  const router = useRouter();
  const { stats, revenueTrends, isLoading } = useAnalytics();

  const metrics = [
    {
      name: 'Total Revenue',
      value: stats ? `৳${stats.revenue.toLocaleString()}` : '৳0',
      icon: CreditCard,
      color: 'emerald'
    },
    {
      name: 'Total Enrollments',
      value: stats?.enrollments || '0',
      icon: Users,
      color: 'blue'
    },
    {
      name: 'Active Exams',
      value: stats?.examsCount || '0',
      icon: BookOpen,
      color: 'purple'
    },
    {
      name: 'Unresolved Doubts',
      value: stats?.pendingDoubts || '0',
      icon: HelpCircle,
      color: 'orange'
    }
  ];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* HUD Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b border-border/50 pb-8">
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-brand-500">
             <ShieldCheck className="h-4 w-4" />
             <span className="text-[10px] font-black uppercase tracking-[0.3em]">Dashboard</span>
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black tracking-tighter uppercase italic leading-none break-words">
            Admin  <span className="text-brand-500 not-italic">Dashboard</span>
          </h1>
          <div className="flex items-center gap-2 text-[10px] md:text-xs font-bold text-muted-foreground uppercase tracking-widest bg-muted/50 py-1 px-3 rounded-full border border-border/50 w-fit">
            System Online <Zap className="h-3 w-3 text-brand-500 fill-brand-500 animate-pulse" /> Real-time
          </div>
        </div>

        <div className="px-4 md:px-6 py-3 md:py-4 rounded-3xl bg-muted/50 border border-border flex items-center gap-4 w-full md:w-auto">
           <Activity className="h-5 w-5 md:h-6 md:w-6 text-brand-500" />
           <div className="flex flex-col">
              <span className="text-[8px] md:text-[10px] font-black uppercase text-muted-foreground tracking-widest leading-none mb-1">Status</span>
              <span className="text-lg md:text-xl font-black text-foreground italic uppercase">Online</span>
           </div>
        </div>
      </div>

      {/* Metric Matrix */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
         {metrics.map((metric, i) => (
           <div 
             key={i} 
             className="p-5 md:p-8 rounded-[2rem] md:rounded-[2.5rem] bg-muted/50 border border-border/50 hover:border-brand-500/30 transition-all group relative overflow-hidden"
           >
              <div className="absolute top-0 right-0 p-12 bg-muted/50 rounded-full -m-12 group-hover:scale-110 transition-transform" />
              
              <div className="flex items-center gap-3 mb-4 md:mb-5 relative z-10 min-w-0">
                 <div className="shrink-0 p-2.5 md:p-3 rounded-xl md:rounded-2xl bg-muted/50 border border-border group-hover:border-brand-500/20 transition-colors">
                    <metric.icon className="h-4 w-4 md:h-5 md:w-5 text-brand-500" />
                 </div>
                 <span className="min-w-0 text-[9px] md:text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 break-words">{metric.name}</span>
              </div>

              <div className="space-y-0.5 md:space-y-1 relative z-10">
                 <h3 className="text-3xl md:text-4xl font-black italic tracking-tighter leading-none">{metric.value}</h3>
              </div>
           </div>
         ))}
      </div>

      {/* Analytics Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
         {/* Main Chart */}
         <div className="lg:col-span-2 p-6 md:p-10 rounded-[2rem] md:rounded-[3rem] bg-muted/50 border border-border/50 space-y-6 md:space-y-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-32 bg-brand-500/5 rounded-full -m-16 blur-3xl pointer-events-none" />
            
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 relative z-10">
               <div className="space-y-1 md:space-y-2">
                 <h3 className="text-[10px] md:text-xs font-black uppercase tracking-[0.4em] text-brand-500">Revenue</h3>
                 <p className="text-xl md:text-2xl font-black uppercase italic tracking-tighter">Revenue Over Time</p>
               </div>
               <div className="flex items-center gap-2 text-[9px] md:text-[10px] font-bold text-muted-foreground uppercase bg-muted/50 px-3 py-1.5 rounded-xl border border-border/50">
                  Last 30 Days <ArrowUpRight className="h-3 w-3" />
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
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--muted-foreground)" />
                    <XAxis 
                      dataKey="date" 
                      stroke="var(--muted-foreground)" 
                      fontSize={10} 
                      tickLine={false} 
                      axisLine={false}
                      tickFormatter={(value) => value.split('-').slice(2).join('')}
                    />
                    <YAxis 
                      stroke="var(--muted-foreground)" 
                      fontSize={10} 
                      tickLine={false} 
                      axisLine={false} 
                      tickFormatter={(value) => `৳${value}`}
                    />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'var(--background)', border: '1px solid var(--border)', borderRadius: '1rem', color: 'var(--foreground)' }}
                      itemStyle={{ color: '#10b981', fontSize: '10px', fontWeight: 'bold' }}
                     labelStyle={{ color: 'var(--foreground)', fontSize: '10px', fontWeight: 'bold', marginBottom: '4px' }}/>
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
         <div className="p-6 md:p-10 rounded-[2rem] md:rounded-[3rem] bg-brand-500 text-black shadow-2xl shadow-brand-500/20 flex flex-col justify-between relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-32 bg-muted rounded-full -m-16 group-hover:scale-110 transition-transform blur-2xl pointer-events-none" />
            
            <div className="space-y-3 md:space-y-4 relative z-10">
               <div className="h-10 w-10 md:h-12 md:w-12 rounded-xl md:rounded-2xl bg-background/20 flex items-center justify-center">
                  <Zap className="h-5 w-5 md:h-6 md:w-6" />
               </div>
               <h3 className="text-2xl md:text-3xl font-black uppercase italic tracking-tighter leading-tight">System <br className="hidden md:block" /> Performance</h3>
               <p className="text-[9px] md:text-[10px] font-bold uppercase tracking-widest leading-relaxed opacity-60">
                 The current pass rate across all exams is {stats?.passRate || '0.0'}%. Performance metrics are based on the latest exam results.
               </p>
            </div>

            <button 
              onClick={() => router.push('/admin/analytics')}
              className="w-full h-12 md:h-14 bg-background rounded-xl md:rounded-2xl text-[9px] md:text-[10px] font-black uppercase tracking-[0.3em] text-foreground hover:bg-white hover:text-black transition-all shadow-xl relative z-10 mt-6 md:mt-8"
            >
               View Full Analytics
            </button>
         </div>
      </div>
    </div>
  );
}
