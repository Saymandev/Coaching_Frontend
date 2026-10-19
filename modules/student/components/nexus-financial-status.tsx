'use client';

import { CreditCard, AlertCircle, CheckCircle2, History, ArrowUpRight, Wallet } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

interface FinancialSummary {
  totalAmount: number;
  paidAmount: number;
  balanceAmount: number;
  status: string;
  overdueDate?: string;
}

interface NexusFinancialStatusProps {
  summary: FinancialSummary | null;
}

export function NexusFinancialStatus({ summary }: NexusFinancialStatusProps) {
  if (!summary) return null;

  const paidPercentage = Math.round((summary.paidAmount / (summary.totalAmount || 1)) * 100);
  const isDefaulter = summary.balanceAmount > 0 && summary.overdueDate && new Date(summary.overdueDate) < new Date();

  return (
    <div className="rounded-[2.5rem] border border-border dark:border-border/50 bg-card p-8 space-y-8 shadow-2xl relative overflow-hidden">
       <div className={cn(
         "absolute top-0 right-0 w-32 h-32 blur-[60px] rounded-full -translate-y-1/2 translate-x-1/2",
         isDefaulter ? "bg-red-500/10" : "bg-blue-500/10"
       )} />

       <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
             <div className={cn(
               "p-3 rounded-2xl border",
               isDefaulter ? "bg-red-500/10 border-red-500/20" : "bg-blue-500/10 border-blue-500/20"
             )}>
                <Wallet className={cn("h-6 w-6", isDefaulter ? "text-red-700 dark:text-red-400" : "text-blue-700 dark:text-blue-400")} />
             </div>
             <div>
                <h3 className="text-xl font-black uppercase italic tracking-tighter">Financial <span className={isDefaulter ? "text-red-700 dark:text-red-400" : "text-blue-700 dark:text-blue-400"}>Status</span></h3>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground dark:text-muted-foreground/40">Your Payments</p>
             </div>
          </div>

          <div className="text-right">
             <span className={cn("text-2xl font-black tracking-tighter", isDefaulter ? "text-red-700 dark:text-red-400" : "text-brand-700 dark:text-brand-400")}>
                ${summary.balanceAmount}
             </span>
             <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground dark:text-muted-foreground/30">Outstanding Balance</p>
          </div>
       </div>

       <div className="space-y-4">
          <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest">
             <span className="text-muted-foreground dark:text-muted-foreground/40 italic">Amount Paid</span>
             <span className="text-muted-foreground">{paidPercentage}%</span>
          </div>
          <Progress value={paidPercentage} className="h-1.5 bg-muted/50" />
       </div>

       <div className="grid grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-muted/50 border border-border dark:border-border/50 space-y-1">
             <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground dark:text-muted-foreground/40">Paid</span>
             <p className="text-lg font-black tracking-tight text-brand-700 dark:text-brand-500">${summary.paidAmount}</p>
          </div>
          <div className="p-4 rounded-2xl bg-muted/50 border border-border dark:border-border/50 space-y-1">
             <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground dark:text-muted-foreground/40">Total Amount</span>
             <p className="text-lg font-black tracking-tight text-foreground/80">${summary.totalAmount}</p>
          </div>
       </div>

       {isDefaulter ? (
          <div className="flex items-center gap-3 px-4 py-4 rounded-2xl bg-red-500/5 border border-red-500/20 text-red-700 dark:text-red-400">
             <AlertCircle className="h-5 w-5 shrink-0" />
             <div>
                <p className="text-[10px] font-black uppercase tracking-widest leading-none">Payment Overdue</p>
                <p className="text-[9px] font-medium mt-1">Payment overdue since {new Date(summary.overdueDate!).toLocaleDateString()}. Please pay as soon as possible.</p>
             </div>
          </div>
       ) : (
          <div className="flex items-center gap-3 px-4 py-4 rounded-2xl bg-brand-500/5 border border-brand-500/20 text-brand-700 dark:text-brand-400">
             <CheckCircle2 className="h-5 w-5 shrink-0" />
             <div>
                <p className="text-[10px] font-black uppercase tracking-widest leading-none">Account Active</p>
                <p className="text-[9px] font-medium mt-1">Your payments are up to date.</p>
             </div>
          </div>
       )}

       <Button className="w-full h-14 rounded-2xl bg-muted/10 hover:bg-muted text-foreground border border-border group transition-all">
          <div className="flex items-center justify-center gap-3">
             <History className="h-4 w-4 text-muted-foreground dark:text-muted-foreground/60 transition-transform group-hover:rotate-[-45deg]" />
             <span className="text-[10px] font-black uppercase tracking-[0.4em]">View Full History</span>
          </div>
       </Button>
    </div>
  );
}
