'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePayments, usePaymentStats, usePaymentTrends, useDefaulters } from '@/hooks/api/use-payments';
import { useDebounce } from '@/hooks/use-debounce';
import { PaymentTable } from '@/modules/payment/components/payment-table';
import { PaymentForm } from '@/modules/payment/components/payment-form';
import type { DuePaymentSelection } from '@/modules/payment/components/payment-form';
import { RevenueChart } from '@/modules/payment/components/revenue-chart';
import { DefaultersModal } from '@/modules/payment/components/defaulters-modal';
import { PaymentService } from '@/services/payment-service';
import { useToast } from '@/hooks/use-toast';
import { useQuery } from '@tanstack/react-query';
import { StudentService } from '@/services/student-service';
import { EnrollmentService } from '@/services/enrollment-service';
import { Input } from '@/components/ui/input';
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
  const [rollSearch, setRollSearch] = useState('');
  const [selectedDueStudent, setSelectedDueStudent] = useState<{ _id: string; name: string; roll: string } | null>(null);
  const [duePaymentSelection, setDuePaymentSelection] = useState<DuePaymentSelection | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [methodFilter, setMethodFilter] = useState('all');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(searchTerm, 500);
  const debouncedRollSearch = useDebounce(rollSearch.trim(), 350);
  const { data: rollResults, isLoading: isSearchingRoll } = useQuery({
    queryKey: ['students', 'roll-lookup', debouncedRollSearch],
    queryFn: () => StudentService.getAll({ search: debouncedRollSearch, limit: 8, page: 1 }),
    enabled: debouncedRollSearch.length > 0,
  });
  const rollMatches = rollResults?.data || [];
  const { data: dueEnrollmentResults, isLoading: isLoadingEnrollments } = useQuery({
    queryKey: ['enrollments', 'due-lookup', selectedDueStudent?._id],
    queryFn: () => EnrollmentService.getAll({ student: selectedDueStudent?._id, limit: 100 }),
    enabled: !!selectedDueStudent,
  });
  const studentEnrollments = dueEnrollmentResults?.data || [];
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
        title: "Receipt download started",
        description: "Your PDF receipt is being prepared.",
      });
    } catch (error) {
      toast({
        title: "Could not download receipt",
        description: "Please try again.",
        variant: "destructive"
      });
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b border-border/50 pb-8">
        <div>
          <h1 className="text-3xl md:text-5xl font-black uppercase tracking-tighter italic">
            Payments <span className="text-brand-500">& Dues</span>
          </h1>
          <p className="text-[10px] md:text-xs font-bold uppercase tracking-widest text-muted-foreground/60 mt-1">
            Collect course fees, track outstanding balances, and review payments.
          </p>
        </div>
        <div className="flex flex-col xs:flex-row gap-3 w-full md:w-auto">
          <Button onClick={() => { setDuePaymentSelection(null); setIsFormOpen(true); }} className="h-12 md:h-14 px-6 rounded-xl md:rounded-2xl bg-brand-500 hover:bg-brand-600 text-black font-bold w-full md:w-auto">
            <CreditCard className="mr-2 h-4 w-4" /> Record Payment
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button 
                className="h-12 md:h-14 px-6 md:px-8 rounded-xl md:rounded-2xl bg-brand-500 hover:bg-brand-600 text-black text-[10px] md:text-[11px] font-black uppercase tracking-[0.3em] transition-all shadow-xl shadow-brand-500/20 w-full md:w-auto flex items-center justify-center gap-2"
              >
                <Zap className="h-4 w-4" /> More <ChevronDown className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64 bg-card border-border rounded-2xl p-2 shadow-2xl animate-in slide-in-from-top-2 duration-300">
              <DropdownMenuItem 
                onClick={() => setIsDefaultersOpen(true)}
                className="flex items-center gap-3 p-4 rounded-xl cursor-pointer hover:bg-red-500/10 focus:bg-red-500/10 transition-colors group"
              >
                <div className="h-10 w-10 rounded-lg bg-red-500/10 flex items-center justify-center group-hover:bg-red-500 group-hover:text-white transition-all text-red-500">
                  <ShieldAlert className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-red-500">Outstanding balances</p>
                  <p className="text-[8px] font-bold text-muted-foreground uppercase tracking-tight">View students with overdue fees</p>
                </div>
              </DropdownMenuItem>

              <DropdownMenuSeparator className="bg-muted/50 mx-2 my-1" />

              <DropdownMenuItem asChild>
                <Link 
                  href="/admin/payments/coupons"
                  className="flex items-center gap-3 p-4 rounded-xl cursor-pointer hover:bg-muted/50 focus:bg-muted/50 transition-colors group"
                >
                  <div className="h-10 w-10 rounded-lg bg-muted/50 flex items-center justify-center group-hover:bg-muted transition-all text-muted-foreground/50 group-hover:text-foreground">
                    <Ticket className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-foreground/80">Coupons</p>
                    <p className="text-[8px] font-bold text-muted-foreground uppercase tracking-tight">Manage discount codes</p>
                  </div>
                </Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <Card className="space-y-4 rounded-2xl border-brand-500/20 bg-brand-500/[0.04] p-4 sm:p-6">
        <div className="flex items-start gap-3">
          <Search className="mt-0.5 h-5 w-5 text-brand-500" />
          <div>
            <h2 className="text-lg font-bold">Collect a due payment</h2>
            <p className="text-xs text-muted-foreground">Search by OMR roll, student ID, or name. Then choose the unpaid batch.</p>
          </div>
        </div>
        <div className="relative max-w-xl">
          <Search className="absolute left-3 top-3.5 h-4 w-4 text-muted-foreground" />
          <Input aria-label="Search student roll" value={rollSearch} onChange={(event) => {
            setRollSearch(event.target.value);
            setSelectedDueStudent(null);
          }} placeholder="Enter OMR roll or student ID" className="h-11 bg-background pl-10" />
        </div>
        {debouncedRollSearch.length > 0 && !selectedDueStudent && (
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {isSearchingRoll ? <p className="text-sm text-muted-foreground">Searching students…</p> : (rollMatches || []).length === 0 ? (
              <p className="text-sm text-muted-foreground">No students found. Check the roll number and try again.</p>
            ) : (rollMatches || []).map((student) => (
              <button type="button" key={student._id} onClick={() => {
                setSelectedDueStudent({ _id: student._id, name: student.user?.fullName || 'Student', roll: student.omrRoll || student.studentId || '' });
              }} className="rounded-xl border border-border bg-background p-3 text-left transition hover:border-brand-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-500">
                <span className="block text-sm font-semibold">{student.user?.fullName || 'Student'}</span>
                <span className="text-xs text-muted-foreground">Roll: {student.omrRoll || student.studentId || '—'}</span>
              </button>
            ))}
          </div>
        )}
        {selectedDueStudent && (
          <div className="space-y-3 rounded-xl border border-border bg-background p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div><p className="font-semibold">{selectedDueStudent.name}</p><p className="text-xs text-muted-foreground">Roll: {selectedDueStudent.roll || '—'}</p></div>
              <Button size="sm" variant="outline" onClick={() => setSelectedDueStudent(null)}>Change student</Button>
            </div>
            {isLoadingEnrollments ? <p className="text-sm text-muted-foreground">Loading balances…</p> : (
              (studentEnrollments || []).filter((enrollment) => enrollment.balanceAmount > 0 && !['CANCELLED', 'BLOCKED'].includes(enrollment.status)).length === 0
                ? <p className="text-sm text-emerald-600">This student has no outstanding balance.</p>
                : <div className="grid gap-3 sm:grid-cols-2">
                    {(studentEnrollments || []).filter((enrollment) => enrollment.balanceAmount > 0 && !['CANCELLED', 'BLOCKED'].includes(enrollment.status)).map((enrollment) => (
                      <div key={enrollment._id} className="flex flex-col gap-3 rounded-xl border border-border p-3">
                        <div><p className="text-sm font-semibold">{enrollment.batch?.course?.title || 'Course'} — {enrollment.batch?.name || 'Batch'}</p><p className="mt-1 text-xs text-muted-foreground">Fee: ৳{enrollment.totalAmount.toLocaleString()} · Paid: ৳{enrollment.paidAmount.toLocaleString()}</p></div>
                        <div className="flex items-center justify-between gap-2"><span className="font-bold text-amber-600">Due: ৳{enrollment.balanceAmount.toLocaleString()}</span>
                          <Button size="sm" onClick={() => {
                            setDuePaymentSelection({ studentId: selectedDueStudent._id, studentName: selectedDueStudent.name, enrollmentId: enrollment._id, batchId: enrollment.batch._id, dueAmount: enrollment.balanceAmount });
                            setIsFormOpen(true);
                          }}>Collect due</Button>
                        </div>
                      </div>
                    ))}
                  </div>
            )}
          </div>
        )}
      </Card>

      {/* Financial Health Matrix */}
      <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Revenue', value: stats?.totalRevenue, icon: TrendingUp, color: 'text-brand-500' },
          { label: 'Pending', value: stats?.pendingCount, icon: AlertCircle, color: 'text-amber-500' },
          { label: 'Completed', value: stats?.completedCount, icon: CheckCircle2, color: 'text-blue-500' },
          { label: 'Unique Payers', value: stats?.uniqueStudents, icon: Users, color: 'text-purple-500' },
        ].map((stat, i) => (
          <Card key={i} className="bg-muted/50 border-border/50 p-4 md:p-6 rounded-xl md:rounded-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-3 md:p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              {stat.icon && <stat.icon className="h-10 w-10 md:h-12 md:w-12" />}
            </div>
            <p className="text-[9px] md:text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">{stat.label}</p>
            {isStatsLoading ? (
              <Skeleton className="h-6 md:h-8 w-20 md:w-24 bg-muted/50" />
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

      {/* Financial Search */}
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
         placeholder="Search by roll, student name, or receipt number"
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
         onOpenChange={(open) => { setIsFormOpen(open); if (!open) setDuePaymentSelection(null); }}
         initialSelection={duePaymentSelection}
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
