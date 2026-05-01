'use client';

import { useParams, useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { Printer, ArrowLeft, Building2, Tag, FileText, Download, CreditCard, User, Hash, Calendar, CheckCircle2, Clock, XCircle } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { usePayment } from '@/hooks/api/use-payments';
import { PaymentService } from '@/services/payment-service';
import { cn } from '@/lib/utils';

export default function InvoicePrintPage() {
  const { id } = useParams() as { id: string };
  const router = useRouter();
  const { data: invoice, isLoading } = usePayment(id);

  const handleDownload = async () => {
    try {
      await PaymentService.downloadInvoice(id);
    } catch (error) {
      console.error('Failed to download invoice:', error);
    }
  };

  if (isLoading || !invoice) {
    return (
      <div className="space-y-6 animate-in fade-in duration-500">
        <div className="h-8 w-48 bg-white/5 rounded-xl animate-pulse" />
        <div className="h-[600px] bg-white/5 rounded-[2.5rem] animate-pulse" />
      </div>
    );
  }

  const isCompleted = invoice.status === 'completed' || invoice.status === 'COMPLETED';
  const isPending = invoice.status === 'pending' || invoice.status === 'PENDING';

  const StatusIcon = isCompleted ? CheckCircle2 : isPending ? Clock : XCircle;
  const statusColor = isCompleted ? 'text-emerald-500' : isPending ? 'text-amber-500' : 'text-red-500';
  const statusBg = isCompleted ? 'bg-emerald-500/10 border-emerald-500/20' : isPending ? 'bg-amber-500/10 border-amber-500/20' : 'bg-red-500/10 border-red-500/20';

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 print:hidden">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => router.back()} className="h-10 px-4 rounded-xl hover:bg-white/5 gap-2 text-white/60 hover:text-white">
            <ArrowLeft className="h-4 w-4" /> Back
          </Button>
          <div className="h-6 w-px bg-white/10" />
          <div>
            <span className="text-[9px] font-black uppercase tracking-[0.3em] text-indigo-500/60">Invoice Audit</span>
            <h1 className="text-sm font-black uppercase tracking-widest">#{invoice.invoiceId}</h1>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={handleDownload} className="h-10 px-5 rounded-xl border-white/10 hover:bg-white/5 gap-2 text-[10px] font-black uppercase tracking-widest">
            <Download className="h-3.5 w-3.5" /> PDF
          </Button>
          <Button onClick={() => window.print()} className="h-10 px-5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white gap-2 text-[10px] font-black uppercase tracking-widest">
            <Printer className="h-3.5 w-3.5" /> Print
          </Button>
        </div>
      </div>

      {/* Status & Quick Info Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 print:hidden">
        <Card className="bg-[#0a0a0a] border-white/5 rounded-2xl p-5 space-y-3">
          <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/30">Status</span>
          <div className="flex items-center gap-3">
            <StatusIcon className={cn("h-5 w-5", statusColor)} />
            <Badge variant="outline" className={cn("text-[9px] font-black uppercase tracking-widest px-3 py-1", statusBg, statusColor)}>
              {invoice.status}
            </Badge>
          </div>
        </Card>
        <Card className="bg-[#0a0a0a] border-white/5 rounded-2xl p-5 space-y-3">
          <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/30">Method</span>
          <div className="flex items-center gap-3">
            <CreditCard className="h-5 w-5 text-blue-500" />
            <span className="text-sm font-black uppercase tracking-widest">{invoice.method || 'CASH'}</span>
          </div>
        </Card>
        <Card className="bg-[#0a0a0a] border-white/5 rounded-2xl p-5 space-y-3">
          <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/30">Settlement</span>
          <span className="text-2xl font-black italic tracking-tighter">৳{invoice.finalAmount || invoice.amount}</span>
        </Card>
        {invoice.discountAmount > 0 && (
          <Card className="bg-[#0a0a0a] border-amber-500/10 rounded-2xl p-5 space-y-3">
            <span className="text-[9px] font-black uppercase tracking-widest text-amber-500/50">Scholarship</span>
            <div className="flex items-center gap-2">
              <Tag className="h-4 w-4 text-amber-500" />
              <span className="text-2xl font-black italic tracking-tighter text-amber-500">-৳{invoice.discountAmount}</span>
            </div>
            {invoice.coupon?.code && (
              <Badge variant="outline" className="text-[8px] font-black uppercase tracking-widest border-amber-500/20 text-amber-500 bg-amber-500/5 w-fit">
                {invoice.coupon.code}
              </Badge>
            )}
          </Card>
        )}
      </div>

      {/* Main Invoice Detail Card - Dark Theme View */}
      <Card className="bg-[#0a0a0a] border-white/5 rounded-[2.5rem] overflow-hidden print:hidden">
        <div className="p-8 md:p-10 space-y-8">
          {/* Billed To + Payment Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <span className="text-[9px] font-black uppercase tracking-[0.3em] text-muted-foreground/30 flex items-center gap-2">
                <User className="h-3 w-3" /> Billed To
              </span>
              <div>
                <h3 className="text-xl font-black uppercase tracking-tighter italic">{invoice.student?.user?.fullName || 'Walk-in Student'}</h3>
                <p className="text-[10px] font-bold text-muted-foreground/50 uppercase tracking-widest mt-1">
                  ID: {invoice.student?._id?.toString().slice(-6).toUpperCase() || 'N/A'}
                </p>
                <p className="text-[10px] font-bold text-muted-foreground/50 uppercase tracking-widest">
                  {invoice.student?.user?.phone || invoice.student?.user?.email || 'No Contact Info'}
                </p>
              </div>
            </div>
            <div className="space-y-4">
              <span className="text-[9px] font-black uppercase tracking-[0.3em] text-muted-foreground/30 flex items-center gap-2">
                <Calendar className="h-3 w-3" /> Transaction Meta
              </span>
              <div className="space-y-2">
                {invoice.transactionId && (
                  <div className="flex items-center gap-3">
                    <Hash className="h-3 w-3 text-muted-foreground/30" />
                    <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/50">TXN:</span>
                    <span className="text-xs font-black">{invoice.transactionId}</span>
                  </div>
                )}
                {invoice.senderNumber && (
                  <div className="flex items-center gap-3">
                    <User className="h-3 w-3 text-muted-foreground/30" />
                    <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/50">Sender:</span>
                    <span className="text-xs font-black">{invoice.senderNumber}</span>
                  </div>
                )}
                <div className="flex items-center gap-3">
                  <Calendar className="h-3 w-3 text-muted-foreground/30" />
                  <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/50">Issued:</span>
                  <span className="text-xs font-black">{format(new Date(invoice.createdAt || invoice.paymentDate), 'MMM dd, yyyy · hh:mm a')}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Line Items */}
          <div className="border-t border-white/5 pt-8">
            <div className="grid grid-cols-[1fr_auto] gap-4 text-[9px] font-black uppercase tracking-widest text-muted-foreground/30 pb-4 border-b border-white/5">
              <span>Description</span>
              <span>Amount</span>
            </div>
            <div className="divide-y divide-white/5">
              <div className="grid grid-cols-[1fr_auto] gap-4 py-5 items-center">
                <div>
                  <span className="text-sm font-black uppercase tracking-tight">{invoice.item?.title || invoice.item?.name || 'Academic Enrollment'}</span>
                  <p className="text-[10px] text-muted-foreground/40 mt-1">
                    {invoice.itemModel === 'Batch' ? 'Batch Enrollment' : 'Course Fee'} · {format(new Date(invoice.createdAt || invoice.paymentDate), 'MMMM yyyy')}
                  </p>
                </div>
                <span className="text-lg font-black italic tracking-tighter">৳{invoice.amount}</span>
              </div>

              {invoice.discountAmount > 0 && (
                <div className="grid grid-cols-[1fr_auto] gap-4 py-5 items-center">
                  <div className="flex items-center gap-3">
                    <Tag className="h-4 w-4 text-amber-500" />
                    <div>
                      <span className="text-sm font-black uppercase tracking-tight text-amber-500">Scholarship / Discount</span>
                      {invoice.coupon && (
                        <p className="text-[10px] text-amber-500/50 mt-1">
                          {invoice.coupon.code} · {invoice.coupon.discountType === 'percentage'
                            ? `${invoice.coupon.discountValue}%`
                            : `৳${invoice.coupon.discountValue} Fixed`}
                        </p>
                      )}
                    </div>
                  </div>
                  <span className="text-lg font-black italic tracking-tighter text-amber-500">-৳{invoice.discountAmount}</span>
                </div>
              )}
            </div>

            {/* Total */}
            <div className="grid grid-cols-[1fr_auto] gap-4 pt-6 mt-2 border-t-2 border-white/10 items-center">
              <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/40">Total Settlement</span>
              <span className="text-3xl font-black italic tracking-tighter">৳{invoice.finalAmount || invoice.amount}</span>
            </div>
          </div>
        </div>
      </Card>

      {/* ==================== PRINTABLE INVOICE (hidden on screen, visible on print) ==================== */}
      <div className="hidden print:block bg-white text-black print:p-12">
        <div className="max-w-3xl mx-auto space-y-10">
          {/* Print Header */}
          <div className="flex items-start justify-between border-b-2 border-black/10 pb-8">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-xl bg-indigo-600 text-white flex items-center justify-center">
                  <Building2 className="h-6 w-6" />
                </div>
                <div>
                  <h1 className="text-2xl font-black uppercase tracking-tighter italic leading-none text-black">Zahid Vai</h1>
                  <span className="text-[10px] font-black uppercase tracking-widest text-indigo-600">Educational Institution</span>
                </div>
              </div>
              <div className="text-xs font-bold text-black/60 uppercase tracking-widest leading-relaxed">
                123 Academy Road, Education District<br />
                Dhaka, Bangladesh 1000<br />
                support@zahidvai.edu
              </div>
            </div>
            <div className="text-right space-y-2">
              <h2 className="text-4xl font-black uppercase tracking-tighter text-black/15">INVOICE</h2>
              <div className="text-sm font-black uppercase tracking-widest text-indigo-600">#{invoice.invoiceId}</div>
              <div className="text-xs font-bold uppercase tracking-widest text-black/40">
                Issued: {format(new Date(invoice.createdAt || invoice.paymentDate), 'MMM dd, yyyy')}
              </div>
            </div>
          </div>

          {/* Print Billed To */}
          <div className="grid grid-cols-2 gap-12">
            <div className="space-y-4">
              <span className="text-[10px] font-black uppercase tracking-widest text-black/40 border-b border-black/10 pb-2 block">Billed To</span>
              <div>
                <h3 className="text-lg font-black uppercase tracking-tight text-black">{invoice.student?.user?.fullName || 'Walk-in Student'}</h3>
                <div className="text-xs font-bold text-black/60 uppercase tracking-widest mt-1">
                  ID: {invoice.student?._id?.toString().slice(-6).toUpperCase() || 'N/A'}<br />
                  {invoice.student?.user?.phone || 'No Contact Info'}
                </div>
              </div>
            </div>
            <div className="space-y-4">
              <span className="text-[10px] font-black uppercase tracking-widest text-black/40 border-b border-black/10 pb-2 block">Payment Details</span>
              <div className="grid grid-cols-2 gap-3 text-xs font-bold uppercase tracking-widest text-black/60">
                <div>Status:</div>
                <div className={cn("font-black", isCompleted ? "text-emerald-600" : "text-amber-600")}>{invoice.status}</div>
                <div>Method:</div>
                <div className="text-black">{invoice.method || 'CASH'}</div>
                {invoice.transactionId && (<><div>Transaction:</div><div className="text-black">{invoice.transactionId}</div></>)}
              </div>
            </div>
          </div>

          {/* Print Line Items */}
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-black/5 text-[10px] font-black uppercase tracking-widest text-black/40">
                <th className="p-5 border-b border-black/10">Description</th>
                <th className="p-5 border-b border-black/10 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="text-sm font-bold uppercase tracking-widest text-black/80">
              <tr>
                <td className="p-5 border-b border-black/5">
                  <div className="font-black text-black">{invoice.item?.title || invoice.item?.name || 'Academic Enrollment / Services'}</div>
                  <div className="text-[10px] text-black/40 mt-1">{invoice.itemModel === 'Batch' ? 'Batch Enrollment' : 'Course Fee'} · {format(new Date(invoice.createdAt || invoice.paymentDate), 'MMMM yyyy')}</div>
                </td>
                <td className="p-5 border-b border-black/5 text-right font-black text-black">৳{invoice.amount}</td>
              </tr>
              {invoice.discountAmount > 0 && (
                <tr>
                  <td className="p-5 border-b border-black/5">
                    <div className="font-black text-amber-600">Scholarship / Discount {invoice.coupon?.code && `(${invoice.coupon.code})`}</div>
                    {invoice.coupon && <div className="text-[10px] text-amber-600/60 mt-0.5">{invoice.coupon.discountType === 'percentage' ? `${invoice.coupon.discountValue}%` : `৳${invoice.coupon.discountValue} Fixed`}</div>}
                  </td>
                  <td className="p-5 border-b border-black/5 text-right font-black text-amber-600">-৳{invoice.discountAmount}</td>
                </tr>
              )}
            </tbody>
            <tfoot>
              <tr className="border-t-4 border-black">
                <td className="p-5 text-[10px] font-black uppercase tracking-widest text-black/40">Total Settlement</td>
                <td className="p-5 text-right text-3xl font-black italic tracking-tighter text-black">৳{invoice.finalAmount || invoice.amount}</td>
              </tr>
            </tfoot>
          </table>

          {/* Print Footer */}
          <div className="pt-8 text-center space-y-2 border-t border-black/5">
            <p className="text-[10px] font-black uppercase tracking-widest text-black/40">Thank you for your trust in our academic institution.</p>
            <p className="text-[8px] font-bold uppercase tracking-widest text-black/20">This is a system generated document. Signature not required.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
