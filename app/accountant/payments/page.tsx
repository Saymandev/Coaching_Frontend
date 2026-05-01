'use client';

import { useState } from 'react';
import { usePayments, usePaymentStats, usePaymentTrends, useDefaulters } from '@/hooks/api/use-payments';
import { useDebounce } from '@/hooks/use-debounce';
import { PaymentTable } from '@/modules/payment/components/payment-table';
import { PaymentForm } from '@/modules/payment/components/payment-form';
import { RevenueChart } from '@/modules/payment/components/revenue-chart';
import { DefaultersModal } from '@/modules/payment/components/defaulters-modal';
import { PaymentService } from '@/services/payment-service';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { MatrixFilter, FilterField } from '@/components/shared/matrix-filter';
import { MatrixPagination } from '@/components/shared/matrix-pagination';
import { CreditCard, TrendingUp, Users, AlertCircle, Calendar, Wallet, ShieldAlert, CheckCircle2 } from 'lucide-react';

export default function AccountantPaymentsPage() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDefaultersOpen, setIsDefaultersOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [methodFilter, setMethodFilter] = useState('all');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(searchTerm, 500);
  const { toast } = useToast();

  const { payments, pagination, isLoading, recordPayment, updatePaymentStatus } = usePayments({ 
    page,
    limit: 10,
    search: debouncedSearch,
    status: statusFilter === 'all' ? undefined : statusFilter,
    method: methodFilter === 'all' ? undefined : methodFilter,
    startDate: fromDate || undefined,
    endDate: toDate || undefined
  });
  
  const { data: stats, isLoading: isStatsLoading } = usePaymentStats();
  const { data: trends, isLoading: isTrendsLoading } = usePaymentTrends();
  const { data: defaulters, isLoading: isDefaultersLoading } = useDefaulters();

  const paymentFilterFields: FilterField[] = [
    {
      id: 'status',
      label: 'Transaction Status',
      type: 'select',
      icon: AlertCircle,
      options: [
        { label: 'Completed', value: 'completed' },
        { label: 'Pending', value: 'pending' },
        { label: 'Failed', value: 'failed' }
      ]
    },
    {
      id: 'method',
      label: 'Payment Method',
      type: 'select',
      icon: Wallet,
      options: [
        { label: 'Bkash', value: 'bkash' },
        { label: 'Nagad', value: 'nagad' },
        { label: 'Rocket', value: 'rocket' },
        { label: 'Bank Transfer', value: 'bank' },
        { label: 'Cash', value: 'cash' }
      ]
    },
    {
      id: 'startDate',
      label: 'From Date',
      type: 'date',
      icon: Calendar
    },
    {
      id: 'endDate',
      label: 'To Date',
      type: 'date',
      icon: Calendar
    }
  ];

  const handleFilterChange = (newFilters: Record<string, any>) => {
    if (newFilters.search !== undefined) setSearchTerm(newFilters.search);
    if (newFilters.status !== undefined) setStatusFilter(newFilters.status);
    if (newFilters.method !== undefined) setMethodFilter(newFilters.method);
    if (newFilters.startDate !== undefined) setFromDate(newFilters.startDate);
    if (newFilters.endDate !== undefined) setToDate(newFilters.endDate);
    setPage(1);
  };

  const handleRecordSubmit = async (data: any) => {
    await recordPayment.mutateAsync(data);
    setIsFormOpen(false);
  };

  const handleStatusUpdate = async (id: string, status: string) => {
    await updatePaymentStatus.mutateAsync({ id, status });
  };

  const handleDownloadInvoice = async (id: string) => {
    try {
      await PaymentService.downloadInvoice(id);
      toast({
        title: "Download Initiated",
        description: "Your invoice PDF is being generated.",
      });
    } catch (error) {
      toast({
        title: "Download Failed",
        description: "Failed to generate invoice PDF.",
        variant: "destructive"
      });
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-b border-white/5 pb-8">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="h-2 w-2 rounded-full bg-blue-500 animate-pulse" />
            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-blue-500/60">Institutional Ledger</span>
          </div>
          <h1 className="text-3xl md:text-5xl font-black uppercase tracking-tighter italic leading-none">
            Signal <span className="text-blue-500 text-stroke">Nexus</span>
          </h1>
          <p className="text-[10px] md:text-xs font-bold uppercase tracking-widest text-muted-foreground/50 mt-3 max-w-xl leading-relaxed">
            High-fidelity verification matrix for all institutional fiscal signals. Audit, verify, or neutralize transaction nodes in real-time.
          </p>
        </div>
        <div className="flex flex-col xs:flex-row gap-3 w-full md:w-auto">
          <Button 
            onClick={() => setIsDefaultersOpen(true)}
            variant="outline"
            className="h-12 md:h-14 px-6 md:px-8 rounded-xl md:rounded-2xl border-red-500/20 bg-red-500/10 text-red-500 text-[10px] md:text-[11px] font-black uppercase tracking-[0.3em] transition-all hover:bg-red-500 hover:text-black hover:border-red-500 w-full xs:w-auto shadow-xl shadow-red-500/5"
          >
            <ShieldAlert className="mr-2 h-4 w-4" /> Defaulters
          </Button>
          <Button 
            onClick={() => setIsFormOpen(true)}
            className="h-12 md:h-14 px-6 md:px-8 rounded-xl md:rounded-2xl bg-blue-500 hover:bg-blue-600 text-black text-[10px] md:text-[11px] font-black uppercase tracking-[0.3em] transition-all shadow-xl shadow-blue-500/20 w-full xs:w-auto"
          >
            <CreditCard className="mr-2 h-4 w-4" /> Record Payment
          </Button>
        </div>
      </div>

      {/* Financial Health Matrix */}
      <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Revenue', value: stats?.totalRevenue, icon: TrendingUp, color: 'text-blue-500' },
          { label: 'Pending', value: stats?.pendingCount, icon: AlertCircle, color: 'text-amber-500' },
          { label: 'Completed', value: stats?.completedCount, icon: CheckCircle2, color: 'text-emerald-500' },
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

      {/* Revenue Trends Chart */}
      <RevenueChart data={trends} isLoading={isTrendsLoading} />

      {/* Financial Search HUD */}
      <MatrixFilter 
        fields={paymentFilterFields}
        onFilterChange={handleFilterChange}
        initialFilters={{
          search: searchTerm,
          status: statusFilter,
          method: methodFilter,
          startDate: fromDate,
          endDate: toDate
        }}
        placeholder="SCAN FISCAL SIGNALS..."
      />

      <PaymentTable 
        payments={payments} 
        isLoading={isLoading} 
        onUpdateStatus={handleStatusUpdate} 
        onDownloadInvoice={handleDownloadInvoice}
      />

      <MatrixPagination 
        page={pagination?.page || 1}
        totalPages={pagination?.totalPages || 1}
        total={pagination?.total || 0}
        onPageChange={setPage}
        label="Signals"
      />

      <PaymentForm 
        open={isFormOpen} 
        onOpenChange={setIsFormOpen} 
        onSubmit={handleRecordSubmit}
        isLoading={recordPayment.isPending}
      />

      <DefaultersModal 
        open={isDefaultersOpen}
        onOpenChange={setIsDefaultersOpen}
        defaulters={defaulters}
        isLoading={isDefaultersLoading}
      />
    </div>
  );
}
