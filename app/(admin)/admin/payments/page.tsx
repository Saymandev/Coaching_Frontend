'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePayments, usePaymentStats } from '@/hooks/api/use-payments';
import { useDebounce } from '@/hooks/use-debounce';
import { PaymentTable } from '@/modules/payment/components/payment-table';
import { PaymentForm } from '@/modules/payment/components/payment-form';
import { Button } from '@/components/ui/button';
import { CreditCard, TrendingUp, Users, AlertCircle, Search, Ticket } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export default function PaymentsPage() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearch = useDebounce(searchTerm, 500);

  const { payments, isLoading, recordPayment, updatePaymentStatus } = usePayments({ search: debouncedSearch });
  const { data: stats, isLoading: isStatsLoading } = usePaymentStats();


  const handleRecordSubmit = async (data: any) => {
    await recordPayment.mutateAsync(data);
    setIsFormOpen(false);
  };

  const handleStatusUpdate = async (id: string, status: string) => {
    await updatePaymentStatus.mutateAsync({ id, status });
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b border-white/5 pb-8">
        <div>
          <h1 className="text-3xl md:text-5xl font-black uppercase tracking-tighter italic">
            Financial <span className="text-emerald-500">Ledger</span>
          </h1>
          <p className="text-[10px] md:text-xs font-bold uppercase tracking-widest text-muted-foreground/60 mt-1">
            Monitor institutional liquidity and verify global transactions.
          </p>
        </div>
        <div className="flex flex-col xs:flex-row gap-3 w-full md:w-auto">
          <Link href="/admin/payments/coupons" className="w-full xs:w-auto">
            <Button 
              variant="outline"
              className="h-12 md:h-14 px-6 md:px-8 rounded-xl md:rounded-2xl border-white/5 bg-white/5 text-[10px] md:text-[11px] font-black uppercase tracking-[0.3em] transition-all hover:bg-emerald-500/10 hover:text-emerald-500 hover:border-emerald-500/20 w-full"
            >
              <Ticket className="mr-2 h-4 w-4" /> Coupons
            </Button>
          </Link>
          <Button 
            onClick={() => setIsFormOpen(true)}
            className="h-12 md:h-14 px-6 md:px-8 rounded-xl md:rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-black text-[10px] md:text-[11px] font-black uppercase tracking-[0.3em] transition-all shadow-xl shadow-emerald-500/20 w-full xs:w-auto"
          >
            <CreditCard className="mr-2 h-4 w-4" /> Record Entry
          </Button>
        </div>
      </div>

      {/* Financial Health Matrix */}
      <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Revenue', value: stats?.totalRevenue, icon: TrendingUp, color: 'text-emerald-500' },
          { label: 'Pending', value: stats?.pendingCount, icon: AlertCircle, color: 'text-amber-500' },
          { label: 'Completed', value: stats?.completedCount, icon: CheckCircle2, color: 'text-blue-500' },
          { label: 'Unique Payers', value: stats?.uniqueStudents, icon: Users, color: 'text-purple-500' },
        ].map((stat, i) => (
          <Card key={i} className="bg-white/[0.02] border-white/5 p-4 md:p-6 rounded-xl md:rounded-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-3 md:p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              {stat.icon && <stat.icon className="h-10 w-10 md:h-12 md:w-12" />}
            </div>
            <p className="text-[9px] md:text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">{stat.label}</p>
            {isStatsLoading ? (
              <Skeleton className="h-6 md:h-8 w-20 md:w-24 bg-white/5" />
            ) : (
              <h3 className={`text-xl md:text-2xl font-black tracking-tighter ${stat.color}`}>
                {typeof stat.value === 'number' && stat.label.includes('Revenue') ? `৳${stat.value.toLocaleString()}` : stat.value || 0}
              </h3>
            )}
          </Card>
        ))}
      </div>

      {/* Financial Search HUD */}
      <div className="relative group">
         <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-emerald-500 transition-colors" />
         <input 
           placeholder="SCAN FINANCIAL LEDGER..."
           className="w-full bg-white/5 border border-white/10 focus:border-emerald-500/40 rounded-xl md:rounded-2xl h-12 md:h-14 pl-12 pr-6 outline-none transition-all text-[9px] md:text-[10px] font-black tracking-widest placeholder:text-muted-foreground/30 uppercase"
           value={searchTerm}
           onChange={(e) => setSearchTerm(e.target.value)}
         />
      </div>

      <PaymentTable 
        payments={payments} 
        isLoading={isLoading} 
        onUpdateStatus={handleStatusUpdate} 
      />

      <PaymentForm 
        open={isFormOpen} 
        onOpenChange={setIsFormOpen} 
        onSubmit={handleRecordSubmit}
        isLoading={recordPayment.isPending}
      />
    </div>
  );
}

// Minimal missing icon import handled via React injection or explicit check
function CheckCircle2(props: any) {
  return (
    <svg 
      {...props}
      xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
    >
      <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"/><path d="m9 12 2 2 4-4"/>
    </svg>
  );
}
