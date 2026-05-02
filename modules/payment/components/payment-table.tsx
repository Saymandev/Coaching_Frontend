'use client';

import { useState } from 'react';
import { Payment } from '@/types/payment';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, ExternalLink, CheckCircle2, XCircle, Clock, Eye, RotateCcw, Download } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { PaymentDetailsModal } from './payment-details-modal';

interface PaymentTableProps {
  payments: Payment[];
  isLoading: boolean;
  onUpdateStatus: (id: string, status: string) => void;
  onDownloadInvoice?: (id: string) => void;
}

export function PaymentTable({ payments, isLoading, onUpdateStatus, onDownloadInvoice }: PaymentTableProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [refundConfirmId, setRefundConfirmId] = useState<string | null>(null);

  const handleShowDetails = (payment: Payment) => {
    setSelectedPayment(payment);
    setIsDetailsOpen(true);
  };

  const handleRefund = (paymentId: string) => {
    onUpdateStatus(paymentId, 'refunded');
    setRefundConfirmId(null);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle2 className="h-3 w-3 mr-1 text-emerald-500" />;
      case 'pending': return (
        <div className="flex items-center">
          <Clock className="h-3 w-3 mr-1 text-amber-500" />
          <span className="relative flex h-1.5 w-1.5 mr-1.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-amber-500"></span>
          </span>
        </div>
      );
      case 'refunded': return <RotateCcw className="h-3 w-3 mr-1 text-orange-500" />;
      case 'rejected':
      case 'failed': return <XCircle className="h-3 w-3 mr-1 text-red-500" />;
      default: return null;
    }
  };

  const getStatusStyles = (status: string) => {
    switch (status) {
      case 'completed': return 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20';
      case 'pending': return 'text-amber-400 bg-amber-400/10 border-amber-400/20';
      case 'refunded': return 'text-orange-400 bg-orange-400/10 border-orange-400/20';
      case 'rejected':
      case 'failed': return 'text-red-400 bg-red-400/10 border-red-400/20';
      default: return 'text-muted-foreground bg-white/5 border-white/10';
    }
  };

  const filteredPayments = payments.filter((payment) => {
    const searchStr = searchTerm.toLowerCase();
    return (
      payment.invoiceId?.toLowerCase().includes(searchStr) ||
      payment.student?.user?.fullName?.toLowerCase().includes(searchStr) ||
      payment.transactionId?.toLowerCase().includes(searchStr)
    );
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 w-full md:max-w-sm">
        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="SCAN LEDGER..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 bg-white/[0.03] border-white/10 focus:border-emerald-500/50 transition-all rounded-xl text-[10px] font-black tracking-widest uppercase h-11"
          />
        </div>
      </div>

      <div className="rounded-[var(--radius-xl)] border border-white/5 bg-white/[0.01] overflow-x-auto no-scrollbar">
        <Table className="min-w-[900px] md:min-w-full">
          <TableHeader className="bg-black/40">
            <TableRow className="border-white/5 hover:bg-transparent">
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-emerald-500 h-12">Identification</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-emerald-500 h-12 hidden sm:table-cell">Personnel Node</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-emerald-500 h-12 hidden md:table-cell">Valuation</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-emerald-500 h-12 hidden lg:table-cell">Protocol</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-emerald-500 h-12 hidden xs:table-cell">Status</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-emerald-500 h-12 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i} className="border-white/5">
                  <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                  <TableCell className="hidden sm:table-cell"><Skeleton className="h-4 w-40" /></TableCell>
                  <TableCell className="hidden md:table-cell"><Skeleton className="h-4 w-20" /></TableCell>
                  <TableCell className="hidden lg:table-cell"><Skeleton className="h-4 w-32" /></TableCell>
                  <TableCell className="hidden xs:table-cell"><Skeleton className="h-6 w-20" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-16 ml-auto" /></TableCell>
                </TableRow>
              ))
            ) : filteredPayments.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-32 text-center">
                  <span className="text-xs font-black uppercase tracking-widest text-muted-foreground/50">Ledger Empty</span>
                </TableCell>
              </TableRow>
            ) : (
              filteredPayments.map((payment) => (
                <TableRow 
                  key={payment._id} 
                  className={cn(
                    "border-white/5 hover:bg-white/[0.02] transition-colors group cursor-pointer relative",
                    payment.status === 'pending' && "bg-amber-500/[0.02] border-l-2 border-l-amber-500/50 shadow-[inset_4px_0_12px_-4px_rgba(245,158,11,0.1)]"
                  )}
                  onClick={() => handleShowDetails(payment)}
                >
                  <TableCell className="py-4 md:py-5">
                    <div className="flex flex-col">
                      <span className="font-mono text-[10px] md:text-xs font-black tracking-tighter text-emerald-500">{payment.invoiceId}</span>
                      <span className="text-[8px] md:text-[9px] text-muted-foreground uppercase font-bold">{new Date(payment.createdAt).toLocaleDateString()}</span>
                    </div>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell py-4 md:py-5">
                    <div className="flex flex-col overflow-hidden">
                      <span className="font-black uppercase tracking-tight text-[11px] md:text-sm truncate">{payment.student?.user?.fullName}</span>
                      <span className="text-[9px] md:text-[10px] text-muted-foreground line-clamp-1 uppercase font-medium">{payment.item.title || payment.item.name}</span>
                    </div>
                  </TableCell>
                  <TableCell className="hidden md:table-cell py-4 md:py-5">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs md:text-sm font-black">৳{payment.finalAmount.toLocaleString()}</span>
                        {payment.coupon && (
                          <Badge variant="outline" className="text-[7px] font-black uppercase tracking-widest border-emerald-500/30 text-emerald-400 bg-emerald-500/10 px-1 py-0 h-4">
                            {payment.coupon.code}
                          </Badge>
                        )}
                      </div>
                      {payment.discountAmount > 0 && (
                        <span className="text-[8px] md:text-[9px] text-red-400 font-bold italic line-through opacity-60">৳{payment.amount.toLocaleString()}</span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="hidden lg:table-cell py-4 md:py-5">
                    <div className="flex flex-col overflow-hidden">
                      <span className="text-[9px] md:text-[10px] font-black uppercase tracking-widest">{payment.method}</span>
                      <span className="font-mono text-[8px] md:text-[9px] text-muted-foreground truncate max-w-[120px]">{payment.transactionId || 'NO TRACE'}</span>
                    </div>
                  </TableCell>
                  <TableCell className="hidden xs:table-cell py-4 md:py-5">
                    <Badge variant="outline" className={`text-[8px] md:text-[9px] uppercase tracking-widest px-1 py-0 border-white/10 ${getStatusStyles(payment.status)}`}>
                      <span className="flex items-center">
                        {getStatusIcon(payment.status)}
                        {payment.status}
                      </span>
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right py-4 md:py-5" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center justify-end gap-1 md:gap-2">
                       <Button 
                         variant="ghost" 
                         size="icon" 
                         onClick={() => handleShowDetails(payment)}
                         className="h-8 w-8 hover:bg-emerald-500/10 hover:text-emerald-500 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity"
                         title="View Dossier"
                       >
                          <Eye className="h-4 w-4" />
                       </Button>
                       {payment.status === 'pending' && (
                         <>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              onClick={() => onUpdateStatus(payment._id, 'completed')}
                              className="h-8 w-8 hover:bg-emerald-500/10 hover:text-emerald-500 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity"
                              title="Verify"
                            >
                              <CheckCircle2 className="h-4 w-4" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              onClick={() => onUpdateStatus(payment._id, 'rejected')}
                              className="h-8 w-8 hover:bg-red-500/10 hover:text-red-500 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity"
                              title="Reject"
                            >
                              <XCircle className="h-4 w-4" />
                            </Button>
                         </>
                       )}
                       {payment.status === 'completed' && (
                         refundConfirmId === payment._id ? (
                           <div className="flex items-center gap-1 animate-in fade-in duration-200">
                             <Button 
                               variant="ghost"
                               size="sm"
                               onClick={() => handleRefund(payment._id)}
                               className="h-7 px-2 text-[8px] font-black uppercase tracking-widest text-red-400 hover:bg-red-500/10 hover:text-red-500"
                             >
                               Confirm
                             </Button>
                             <Button 
                               variant="ghost"
                               size="sm"
                               onClick={() => setRefundConfirmId(null)}
                               className="h-7 px-2 text-[8px] font-black uppercase tracking-widest text-muted-foreground hover:bg-white/5"
                             >
                               Cancel
                             </Button>
                           </div>
                         ) : (
                           <Button 
                             variant="ghost" 
                             size="icon" 
                             onClick={() => setRefundConfirmId(payment._id)}
                             className="h-8 w-8 hover:bg-amber-500/10 hover:text-amber-500 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity"
                             title="Refund"
                           >
                             <RotateCcw className="h-4 w-4" />
                           </Button>
                         )
                       )}
                       {payment.status === 'completed' && onDownloadInvoice && (
                         <Button 
                           variant="ghost" 
                           size="icon" 
                           onClick={(e) => { e.stopPropagation(); onDownloadInvoice(payment._id); }} 
                           className="h-8 w-8 hover:bg-blue-500/10 hover:text-blue-500 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity"
                           title="Download Invoice PDF"
                         >
                            <Download className="h-4 w-4" />
                         </Button>
                       )}
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <PaymentDetailsModal 
        open={isDetailsOpen} 
        onOpenChange={setIsDetailsOpen} 
        payment={selectedPayment} 
      />
    </div>
  );
}
