'use client';

import { useState } from 'react';
import { usePayments } from '@/hooks/api/use-payments';
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Search, 
  Filter, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  DollarSign, 
  FileText,
  ArrowUpRight,
  ChevronDown
} from 'lucide-react';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { useDebounce } from '@/hooks/use-debounce';
import { PaymentForm } from '@/modules/payment/components/payment-form';

export default function AccountantPaymentsPage() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(searchQuery, 500);
  
  const { payments, pagination, isLoading, updatePaymentStatus, recordPayment } = usePayments({ 
    status: filterStatus || undefined,
    search: debouncedSearch || undefined,
    page
  });

  const handleVerify = async (id: string, status: 'PAID' | 'REJECTED') => {
    await updatePaymentStatus.mutateAsync({ id, status });
  };

  const handleRecordSubmit = async (data: any) => {
    await recordPayment.mutateAsync(data);
    setIsFormOpen(false);
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'paid':
      case 'completed':
        return 'text-emerald-500 border-emerald-500/20 bg-emerald-500/5';
      case 'pending':
        return 'text-amber-500 border-amber-500/20 bg-amber-500/5';
      case 'rejected':
      case 'failed':
        return 'text-red-500 border-red-500/20 bg-red-500/5';
      default:
        return 'text-muted-foreground border-white/5 bg-white/5';
    }
  };

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header Matrix */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="h-2 w-2 rounded-full bg-blue-500 animate-pulse" />
            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-blue-500/60">Institutional Ledger</span>
          </div>
          <h1 className="text-5xl font-black uppercase tracking-tighter italic leading-none">
            Signal <span className="text-blue-500 text-stroke">Nexus</span>
          </h1>
          <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground/50 mt-3 max-w-xl leading-relaxed">
            High-fidelity verification matrix for all institutional fiscal signals. Audit, verify, or neutralize transaction nodes in real-time.
          </p>
        </div>

        <div className="flex items-center gap-3 w-full lg:w-auto">
           <Button 
             onClick={() => setIsFormOpen(true)}
             className="h-14 px-6 rounded-2xl bg-blue-500 hover:bg-blue-600 text-black font-black uppercase tracking-widest transition-all shadow-xl shadow-blue-500/20"
           >
              Record Payment
           </Button>

           <div className="relative flex-1 lg:w-80">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/40" />
              <Input 
                placeholder="Audit Invoice or Transaction ID..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-14 pl-12 bg-white/5 border-white/10 rounded-2xl text-[11px] font-bold uppercase tracking-widest focus:ring-blue-500/20 focus:border-blue-500/50 transition-all"
              />
           </div>
           
           <DropdownMenu>
              <DropdownMenuTrigger asChild>
                 <Button className="h-14 px-6 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all gap-3">
                    <Filter className="h-4 w-4 text-blue-500" />
                    <span className="text-[10px] font-black uppercase tracking-widest">
                       {filterStatus || 'All Signals'}
                    </span>
                    <ChevronDown className="h-3 w-3 opacity-30" />
                 </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="bg-black border-white/10 p-2 rounded-xl min-w-[160px]">
                 <DropdownMenuItem onClick={() => setFilterStatus(null)} className="text-[9px] font-black uppercase tracking-widest focus:bg-blue-500 focus:text-white rounded-lg p-3">All Matrix Nodes</DropdownMenuItem>
                 <DropdownMenuItem onClick={() => setFilterStatus('PAID')} className="text-[9px] font-black uppercase tracking-widest focus:bg-emerald-500 focus:text-white rounded-lg p-3">Settled Flux (Paid)</DropdownMenuItem>
                 <DropdownMenuItem onClick={() => setFilterStatus('PENDING')} className="text-[9px] font-black uppercase tracking-widest focus:bg-amber-500 focus:text-white rounded-lg p-3">Active Signals (Pending)</DropdownMenuItem>
                 <DropdownMenuItem onClick={() => setFilterStatus('REJECTED')} className="text-[9px] font-black uppercase tracking-widest focus:bg-red-500 focus:text-white rounded-lg p-3">Neutralized (Rejected)</DropdownMenuItem>
              </DropdownMenuContent>
           </DropdownMenu>
        </div>
      </div>

      {/* Grid Ledger */}
      <div className="grid grid-cols-1 gap-6">
        {isLoading ? (
          Array(5).fill(0).map((_, i) => (
            <div key={i} className="h-32 bg-white/5 rounded-3xl animate-pulse" />
          ))
        ) : payments.length === 0 ? (
          <div className="py-40 text-center border-2 border-dashed border-white/5 rounded-[3rem] opacity-20">
             <FileText className="h-16 w-16 mx-auto mb-6" />
             <p className="text-[14px] font-black uppercase tracking-widest">No matching fiscal signals detected in the ledger</p>
          </div>
        ) : (
          payments.map((payment: any) => (
            <Card key={payment._id} className="bg-[#0a0a0a] border-white/5 rounded-[2.5rem] p-8 hover:border-blue-500/30 transition-all group relative overflow-hidden shadow-2xl">
               <div className="absolute top-0 right-0 p-40 -m-20 bg-blue-500/[0.02] blur-[100px] rounded-full pointer-events-none" />
               
               <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
                  <div className="flex items-center gap-6">
                     <div className={cn(
                       "h-16 w-16 rounded-[1.5rem] flex items-center justify-center border group-hover:scale-110 transition-transform",
                       getStatusColor(payment.status)
                     )}>
                        <DollarSign className="h-8 w-8" />
                     </div>
                     <div className="space-y-2">
                        <div className="flex items-center gap-3">
                           <span className="text-xl font-black uppercase tracking-tighter italic">
                              {(payment.student as any)?.user?.fullName || 'Identity Expunged'}
                           </span>
                           <Badge variant="outline" className={cn("text-[9px] font-black uppercase tracking-widest border", getStatusColor(payment.status))}>
                              {payment.status}
                           </Badge>
                        </div>
                        <div className="flex flex-wrap items-center gap-4">
                           <div className="flex items-center gap-2">
                              <span className="text-[10px] font-black text-muted-foreground/40 uppercase tracking-widest">Invoice:</span>
                              <span className="text-[10px] font-bold text-blue-500 uppercase tracking-widest">{payment.invoiceId}</span>
                           </div>
                           <div className="h-1 w-1 rounded-full bg-white/10" />
                           <div className="flex items-center gap-2">
                              <span className="text-[10px] font-black text-muted-foreground/40 uppercase tracking-widest">Method:</span>
                              <span className="text-[10px] font-bold text-white/60 uppercase tracking-widest">{payment.method}</span>
                           </div>
                           {payment.transactionId && (
                              <>
                                 <div className="h-1 w-1 rounded-full bg-white/10" />
                                 <div className="flex items-center gap-2">
                                    <span className="text-[10px] font-black text-muted-foreground/40 uppercase tracking-widest">TXID:</span>
                                    <span className="text-[10px] font-bold text-white/60 uppercase tracking-widest">{payment.transactionId}</span>
                                 </div>
                              </>
                           )}
                        </div>
                     </div>
                  </div>

                  <div className="flex items-center justify-between lg:justify-end gap-10 border-t lg:border-t-0 border-white/5 pt-6 lg:pt-0">
                     <div className="flex flex-col items-end">
                        <span className="text-3xl font-black italic tracking-tighter text-white">৳{payment.amount}</span>
                        <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/30">
                           {payment.createdAt ? format(new Date(payment.createdAt), 'MMM dd, yyyy • HH:mm') : 'Chronology Unknown'}
                        </span>
                     </div>

                     <div className="flex items-center gap-3">
                        {payment.status.toLowerCase() === 'pending' ? (
                           <>
                              <Button 
                                className="h-12 px-6 rounded-xl bg-emerald-500 text-black font-black uppercase tracking-widest hover:bg-emerald-600 shadow-lg shadow-emerald-500/20 active:scale-95 transition-all"
                                onClick={() => handleVerify(payment._id, 'PAID')}
                              >
                                 <CheckCircle2 className="mr-2 h-4 w-4" /> Verify Signal
                              </Button>
                              <Button 
                                variant="ghost"
                                className="h-12 px-6 rounded-xl bg-white/5 text-red-500 font-black uppercase tracking-widest hover:bg-red-500 hover:text-white active:scale-95 transition-all"
                                onClick={() => handleVerify(payment._id, 'REJECTED')}
                              >
                                 <XCircle className="mr-2 h-4 w-4" /> Neutralize
                              </Button>
                           </>
                        ) : (
                           <Button 
                             variant="ghost" 
                             className="h-12 px-6 rounded-xl bg-white/5 text-muted-foreground hover:text-white transition-all gap-2"
                             onClick={() => window.open(payment.receiptUrl, '_blank')}
                             disabled={!payment.receiptUrl}
                           >
                              <ArrowUpRight className="h-4 w-4" /> Audit Evidence
                           </Button>
                        )}
                     </div>
                  </div>
               </div>
            </Card>
          ))
        )}
      </div>

      {/* Tactical Pagination HUD */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 pt-10 border-t border-white/5">
          <div className="flex items-center gap-4 text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground/30 bg-white/5 px-6 py-3 rounded-full border border-white/5">
            Ledger Sector <span className="text-blue-500">{pagination.page}</span> / {pagination.totalPages} 
            <span className="mx-3 opacity-20">|</span> 
            Total Signals: <span className="text-blue-500">{pagination.total}</span>
          </div>
          
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={pagination.page === 1}
              className="h-14 px-8 rounded-2xl bg-white/5 border border-white/10 hover:bg-blue-500/10 hover:text-blue-500 disabled:opacity-20 text-[10px] font-black uppercase tracking-widest transition-all"
            >
              Previous Sector
            </Button>
            
            <div className="flex items-center gap-2">
              {[...Array(pagination.totalPages)].map((_, i) => {
                const p = i + 1;
                if (p === 1 || p === pagination.totalPages || (p >= pagination.page - 1 && p <= pagination.page + 1)) {
                  return (
                    <Button
                      key={p}
                      variant="ghost"
                      onClick={() => setPage(p)}
                      className={cn(
                        "h-14 w-14 rounded-2xl text-[10px] font-black transition-all",
                        pagination.page === p 
                          ? "bg-blue-500 text-white shadow-2xl shadow-blue-500/20" 
                          : "hover:bg-white/5 text-muted-foreground"
                      )}
                    >
                      {p}
                    </Button>
                  );
                }
                if (p === 2 || p === pagination.totalPages - 1) {
                  return <span key={p} className="text-muted-foreground/20">...</span>;
                }
                return null;
              })}
            </div>

            <Button
              variant="ghost"
              onClick={() => setPage(p => Math.min(pagination.totalPages, p + 1))}
              disabled={pagination.page === pagination.totalPages}
              className="h-14 px-8 rounded-2xl bg-white/5 border border-white/10 hover:bg-blue-500/10 hover:text-blue-500 disabled:opacity-20 text-[10px] font-black uppercase tracking-widest transition-all"
            >
              Next Sector
            </Button>
          </div>
        </div>
      )}

      <PaymentForm 
        open={isFormOpen} 
        onOpenChange={setIsFormOpen} 
        onSubmit={handleRecordSubmit}
        isLoading={recordPayment.isPending}
      />
    </div>
  );
}
