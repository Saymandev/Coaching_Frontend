'use client';

import { useRef, useState } from 'react';
import { useReactToPrint } from 'react-to-print';
import { Download, CheckCircle2, Loader2, Printer } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { PaymentService } from '@/services/payment-service';

export interface AdmissionReceiptDetails {
  studentName: string;
  studentId: string;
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

export function AdmissionReceipt({ receipt, onClose }: { receipt: AdmissionReceiptDetails | null; onClose: () => void }) {
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState('');
  const printRef = useRef<HTMLDivElement>(null);
  const printReceipt = useReactToPrint({ contentRef: printRef, documentTitle: `admission-receipt-${receipt?.studentId || 'student'}` });

  const downloadReceipt = async () => {
    if (!receipt?.paymentId) return;
    setIsDownloading(true);
    setDownloadError('');
    try {
      await PaymentService.downloadInvoice(receipt.paymentId);
    } catch {
      setDownloadError('Could not download the receipt. Please try again from Payments.');
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <Dialog open={!!receipt} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="max-w-lg rounded-2xl p-6 sm:p-8">
        <DialogHeader>
          <div className="mb-2 flex items-center gap-2 text-emerald-600"><CheckCircle2 className="h-6 w-6" /><span className="font-semibold">Admission complete</span></div>
          <DialogTitle className="text-2xl">Admission receipt</DialogTitle>
          <DialogDescription>The student has been enrolled. Here's a summary for your records.</DialogDescription>
        </DialogHeader>
        {receipt && (
          <div className="space-y-5">
            <div ref={printRef} className="space-y-5 p-1">
              <div className="hidden print:block"><h1 className="text-xl font-bold">Zahid Admission Care</h1><p className="text-sm">Student admission receipt</p></div>
            <div className="rounded-xl border border-border bg-muted/30 p-4 space-y-2 text-sm">
              <div className="flex justify-between gap-3"><span className="text-muted-foreground">Student</span><span className="font-semibold text-right">{receipt.studentName}</span></div>
              <div className="flex justify-between gap-3"><span className="text-muted-foreground">Student ID</span><span className="font-medium">{receipt.studentId}</span></div>
              <div className="flex justify-between gap-3"><span className="text-muted-foreground">Course</span><span className="font-medium text-right">{receipt.courseName}</span></div>
              <div className="flex justify-between gap-3"><span className="text-muted-foreground">Batch</span><span className="font-medium text-right">{receipt.batchName}</span></div>
              <div className="flex justify-between gap-3"><span className="text-muted-foreground">Date</span><span className="font-medium">{new Date(receipt.enrolledAt).toLocaleDateString('en-BD')}</span></div>
              {receipt.invoiceNumber && <div className="flex justify-between gap-3"><span className="text-muted-foreground">Receipt no.</span><span className="font-medium">{receipt.invoiceNumber}</span></div>}
            </div>
            <div className="rounded-xl border border-border p-4 space-y-3 text-sm">
              <div className="flex justify-between"><span>Course fee</span><span className="font-semibold">৳{receipt.courseFee.toLocaleString()}</span></div>
              <div className="flex justify-between text-emerald-600"><span>Paid at admission {receipt.paidAmount > 0 ? `(${receipt.paymentMethod})` : ''}</span><span className="font-semibold">৳{receipt.paidAmount.toLocaleString()}</span></div>
              <div className="h-px bg-border" />
              <div className="flex justify-between text-base font-bold"><span>Remaining due</span><span className={receipt.dueAmount > 0 ? 'text-amber-600' : 'text-emerald-600'}>৳{receipt.dueAmount.toLocaleString()}</span></div>
            </div>
            </div>
            <Button variant="outline" className="w-full" onClick={() => printReceipt()}><Printer className="mr-2 h-4 w-4" />Print admission receipt</Button>
            {receipt.paymentId ? (
              <Button className="w-full" onClick={downloadReceipt} disabled={isDownloading}>
                {isDownloading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Download className="mr-2 h-4 w-4" />}Download PDF receipt
              </Button>
            ) : <p className="text-xs text-muted-foreground">No payment was collected during admission. You can collect the balance from the Payments page.</p>}
            {downloadError && <p role="alert" className="text-sm text-red-500">{downloadError}</p>}
            <Button variant="outline" className="w-full" onClick={onClose}>Done</Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
