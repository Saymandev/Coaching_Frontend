'use client';

import { useState } from 'react';
import Link from 'next/link';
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
import { CreditCard, TrendingUp, Users, AlertCircle, Search, Ticket, Wallet, Calendar, Banknote, ShieldAlert, ChevronDown, Zap } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";

export default function PaymentsPage() {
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
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button 
                className="h-12 md:h-14 px-6 md:px-8 rounded-xl md:rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-black text-[10px] md:text-[11px] font-black uppercase tracking-[0.3em] transition-all shadow-xl shadow-emerald-500/20 w-full md:w-auto flex items-center justify-center gap-2"
              >
                <Zap className="h-4 w-4 fill-current" /> Tactical Operations <ChevronDown className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64 bg-[#0a0a0a] border-white/10 rounded-2xl p-2 shadow-2xl animate-in slide-in-from-top-2 duration-300">
              <DropdownMenuItem 
                onClick={() => setIsFormOpen(true)}
                className="flex items-center gap-3 p-4 rounded-xl cursor-pointer hover:bg-emerald-500/10 focus:bg-emerald-500/10 transition-colors group"
              >
                <div className="h-10 w-10 rounded-lg bg-emerald-500/10 flex items-center justify-center group-hover:bg-emerald-500 group-hover:text-black transition-all">
                  <CreditCard className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-emerald-500">Record Entry</p>
                  <p className="text-[8px] font-bold text-muted-foreground uppercase tracking-tight">Inject manual transaction</p>
                </div>
              </DropdownMenuItem>
              
              <DropdownMenuItem 
                onClick={() => setIsDefaultersOpen(true)}
                className="flex items-center gap-3 p-4 rounded-xl cursor-pointer hover:bg-red-500/10 focus:bg-red-500/10 transition-colors group"
              >
                <div className="h-10 w-10 rounded-lg bg-red-500/10 flex items-center justify-center group-hover:bg-red-500 group-hover:text-white transition-all text-red-500">
                  <ShieldAlert className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-red-500">Defaulters List</p>
                  <p className="text-[8px] font-bold text-muted-foreground uppercase tracking-tight">Scan overdue accounts</p>
                </div>
              </DropdownMenuItem>

              <DropdownMenuSeparator className="bg-white/5 mx-2 my-1" />

              <DropdownMenuItem asChild>
                <Link 
                  href="/admin/payments/coupons"
                  className="flex items-center gap-3 p-4 rounded-xl cursor-pointer hover:bg-white/5 focus:bg-white/5 transition-colors group"
                >
                  <div className="h-10 w-10 rounded-lg bg-white/5 flex items-center justify-center group-hover:bg-white/10 transition-all text-white/40 group-hover:text-white">
                    <Ticket className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-white/80">Coupon Matrix</p>
                    <p className="text-[8px] font-bold text-muted-foreground uppercase tracking-tight">Manage discount codes</p>
                  </div>
                </Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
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
        placeholder="SCAN FINANCIAL LEDGER..."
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
        label="Transactions"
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
