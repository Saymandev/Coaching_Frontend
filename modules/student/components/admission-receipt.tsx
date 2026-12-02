'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api-client';
import { useReactToPrint } from 'react-to-print';
import { Download, CheckCircle2, Loader2, Printer, ExternalLink } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { PaymentService } from '@/services/payment-service';

export interface AdmissionReceiptDetails {
  studentName: string;
  studentRoll: string;
  studentPhone?: string;
  batchName: string;
  courseName: string;
  courseFee: number;
  paidAmount: number;
  dueAmount: number;
  paymentMethod: string;
  paymentId?: string;
  invoiceNumber?: string;
  enrolledAt: string;
}

const formatMoney = (amount: number) => 'Tk ' + amount.toLocaleString('en-BD', { maximumFractionDigits: 2 });
const methodNames: Record<string, string> = {
  cash: 'Cash', bkash: 'bKash', nagad: 'Nagad', rocket: 'Rocket', card: 'Card', online: 'Online',
};
function DetailRow({ label, value, emphasis = false }: { label: string; value: string; emphasis?: boolean }) {
  return <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-start gap-3 py-1.5 text-sm">
    <span className="text-slate-600">{label}</span>
    <span className={`break-words text-right ${emphasis ? 'font-semibold' : 'font-medium'}`}>{value}</span>
  </div>;
}

export function AdmissionReceipt({ receipt, onClose }: { receipt: AdmissionReceiptDetails | null; onClose: () => void }) {
  const [pdf, setPdf] = useState<{ id: string; url: string } | null>(null);
  const [pdfError, setPdfError] = useState('');
  const [retry, setRetry] = useState(0);
  const printRef = useRef<HTMLDivElement>(null);
  const printConfirmation = useReactToPrint({ contentRef: printRef, documentTitle: 'admission-confirmation' });
  const { data: branding } = useQuery({
    queryKey: ['receipt-branding'],
    queryFn: async () => {
      const { data } = await api.get<{ name: string; phone: string; email: string; website: string; addresses: string[] }>('/settings/public-receipt-branding');
      return data;
    },
    enabled: !!receipt,
    staleTime: 0,
  });
  const paymentId = receipt?.paymentId;
  const pdfUrl = pdf?.id === paymentId ? pdf?.url : undefined;
  // The PDF is the exact authenticated document used by the Payments page.
  useEffect(() => {
    if (!paymentId) return;
    let cancelled = false;
    let url: string | undefined;
    PaymentService.getInvoiceBlob(paymentId).then(blob => {
      if (cancelled) return;
      url = URL.createObjectURL(blob);
      setPdf({ id: paymentId, url });
      setPdfError('');
    }).catch(() => {
      if (!cancelled) setPdfError('Could not load the payment receipt. Retry or download it from Payments.');
    });
    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
      setPdf(null);
      setPdfError('');
    };
  }, [paymentId, retry]);
  const download = () => {
    if (!receipt || !pdfUrl) return;
    const link = document.createElement('a');
    link.href = pdfUrl;
    link.download = `${receipt.invoiceNumber || 'payment-receipt'}.pdf`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };
  const hasPayment = !!paymentId;
  const hasUnconfirmedPayment = !!receipt && !hasPayment && receipt.paidAmount > 0;
  const date = receipt ? new Date(receipt.enrolledAt).toLocaleDateString('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Asia/Dhaka',
  }) : '';

  return (
    <Dialog open={!!receipt} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="max-w-lg max-h-[90dvh] overflow-y-auto rounded-xl p-4 sm:p-6">
        <DialogHeader>
          <div className="flex items-center gap-2 text-emerald-600"><CheckCircle2 className="h-5 w-5" /><span className="text-sm font-medium">Admission complete</span></div>
          <DialogTitle className="text-xl">{hasPayment ? 'Payment receipt' : 'Admission confirmation'}</DialogTitle>
          <DialogDescription>{hasPayment ? 'The student is enrolled and the payment has been recorded.' : 'The student is enrolled. Review the admission details below.'}</DialogDescription>
        </DialogHeader>
        {receipt && (
          <div className="space-y-3">
            <div ref={printRef} className="rounded-xl border border-slate-200 bg-white p-4 text-slate-900 print:border-0 print:rounded-none">
              <div className="flex items-center gap-3 border-b-2 border-[#39096b] pb-3">
                <Image src="/logo.png" alt={branding?.name || 'Zahid Admission Care'} width={52} height={52} className="shrink-0 self-start object-contain" unoptimized />
                <div className="min-w-0 break-words">
                  <h2 className="text-lg font-semibold leading-tight text-[#39096b]">{branding?.name || 'Zahid Admission Care'}</h2>
                  <p className="text-xs text-slate-600">{hasPayment ? 'Payment receipt' : 'Admission confirmation'}</p>
                  {branding && (
                    <div className="mt-1 space-y-0.5 text-[11px] leading-snug text-slate-600">
                      {(branding.phone || branding.email) && <p>{[branding.phone, branding.email].filter(Boolean).join(' | ')}</p>}
                      {branding.website && <p>{branding.website}</p>}
                      {branding.addresses?.map((address, i) => <p key={i}>{address}</p>)}
                    </div>
                  )}
                </div>
              </div>
              <div className="py-2">
                {receipt.invoiceNumber && <DetailRow label="Receipt number" value={receipt.invoiceNumber} />}
                <DetailRow label="Admission date" value={date} />
                {hasPayment && <DetailRow label="Payment method" value={methodNames[receipt.paymentMethod] || receipt.paymentMethod} />}
                <DetailRow label="Status" value={hasPayment ? (receipt.dueAmount > 0 ? 'Partially paid' : 'Paid in full') : hasUnconfirmedPayment ? 'Payment record unavailable' : 'Enrolled'} emphasis />
              </div>
              <div className="border-t border-slate-200 py-2">
                <h3 className="mb-1 text-xs font-semibold text-[#39096b]">Student &amp; enrollment</h3>
                <DetailRow label="Student name" value={receipt.studentName} emphasis />
                <DetailRow label="Student roll" value={receipt.studentRoll} emphasis />
                {receipt.studentPhone && <DetailRow label="Phone" value={receipt.studentPhone} />}
                <DetailRow label="Course" value={receipt.courseName} />
                <DetailRow label="Batch" value={receipt.batchName} />
              </div>
              <div className="border-t border-slate-200 pt-2">
                <h3 className="mb-1 text-xs font-semibold text-[#39096b]">Payment details</h3>
                <DetailRow label="Course fee" value={formatMoney(receipt.courseFee)} />
                <div className="rounded-md bg-emerald-50 px-2">
                  <DetailRow label={hasPayment ? 'Amount received' : hasUnconfirmedPayment ? 'Reported payment' : 'Initial payment'} value={formatMoney(receipt.paidAmount)} emphasis />
                </div>
                <DetailRow label="Total paid to date" value={formatMoney(receipt.paidAmount)} />
                <div className={`rounded-md px-2 ${receipt.dueAmount > 0 ? 'bg-amber-50 text-amber-800' : 'bg-emerald-50 text-emerald-800'}`}>
                  <DetailRow label="Outstanding balance" value={formatMoney(receipt.dueAmount)} emphasis />
                </div>
              </div>
              <p className="mt-3 border-t border-slate-200 pt-2 text-[11px] text-slate-500">{hasPayment ? 'This is a system-generated receipt.' : 'This confirms enrollment and is not proof of payment.'}</p>
            </div>
            {hasPayment ? (
              <div className="space-y-2">
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <Button asChild={!!pdfUrl} variant="outline" disabled={!pdfUrl}>
                    {pdfUrl ? <a href={pdfUrl} target="_blank" rel="noopener noreferrer"><ExternalLink className="mr-2 h-4 w-4" />View / print PDF</a> : <span><Loader2 className="mr-2 inline h-4 w-4 animate-spin" />Preparing receipt</span>}
                  </Button>
                  <Button disabled={!pdfUrl} onClick={download}><Download className="mr-2 h-4 w-4" />Download PDF</Button>
                </div>
                {pdfError && <div role="alert" className="text-sm text-red-600">{pdfError} <Button variant="link" size="sm" onClick={() => { setPdfError(''); setRetry(value => value + 1); }}>Retry</Button></div>}
              </div>
            ) : (
              <>
                <Button variant="outline" className="w-full" onClick={() => printConfirmation()}><Printer className="mr-2 h-4 w-4" />Print admission confirmation</Button>
                <p className="text-xs text-muted-foreground">{hasUnconfirmedPayment ? 'Open Payments to verify the payment and retrieve its receipt before collecting money again.' : 'No payment was collected at admission. Collect the balance from Payments.'}</p>
              </>
            )}
            <Button variant="outline" className="w-full" onClick={onClose}>Done</Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
