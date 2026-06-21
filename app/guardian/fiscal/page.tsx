'use client';

import { useRouter } from 'next/navigation';

import { useState, useEffect } from 'react';
import { useGuardianNexus } from '@/hooks/api/use-guardian-nexus';
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  CreditCard, 
  ArrowUpRight, 
  Clock,
  CheckCircle2,
  AlertCircle,
  FileText,
  ShieldCheck,
  Zap,
  TrendingDown
} from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { format } from 'date-fns';

export default function FinancialLedgerPage() {
  const { wards, isWardsLoading } = useGuardianNexus();
  const [selectedWardId, setSelectedWardId] = useState<string | null>(null);
  
  useEffect(() => {
    if (!selectedWardId && wards.length > 0) {
      setSelectedWardId(wards[0]._id);
    }
  }, [wards, selectedWardId]);

  const { summary, isSummaryLoading, wardPayments, isPaymentsLoading } = useGuardianNexus(selectedWardId || undefined);
  const router = useRouter();

  if (isWardsLoading) {
    return <div className="p-8 space-y-8 animate-pulse"><div className="h-40 bg-muted/50 rounded-[3rem]" /></div>;
  }

  if (wards.length === 0) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center space-y-6">
        <CreditCard className="h-16 w-16 text-amber-500/20" />
        <h2 className="text-2xl font-black uppercase italic tracking-tighter">Fiscal Nexus Offline</h2>
        <p className="text-muted-foreground text-sm max-w-md">No student nodes are Professionally linked to your identity profile.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Ward Selection Matrix */}
      <div className="flex flex-wrap items-center gap-4 bg-muted/50 p-2 rounded-3xl border border-border w-fit">
        {wards.map((ward: any) => (
          <button
            key={ward._id}
            onClick={() => setSelectedWardId(ward._id)}
            className={cn(
              "flex items-center gap-3 px-4 py-2 rounded-2xl transition-all border",
              selectedWardId === ward._id 
                ? "bg-amber-500 border-amber-500 text-black shadow-lg shadow-amber-500/20" 
                : "bg-transparent border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            <Avatar className="h-6 w-6 border border-black/10">
              <AvatarImage src={(ward.user as any).avatarUrl} />
              <AvatarFallback className="bg-background/20 text-[8px] font-black">{(ward.user as any).fullName?.[0]}</AvatarFallback>
            </Avatar>
            <span className="text-[10px] font-black uppercase tracking-widest">{(ward.user as any).fullName}</span>
          </button>
        ))}
      </div>

      <div className="space-y-4">
        <div className="flex items-center gap-2 text-amber-500">
           <CreditCard className="h-4 w-4" />
           <span className="text-[10px] font-black uppercase tracking-[0.3em]">Institutional Fiscal Control</span>
        </div>
        <h1 className="text-4xl md:text-6xl font-black tracking-tighter uppercase italic leading-none">
          Financial <span className="text-amber-500 not-italic">Ledger</span>
        </h1>
      </div>

      {(isSummaryLoading || isPaymentsLoading) ? (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
           <Skeleton className="xl:col-span-2 h-[500px] rounded-[2.5rem] bg-muted/50" />
           <Skeleton className="h-[500px] rounded-[2.5rem] bg-muted/50" />
        </div>
      ) : summary && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
           {/* Settlement Matrix (Transactions) */}
           <Card className="xl:col-span-2 bg-card border-border/50 rounded-[2.5rem] p-10 relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-40 -m-20 bg-amber-500/5 blur-[100px] rounded-full" />
              
              <div className="relative z-10 space-y-8">
                 <div className="flex items-center justify-between">
                    <div className="flex flex-col">
                       <span className="text-[10px] font-black uppercase tracking-[0.2em] text-amber-500">Transaction History</span>
                       <h3 className="text-2xl font-black uppercase italic tracking-tighter">Settlement Matrix</h3>
                    </div>
                    <Badge className="bg-muted/50 text-[9px] font-black uppercase tracking-widest px-4 py-1.5 rounded-full border-border text-muted-foreground">
                       Fiscal Year 2024
                    </Badge>
                 </div>

                 <div className="space-y-4">
                     {wardPayments.length === 0 ? (
                        <div className="py-20 text-center opacity-30 border border-dashed border-border rounded-3xl">
                           <Clock className="h-8 w-8 mx-auto mb-2" />
                           <p className="text-[10px] font-black uppercase tracking-widest">No transaction signals detected yet</p>
                        </div>
                     ) : (
                        wardPayments.map((tx: any) => (
                           <div key={tx.id} className="flex items-center justify-between p-6 rounded-3xl bg-muted/50 border border-border/50 hover:border-amber-500/30 transition-all group/item">
                              <div className="flex items-center gap-5">
                                 <div className={cn(
                                   "h-12 w-12 rounded-2xl flex items-center justify-center border transition-all",
                                   tx.status === 'PAID' ? "bg-brand-500/10 border-brand-500/20 text-brand-500" :
                                   tx.status === 'REJECTED' ? "bg-red-500/10 border-red-500/20 text-red-500" :
                                   "bg-amber-500/10 border-amber-500/20 text-amber-500"
                                 )}>
                                    <CreditCard className="h-6 w-6" />
                                 </div>
                                 <div className="flex flex-col">
                                    <span className="text-sm font-black uppercase tracking-tight group-hover/item:text-amber-500 transition-colors">{tx.invoiceId || 'Payment'}</span>
                                    <div className="flex items-center gap-2 mt-1">
                                       <span className="text-[9px] font-bold text-muted-foreground/40 uppercase tracking-widest">{tx.method}</span>
                                       <span className="text-[9px] font-bold text-muted-foreground/20">•</span>
                                       <span className="text-[9px] font-bold text-muted-foreground/40 uppercase tracking-widest">{format(new Date(tx.date), 'MMM dd, yyyy')}</span>
                                       {tx.transactionId && (
                                          <><span className="text-[9px] font-bold text-muted-foreground/20">•</span>
                                          <span className="text-[8px] font-bold text-muted-foreground/30 uppercase tracking-widest">TXN: {tx.transactionId}</span></>
                                       )}
                                    </div>
                                 </div>
                              </div>
                              <div className="flex flex-col items-end">
                                 <span className="text-xl font-black italic tracking-tighter">৳{tx.finalAmount}</span>
                                 {tx.discount > 0 && <span className="text-[8px] font-bold text-brand-500/60 uppercase">-৳{tx.discount} Discount</span>}
                                 <Badge className={cn(
                                    "text-[8px] font-black uppercase border-none mt-1",
                                    tx.status === 'PAID' ? "bg-brand-500/10 text-brand-500" :
                                    tx.status === 'REJECTED' ? "bg-red-500/10 text-red-500" :
                                    "bg-amber-500/10 text-amber-500"
                                 )}>
                                    {tx.status}
                                 </Badge>
                              </div>
                           </div>
                        ))
                     )}
                 </div>
              </div>
           </Card>

           {/* Fiscal Standing HUD */}
           <div className="space-y-8">
              <Card className="bg-amber-500 text-black rounded-[2.5rem] p-8 shadow-2xl shadow-amber-500/10 relative overflow-hidden group">
                 <div className="absolute top-0 right-0 w-32 h-32 bg-accent blur-[60px] rounded-full -translate-y-1/2 translate-x-1/2" />
                 <div className="relative z-10 space-y-8">
                    <div className="space-y-2">
                       <span className="text-[10px] font-black uppercase tracking-widest opacity-60">Outstanding Dues</span>
                       <h3 className="text-3xl font-black uppercase italic tracking-tighter leading-tight">৳{summary.metrics.totalBalance}</h3>
                    </div>

                    <div className="space-y-4">
                       <div className="p-5 rounded-3xl bg-background/5 border border-black/10 flex items-center justify-between">
                          <div className="flex flex-col">
                             <span className="text-[9px] font-black uppercase tracking-widest opacity-40">Status</span>
                             <span className="text-sm font-black uppercase tracking-tighter italic">{summary.metrics.financialStatus}</span>
                          </div>
                          {summary.metrics.totalBalance > 0 ? (
                             <AlertCircle className="h-6 w-6 text-black/40" />
                          ) : (
                             <CheckCircle2 className="h-6 w-6 text-black/40" />
                          )}
                       </div>

                       <Button 
                          onClick={() => router.push('/guardian/support')}
                          className="w-full h-14 rounded-2xl bg-background text-amber-500 font-black uppercase tracking-widest hover:bg-background/90 transition-all gap-2 group-hover:scale-[1.02]"
                       >
                           Contact for Settlement <ArrowUpRight className="h-4 w-4" />
                        </Button>
                    </div>
                 </div>
              </Card>

              <Card className="bg-card border-border/50 rounded-[2.5rem] p-8 relative group overflow-hidden">
                 <div className="relative z-10 space-y-6">
                    <div className="flex items-center gap-3">
                       <div className="h-10 w-10 rounded-xl bg-muted/50 flex items-center justify-center">
                          <ShieldCheck className="h-5 w-5 text-amber-500" />
                       </div>
                       <div className="flex flex-col">
                          <span className="text-[10px] font-black uppercase tracking-widest text-amber-500">Security Gate</span>
                          <h4 className="text-sm font-black uppercase italic tracking-tighter">Verified Billing</h4>
                       </div>
                    </div>
                    
                    <div className="space-y-3">
                       <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest border-b border-border/50 pb-3">
                          <span className="text-muted-foreground/40 text-[9px]">Enrolled Batches</span>
                          <span>{summary.metrics.enrollmentsCount} Active</span>
                       </div>
                       <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest border-b border-border/50 pb-3">
                          <span className="text-muted-foreground/40 text-[9px]">Auto-Pay Node</span>
                          <span className="text-red-500/60 uppercase italic">Deactivated</span>
                       </div>
                       <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest">
                          <span className="text-muted-foreground/40 text-[9px]">Last Invoice</span>
                          <span>{format(new Date(), 'MMM dd, yyyy')}</span>
                       </div>
                    </div>

                    <Button onClick={() => window.print()} variant="ghost" className="w-full h-12 rounded-xl bg-muted/50 hover:bg-muted text-[9px] font-black uppercase tracking-widest text-muted-foreground hover:text-foreground transition-all">
                       Download Statement
                    </Button>
                 </div>
              </Card>
           </div>
        </div>
      )}
    </div>
  );
}
