'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { usePayments, usePaymentStats, usePaymentTrends } from '@/hooks/api/use-payments';
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  CreditCard, 
  TrendingUp, 
  Clock, 
  AlertCircle,
  ArrowUpRight,
  ChevronRight,
  Zap,
  DollarSign,
  Wallet,
  CheckCircle2,
  XCircle,
  UserCheck,
  ShieldCheck
} from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';

export default function AccountantDashboardPage() {
  const router = useRouter();
  const [isBulkVerifying, setIsBulkVerifying] = useState(false);
  const { data: stats, isLoading: isStatsLoading } = usePaymentStats() as any;
  const { data: trendData, isLoading: isTrendLoading } = usePaymentTrends();
  const { payments: pendingPayments, isLoading: isPendingLoading, updatePaymentStatus } = usePayments({ status: 'PENDING' });

  if (isStatsLoading || isPendingLoading || isTrendLoading) {
    return (
      <div className="space-y-8 animate-pulse">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {Array(4).fill(0).map((_, i) => <div key={i} className="h-32 bg-muted/50 rounded-3xl" />)}
        </div>
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
           <div className="xl:col-span-2 h-[500px] bg-muted/50 rounded-[3rem]" />
           <div className="h-[500px] bg-muted/50 rounded-[3rem]" />
        </div>
      </div>
    );
  }

  const handleVerify = async (id: string, status: 'PAID' | 'REJECTED') => {
    await updatePaymentStatus.mutateAsync({ id, status });
  };

  const handleBulkVerify = async () => {
    if (pendingPayments.length === 0) return;
    if (!confirm(`Approve all ${pendingPayments.length} pending payments? This action cannot be undone.`)) return;
    setIsBulkVerifying(true);
    try {
      for (const payment of pendingPayments) {
        await updatePaymentStatus.mutateAsync({ id: payment._id, status: 'PAID' });
      }
    } finally {
      setIsBulkVerifying(false);
    }
  };

  // Format real trend data for chart
  const revenueTrend = (trendData as any[])?.map(t => ({
    name: format(new Date(t.date), 'MMM dd'),
    revenue: t.amount,
  })) || [];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header HUD */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-b border-border/50 pb-8">
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-blue-500">
             <Zap className="h-4 w-4" />
             <span className="text-[10px] font-black uppercase tracking-[0.3em]">Institutional Fiscal Control</span>
          </div>
          <h1 className="text-2xl md:text-6xl font-black tracking-tighter uppercase italic leading-none">
            Treasury <span className="text-blue-500 not-italic">Nexus</span>
          </h1>
        </div>

        <div className="flex items-center gap-4 bg-muted/50 p-3 md:p-4 rounded-2xl md:rounded-3xl border border-border w-full md:w-auto">
           <div className="flex flex-col items-end">
              <span className="text-[8px] md:text-[10px] font-black uppercase tracking-widest text-muted-foreground/40">Market Integrity</span>
              <span className="text-[11px] md:text-sm font-black text-brand-500 tracking-tighter uppercase italic">Operational</span>
           </div>
           <div className="h-9 w-9 md:h-10 md:w-10 rounded-xl md:rounded-2xl bg-brand-500/10 flex items-center justify-center border border-brand-500/20">
              <TrendingUp className="h-4 w-4 md:h-5 md:w-5 text-brand-500" />
           </div>
        </div>
      </div>

      {/* Fiscal Metrics HUD */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <FiscalCard 
          title="Total Revenue" 
          value={`৳${stats?.totalRevenue || 0}`}
          label="Cumulative Liquidity"
          icon={DollarSign}
          color="blue"
        />
        <Card className="bg-card border-border/50 rounded-3xl p-5 md:p-6 relative overflow-hidden group">
           <div className="absolute inset-0 bg-gradient-to-br from-amber-500/10 opacity-0 group-hover:opacity-100 transition-all duration-700" />
           <div className="relative z-10 space-y-4">
              <div className="h-10 w-10 rounded-xl bg-amber-500/10 flex items-center justify-center border border-amber-500/20 text-amber-500 group-hover:scale-110 transition-transform">
                 <Clock className="h-5 w-5" />
              </div>
              <div className="space-y-0.5 md:space-y-1">
                 <p className="text-[8px] md:text-[9px] font-black text-muted-foreground/40 uppercase tracking-widest">Pending Verification</p>
                 <h4 className="text-xl md:text-2xl font-black italic tracking-tighter uppercase">৳{stats?.pendingRevenue || 0}</h4>
                 <div className="flex items-center justify-between">
                    <span className="text-[9px] md:text-[10px] font-bold text-muted-foreground/60">{stats?.pendingCount || 0} Signals</span>
                 </div>
              </div>
           </div>
        </Card>
        <FiscalCard 
          title="Receivables" 
          value={`$${stats?.totalBalance || 0}`}
          label="Overdue Balances"
          icon={Wallet}
          color="indigo"
          status="warning"
        />
        <FiscalCard 
          title="Collection Rate" 
          value={`${Math.round(((stats?.totalRevenue || 0) / ((stats?.totalRevenue || 0) + (stats?.totalBalance || 1))) * 100)}%`}
          label="Efficiency"
          icon={TrendingUp}
          color="emerald"
        />
      </div>

      {/* Main Content Matrix */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 md:gap-8">
        {/* Revenue Visualization */}
        <Card className="xl:col-span-2 bg-card border-border/50 rounded-[2rem] md:rounded-[3rem] p-5 md:p-8 relative overflow-hidden group">
           <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-blue-500/[0.02] to-transparent pointer-events-none" />
           
           <div className="relative z-10 space-y-6 md:space-y-8">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                 <div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-blue-500">Liquidity Matrix</span>
                    <h3 className="text-xl md:text-2xl font-black uppercase italic tracking-tighter">Revenue Velocity</h3>
                 </div>
                 <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                       <div className="h-1.5 w-1.5 md:h-2 md:w-2 rounded-full bg-blue-500" />
                       <span className="text-[8px] md:text-[9px] font-black uppercase tracking-widest opacity-40">Settled Flux</span>
                    </div>
                    <div className="flex items-center gap-2">
                       <div className="h-1.5 w-1.5 md:h-2 md:w-2 rounded-full bg-amber-500" />
                       <span className="text-[8px] md:text-[9px] font-black uppercase tracking-widest opacity-40">Pending Pulse</span>
                    </div>
                 </div>
              </div>

              <div className="h-[250px] md:h-[350px] w-full">
                 <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={revenueTrend}>
                       <defs>
                          <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                             <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                             <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                          </linearGradient>
                       </defs>
                       <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                       <XAxis 
                         dataKey="name" 
                         axisLine={false} 
                         tickLine={false} 
                         tick={{ fill: '#ffffff20', fontSize: 10, fontWeight: 900 }}
                         dy={10}
                       />
                       <YAxis 
                         axisLine={false} 
                         tickLine={false} 
                         tick={{ fill: '#ffffff20', fontSize: 10, fontWeight: 900 }}
                       />
                       <Tooltip 
                         contentStyle={{ backgroundColor: 'var(--background)', border: '1px solid var(--border)', borderRadius: '1rem', color: 'var(--foreground)' }}
                         itemStyle={{ fontSize: '10px', fontWeight: 900, textTransform: 'uppercase' }}
                        labelStyle={{ color: 'var(--foreground)', fontSize: '10px', fontWeight: 'bold', marginBottom: '4px' }}/>
                       <Area type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorRevenue)" />
                    </AreaChart>
                 </ResponsiveContainer>
              </div>
           </div>
        </Card>

        {/* Audit Tools Matrix */}
        <div className="space-y-6">
           <Card className="bg-blue-600 text-white rounded-[2rem] md:rounded-[2.5rem] p-6 md:p-8 shadow-2xl shadow-blue-600/10 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-accent blur-[60px] rounded-full -translate-y-1/2 translate-x-1/2" />
              <div className="relative z-10 space-y-4 md:space-y-6">
                 <div className="space-y-1 md:space-y-2">
                    <span className="text-[9px] md:text-[10px] font-black uppercase tracking-widest opacity-60">Compliance Audit</span>
                    <h3 className="text-xl md:text-2xl font-black uppercase italic tracking-tighter leading-tight">Overdue  Balances</h3>
                 </div>
                 <div className="p-4 md:p-5 rounded-2xl md:rounded-3xl bg-background/10 border border-border backdrop-blur-sm">
                    <div className="flex items-center justify-between mb-1">
                       <span className="text-[8px] md:text-[9px] font-black uppercase tracking-widest opacity-60 text-blue-200">Defaulter Nodes</span>
                       <AlertCircle className="h-4 w-4 opacity-40 text-blue-200" />
                    </div>
                    <span className="text-2xl md:text-3xl font-black tracking-tighter">৳{stats?.totalBalance || 0}</span>
                 </div>
                 <Button onClick={() => router.push("/accountant/defaulters")} className="w-full h-12 md:h-14 rounded-xl md:rounded-2xl bg-white text-blue-600 font-black uppercase tracking-widest hover:bg-white/90 transition-all gap-2 group-hover:scale-[1.02] text-[9px] md:text-[10px]">
                    Audit Nodes <ArrowUpRight className="h-4 w-4" />
                 </Button>
              </div>
           </Card>

           <Card className="bg-card border-border/50 rounded-[2rem] md:rounded-[2.5rem] p-6 md:p-8 relative group overflow-hidden">
              <div className="relative z-10 space-y-5 md:space-y-6 h-full flex flex-col">
                 <div className="flex items-center gap-3">
                    <div className="h-9 w-9 md:h-10 md:w-10 rounded-xl bg-muted/50 flex items-center justify-center">
                       <ShieldCheck className="h-4 w-4 md:h-5 md:w-5 text-blue-500" />
                    </div>
                    <div className="flex flex-col">
                       <span className="text-[9px] md:text-[10px] font-black uppercase tracking-widest text-blue-500">Security Node</span>
                       <h4 className="text-xs md:text-sm font-black uppercase italic tracking-tighter">Treasury Verified</h4>
                    </div>
                 </div>
                 
                 <div className="flex-1 space-y-2 md:space-y-3">
                    <div className="flex items-center justify-between text-[9px] md:text-[10px] font-bold uppercase tracking-widest border-b border-border/50 pb-2 md:pb-3">
                       <span className="text-muted-foreground/40 text-[8px] md:text-[9px]">Verified Flux</span>
                       <span>Daily Audit OK</span>
                    </div>
                    <div className="flex items-center justify-between text-[9px] md:text-[10px] font-bold uppercase tracking-widest border-b border-border/50 pb-2 md:pb-3">
                       <span className="text-muted-foreground/40 text-[8px] md:text-[9px]">Ledger Sync</span>
                       <span className="text-brand-500">Consistent</span>
                    </div>
                    <div className="flex items-center justify-between text-[9px] md:text-[10px] font-bold uppercase tracking-widest">
                       <span className="text-muted-foreground/40 text-[8px] md:text-[9px]">Gateway Status</span>
                       <span>Active</span>
                    </div>
                 </div>

                 <Button variant="ghost" onClick={() => router.push("/accountant/trends")} className="w-full h-11 md:h-12 rounded-xl bg-muted/50 hover:bg-muted text-[8px] md:text-[9px] font-black uppercase tracking-widest text-muted-foreground hover:text-foreground transition-all">
                    View Revenue Trends
                 </Button>
              </div>
           </Card>
        </div>
      </div>

      {/* Verification Handshake Matrix */}
      <Card className="bg-card border-border/50 rounded-[2rem] md:rounded-[3rem] p-5 md:p-8 relative overflow-hidden group">
         <div className="absolute top-0 right-0 p-40 -m-20 bg-brand-500/5 blur-[120px] rounded-full pointer-events-none" />
         
         <div className="relative z-10">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 mb-8 md:mb-10">
               <div>
                  <span className="text-[10px] font-black uppercase tracking-widest text-brand-500">Signal Audits</span>
                  <h3 className="text-2xl md:text-3xl font-black uppercase italic tracking-tighter">Verification Nexus</h3>
               </div>
               <Button onClick={handleBulkVerify} disabled={pendingPayments.length === 0 || isBulkVerifying} className="w-full sm:w-auto h-11 md:h-12 rounded-xl bg-brand-500/10 text-brand-500 border border-brand-500/20 hover:bg-brand-500 hover:text-black font-black uppercase tracking-widest transition-all disabled:opacity-30">
                  {isBulkVerifying ? "Verifying..." : `Bulk Verify (${pendingPayments.length})`}
               </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
               {pendingPayments.length === 0 ? (
                  <div className="col-span-1 md:col-span-2 py-20 md:py-32 text-center border-2 border-dashed border-border/50 rounded-[2rem] md:rounded-[3rem] opacity-20">
                     <CheckCircle2 className="h-10 w-10 md:h-12 md:w-12 mx-auto mb-4" />
                     <p className="text-[11px] md:text-[12px] font-black uppercase tracking-widest text-center px-4">All fiscal signals are settled</p>
                  </div>
               ) : (
                  pendingPayments.map((payment: any) => (
                     <div key={payment._id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-5 md:p-6 rounded-2xl md:rounded-3xl bg-muted/50 border border-border/50 hover:border-brand-500/30 transition-all group/item shadow-xl gap-6">
                        <div className="flex items-center gap-4 md:gap-5 w-full">
                           <div className="h-12 w-12 md:h-14 md:w-14 rounded-2xl bg-brand-500/5 border border-brand-500/10 text-brand-500 flex items-center justify-center group-hover/item:scale-110 transition-transform shrink-0">
                              <DollarSign className="h-6 w-6 md:h-7 md:w-7" />
                           </div>
                           <div className="flex flex-col overflow-hidden">
                              <span className="text-sm md:text-base font-black uppercase tracking-tight group-hover/item:text-brand-400 transition-colors truncate">
                                 {(payment.student as any)?.user?.fullName || 'Student Node'}
                              </span>
                              <div className="flex flex-wrap items-center gap-2 md:gap-3">
                                 <span className="text-[8px] md:text-[9px] font-black text-muted-foreground/40 uppercase tracking-widest">Method: {payment.method}</span>
                                 <div className="hidden xs:block h-1 w-1 rounded-full bg-muted" />
                                 <span className="text-[8px] md:text-[9px] font-black text-muted-foreground/40 uppercase tracking-widest truncate">ID: {payment.transactionId || 'INTERNAL'}</span>
                              </div>
                           </div>
                        </div>
                        
                        <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto">
                           <div className="flex flex-col items-start sm:items-end">
                              <span className="text-xl md:text-2xl font-black italic tracking-tighter text-foreground">৳{payment.amount}</span>
                              <Badge variant="outline" className="text-[7px] md:text-[8px] font-black uppercase tracking-widest text-brand-500 border-brand-500/20 bg-brand-500/5 px-1 py-0">Pending</Badge>
                           </div>
                           
                           <div className="flex flex-row sm:flex-col gap-2">
                              <Button 
                                size="icon" 
                                className="h-9 w-9 md:h-10 md:w-10 rounded-xl bg-brand-500 text-black hover:bg-brand-600 shadow-lg shadow-brand-500/20"
                                onClick={() => handleVerify(payment._id, 'PAID')}
                              >
                                 <CheckCircle2 className="h-5 w-5" />
                              </Button>
                              <Button 
                                size="icon" 
                                className="h-9 w-9 md:h-10 md:w-10 rounded-xl bg-muted/50 text-red-500 hover:bg-red-500 hover:text-white border border-border"
                                onClick={() => handleVerify(payment._id, 'REJECTED')}
                              >
                                 <XCircle className="h-5 w-5" />
                              </Button>
                           </div>
                        </div>
                     </div>
                  ))
               )}
            </div>
         </div>
      </Card>
    </div>
  );
}

function FiscalCard({ title, value, label, icon: Icon, color, status }: any) {
  const colorMap: any = {
    blue: 'from-blue-500/20 text-blue-500 border-blue-500/30',
    indigo: 'from-indigo-500/20 text-indigo-500 border-indigo-500/30',
    emerald: 'from-brand-500/20 text-brand-500 border-brand-500/30',
  };

  return (
    <Card className="bg-card border-border/50 rounded-3xl p-6 relative overflow-hidden group hover:border-border transition-all duration-500">
       <div className={cn("absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-100 transition-all duration-700", colorMap[color].split(' ')[0])} />
       
       <div className="relative z-10 space-y-4">
          <div className="flex items-center justify-between">
             <div className={cn("h-10 w-10 rounded-xl bg-muted/50 flex items-center justify-center border transition-all duration-500 group-hover:scale-110", colorMap[color].split(' ').slice(1).join(' '))}>
                <Icon className="h-5 w-5" />
             </div>
             {status && (
                <Badge className={cn(
                   "text-[8px] font-black uppercase border-none",
                   status === 'warning' ? 'bg-red-500/10 text-red-500' : 'bg-brand-500/10 text-brand-500'
                )}>
                   {status === 'warning' ? 'Audit Alert' : 'Healthy flux'}
                </Badge>
             )}
          </div>

          <div className="space-y-1">
             <p className="text-[9px] font-black text-muted-foreground/40 uppercase tracking-widest">{title}</p>
             <h4 className="text-2xl font-black italic tracking-tighter uppercase">{value}</h4>
             <span className="text-[10px] font-bold text-muted-foreground/60">{label}</span>
          </div>
       </div>
    </Card>
  );
}
