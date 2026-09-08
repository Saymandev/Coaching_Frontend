'use client';

import { usePaymentStats, usePaymentTrends } from '@/hooks/api/use-payments';
import { Card } from "@/components/ui/card";
import { 
  TrendingUp, 
  BarChart3, 
  PieChart, 
  ArrowUpRight, 
  ArrowDownRight,
  Target,
  DollarSign,
  Activity,
  ChevronRight,
  Filter,
  Badge
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell
} from 'recharts';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

export default function AccountantTrendsPage() {
  const { data: trends, isLoading: isTrendsLoading } = usePaymentTrends();
  const { data: stats, isLoading: isStatsLoading } = usePaymentStats();

  const chartData = trends?.map((t: any) => ({
    name: format(new Date(t.date), 'MMM dd'),
    revenue: t.amount,
    count: t.count
  })) || [];

 

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Strategic Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-blue-500">
             <Activity className="h-4 w-4" />
             <span className="text-[10px] font-black uppercase tracking-[0.3em]">Institutional Revenue Intelligence</span>
          </div>
          <h1 className="text-5xl font-black uppercase tracking-tighter italic leading-none">
            Revenue <span className="text-blue-500 text-stroke">Trends</span>
          </h1>
          <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground/50 max-w-xl leading-relaxed">
            High-fidelity visualization of academy liquidity flux. Monitor growth vectors, cohort performance, and situational fiscal trends.
          </p>
        </div>

        <div className="flex items-center gap-3">
           <Button className="h-14 px-8 rounded-2xl bg-muted/50 border border-border text-foreground font-black uppercase tracking-widest hover:bg-muted transition-all gap-2">
              <Filter className="h-4 w-4 text-blue-500" /> Situational Filter
           </Button>
        </div>
      </div>

      {/* Intelligence Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Area Chart */}
        <Card className="lg:col-span-2 bg-card border-border/50 rounded-[2.5rem] p-8 relative overflow-hidden shadow-2xl">
           <div className="absolute top-0 right-0 p-40 -m-20 bg-blue-500/[0.02] blur-[100px] rounded-full pointer-events-none" />
           
           <div className="flex items-center justify-between mb-10">
              <div>
                 <h3 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/40 mb-1">Liquidity Flux</h3>
                 <span className="text-2xl font-black italic tracking-tighter">Net Settlement <span className="text-blue-500">Trajectory</span></span>
              </div>
              <div className="flex items-center gap-4">
                 <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-blue-500" />
                    <span className="text-[9px] font-black uppercase tracking-widest opacity-40">Revenue</span>
                 </div>
              </div>
           </div>

           <div className="h-[350px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                 <AreaChart data={chartData}>
                    <defs>
                       <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                       </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                    <XAxis 
                       dataKey="name" 
                       stroke="#ffffff20" 
                       fontSize={10} 
                       fontWeight="black" 
                       tickLine={false} 
                       axisLine={false}
                       className="uppercase tracking-widest"
                    />
                    <YAxis 
                       stroke="#ffffff20" 
                       fontSize={10} 
                       fontWeight="black" 
                       tickLine={false} 
                       axisLine={false}
                       tickFormatter={(value) => `৳${value}`}
                    />
                    <Tooltip 
                       contentStyle={{ backgroundColor: 'var(--background)', border: '1px solid var(--border)', borderRadius: '1rem', color: 'var(--foreground)' }}
                       itemStyle={{ fontSize: '10px', fontWeight: 'bold', textTransform: 'uppercase' }}
                     labelStyle={{ color: 'var(--foreground)', fontSize: '10px', fontWeight: 'bold', marginBottom: '4px' }}/>
                    <Area 
                       type="monotone" 
                       dataKey="revenue" 
                       stroke="#3b82f6" 
                       strokeWidth={4} 
                       fillOpacity={1} 
                       fill="url(#colorRev)" 
                    />
                 </AreaChart>
              </ResponsiveContainer>
           </div>
        </Card>

        {/* Distribution Card */}
        <Card className="bg-card border-border/50 rounded-[2.5rem] p-8 relative overflow-hidden flex flex-col justify-between">
           <div className="absolute top-0 right-0 p-40 -m-20 bg-brand-500/[0.02] blur-[100px] rounded-full pointer-events-none" />
           
           <div>
              <div className="flex items-center gap-2 text-brand-500 mb-2">
                 <PieChart className="h-4 w-4" />
                 <span className="text-[10px] font-black uppercase tracking-widest">Batch Distribution</span>
              </div>
              <h3 className="text-2xl font-black italic tracking-tighter mb-8 leading-none">Revenue Node <span className="text-brand-500">Allocation</span></h3>
              
              <div className="space-y-6">
                 {stats?.methodBreakdown?.map((item: any, idx: number) => {
                   const percentage = Math.round((item.amount / stats.totalRevenue) * 100) || 0;
                   const colors = ['bg-blue-500', 'bg-brand-500', 'bg-amber-500', 'bg-indigo-500'];
                   return (
                     <div key={idx} className="space-y-2 group cursor-pointer">
                        <div className="flex justify-between items-end">
                           <span className="text-[10px] font-black uppercase tracking-widest opacity-40 group-hover:opacity-100 transition-opacity">{item.method}</span>
                           <span className="text-xs font-black italic tracking-tighter text-foreground">{percentage}%</span>
                        </div>
                        <div className="h-1.5 w-full bg-muted/50 rounded-full overflow-hidden">
                           <div 
                             className={cn("h-full rounded-full transition-all duration-1000", colors[idx % colors.length])} 
                             style={{ width: `${percentage}%` }} 
                           />
                        </div>
                     </div>
                   );
                 })}
              </div>
           </div>

           <Button variant="ghost" className="w-full mt-10 h-14 rounded-2xl bg-muted/50 border border-border hover:bg-muted transition-all gap-2">
              <BarChart3 className="h-4 w-4 opacity-40" /> Expand Audit <ChevronRight className="h-3 w-3 opacity-30" />
           </Button>
        </Card>
      </div>

      {/* Secondary Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
         {[
           { title: 'Total Revenue', value: `৳${stats?.totalRevenue || 0}`, trend: '+Absolute', color: 'blue' },
           { title: 'Pending Settlement', value: `৳${stats?.pendingRevenue || 0}`, trend: 'Signal', color: 'emerald' },
           { title: 'Projected Deficit', value: `৳${stats?.totalBalance || 0}`, trend: 'Deficit', color: 'amber' },
           { title: 'Unique Payers', value: stats?.uniquePayers || 0, trend: 'Identity', color: 'indigo' }
         ].map((stat, idx) => (
           <Card key={idx} className="bg-card border-border/50 rounded-3xl p-6 hover:border-border transition-all group">
              <div className="flex flex-col h-full justify-between gap-4">
                 <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/40">{stat.title}</span>
                 <div className="flex items-end justify-between">
                    <span className="text-2xl font-black italic tracking-tighter">{stat.value}</span>
                    <Badge className={cn(
                      "text-[8px] font-black uppercase tracking-widest py-0.5",
                      stat.trend.startsWith('+') ? "bg-brand-500/10 text-brand-500" : "bg-red-500/10 text-red-500"
                    )}>
                       {stat.trend}
                    </Badge>
                 </div>
              </div>
           </Card>
         ))}
      </div>
    </div>
  );
}
