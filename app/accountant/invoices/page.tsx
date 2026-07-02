'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { usePayments } from '@/hooks/api/use-payments';
import { PaymentService } from '@/services/payment-service';
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  FileText, 
  Download, 
  Printer,
  ChevronRight
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { MatrixFilter } from '@/components/shared/matrix-filter';
import { MatrixPagination } from '@/components/shared/matrix-pagination';
import { FilterField } from '@/components/shared/matrix-filter';
import { AlertCircle, Wallet, Calendar } from 'lucide-react';

export default function AccountantInvoicesPage() {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [methodFilter, setMethodFilter] = useState('');
  const [fromDate, setFromDate] = useState<Date | undefined>();
  const [toDate, setToDate] = useState<Date | undefined>();

  const { payments, pagination, isLoading } = usePayments({
    page,
    limit: 10,
    search: searchTerm || undefined,
    status: statusFilter || undefined,
    method: methodFilter || undefined,
    startDate: fromDate?.toISOString(),
    endDate: toDate?.toISOString(),
  });

  const invoiceFilterFields: FilterField[] = [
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

  const handleFilterChange = useCallback((filters: any) => {
    setSearchTerm(filters.search || '');
    setStatusFilter(filters.status || '');
    setMethodFilter(filters.method || '');
    setFromDate(filters.startDate);
    setToDate(filters.endDate);
    setPage(1);
  }, []);

  const handleDownloadInvoice = async (invoiceId: string) => {
    try {
      await PaymentService.downloadInvoice(invoiceId);
    } catch (error) {
      console.error('Failed to download invoice:', error);
    }
  };

  const handlePrint = (paymentId: string) => {
    router.push(`/accountant/invoices/${paymentId}`);
  };

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Strategic Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-indigo-500">
             <FileText className="h-4 w-4" />
             <span className="text-[10px] font-black uppercase tracking-[0.3em]">Fiscal Documentation Nexus</span>
          </div>
          <h1 className="text-5xl font-black uppercase tracking-tighter italic leading-none">
            Invoicing <span className="text-indigo-500 text-stroke">Nexus</span>
          </h1>
          <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground/50 max-w-xl leading-relaxed">
            High-fidelity ledger for institutional fiscal documentation. Audit, export, and verify situational invoice nodes in real-time.
          </p>
        </div>
      </div>

      {/* Financial Search HUD */}
      <MatrixFilter 
        fields={invoiceFilterFields}
        onFilterChange={handleFilterChange}
        initialFilters={{
          search: searchTerm,
          status: statusFilter,
          method: methodFilter,
          startDate: fromDate,
          endDate: toDate
        }}
        placeholder="SCAN FISCAL NODES..."
      />

      {/* Invoice Grid */}
      <div className="grid grid-cols-1 gap-6">
        {isLoading ? (
          Array(5).fill(0).map((_, i) => (
            <div key={i} className="h-28 bg-muted/50 rounded-3xl animate-pulse" />
          ))
        ) : payments.length === 0 ? (
          <div className="py-40 text-center border-2 border-dashed border-border/50 rounded-[3rem] opacity-20">
             <FileText className="h-16 w-16 mx-auto mb-6" />
             <p className="text-[14px] font-black uppercase tracking-widest">No situational invoice nodes detected</p>
          </div>
        ) : (
          payments.map((invoice: any) => (
            <Card key={invoice._id} className="bg-card border-border/50 rounded-[2.5rem] p-8 hover:border-indigo-500/30 transition-all group relative overflow-hidden">
               <div className="absolute top-0 right-0 p-40 -m-20 bg-indigo-500/[0.02] blur-[100px] rounded-full pointer-events-none" />
               
               <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
                  <div className="flex items-center gap-6">
                     <div className="h-14 w-14 rounded-2xl bg-muted/50 border border-border flex items-center justify-center group-hover:scale-110 transition-transform">
                        <FileText className="h-6 w-6 text-indigo-500" />
                     </div>
                     <div className="space-y-2">
                        <div className="flex items-center gap-3">
                           <span className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">#{invoice.invoiceId}</span>
                           <Badge variant="outline" className={cn(
                             "text-[8px] font-black uppercase tracking-widest px-2 py-0.5",
                             (invoice.status === 'completed' || invoice.status === 'PAID') 
                               ? "text-brand-500 border-brand-500/20 bg-brand-500/5" 
                               : "text-amber-500 border-amber-500/20 bg-amber-500/5"
                           )}>
                              {invoice.status}
                           </Badge>
                        </div>
                        <h3 className="text-xl font-black uppercase tracking-tighter italic">
                           {invoice.student?.user?.fullName || 'Student Profile'}
                        </h3>
                     </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-10">
                     <div className="flex flex-col items-start lg:items-end">
                        <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/30">Issued Date</span>
                        <span className="text-[11px] font-bold text-muted-foreground">
                           {invoice.createdAt ? format(new Date(invoice.createdAt), 'MMM dd, yyyy') : 'Unknown'}
                        </span>
                     </div>
                     
                     <div className="h-8 w-px bg-muted/50 hidden lg:block" />

                     <div className="flex flex-col items-start lg:items-end">
                        <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/30">Final Settlement</span>
                        <span className="text-2xl font-black italic tracking-tighter text-foreground">৳{invoice.finalAmount || invoice.amount}</span>
                        {invoice.discountAmount > 0 && (
                           <span className="text-[9px] font-bold text-amber-500/80">
                              Discount: ৳{invoice.discountAmount}
                              {invoice.coupon?.code && ` (${invoice.coupon.code})`}
                           </span>
                        )}
                     </div>

                     <div className="flex items-center gap-2">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => handlePrint(invoice._id)}
                          className="h-12 w-12 rounded-xl bg-muted/50 hover:bg-indigo-500 hover:text-black transition-all"
                          title="Print Web Invoice"
                        >
                           <Printer className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => handleDownloadInvoice(invoice._id)}
                          className="h-12 w-12 rounded-xl bg-muted/50 hover:bg-muted transition-all"
                          title="Download PDF"
                        >
                           <Download className="h-4 w-4" />
                        </Button>
                        <Button 
                          onClick={() => handlePrint(invoice._id)}
                          className="h-12 px-6 rounded-xl bg-muted/50 text-foreground font-black uppercase tracking-widest hover:bg-muted transition-all gap-2"
                        >
                           Audit <ChevronRight className="h-3 w-3" />
                        </Button>
                     </div>
                  </div>
               </div>
            </Card>
          ))
        )}
      </div>

      <MatrixPagination 
        page={pagination?.page || 1}
        totalPages={pagination?.totalPages || 1}
        total={pagination?.total || 0}
        onPageChange={setPage}
        label="Invoices"
      />
    </div>
  );
}
