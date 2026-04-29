'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card } from "@/components/ui/card";
import { format } from 'date-fns';
import { Printer, ArrowLeft, Building2 } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { usePayments } from '@/hooks/api/use-payments';

export default function InvoicePrintPage() {
  const { id } = useParams() as { id: string };
  const router = useRouter();
  const { payments, isLoading } = usePayments();
  const [invoice, setInvoice] = useState<any>(null);

  useEffect(() => {
    if (!isLoading && payments) {
      const found = payments.find((p: any) => p._id === id);
      setInvoice(found);
    }
  }, [id, payments, isLoading]);

  useEffect(() => {
    if (invoice) {
      // Auto-trigger print on load
      setTimeout(() => {
        window.print();
      }, 500);
    }
  }, [invoice]);

  if (isLoading || !invoice) {
    return <div className="p-10 flex justify-center items-center h-screen animate-pulse font-black uppercase tracking-widest text-muted-foreground">Loading Invoice Protocol...</div>;
  }

  return (
    <div className="min-h-screen bg-white text-black p-8 md:p-12 print:p-0 print:bg-white print:text-black">
      
      {/* Non-printable navigation header */}
      <div className="flex items-center justify-between mb-8 print:hidden">
         <Button variant="outline" onClick={() => router.back()} className="rounded-xl border-black/20 hover:bg-black/5 gap-2">
            <ArrowLeft className="h-4 w-4" /> Return to Nexus
         </Button>
         <Button onClick={() => window.print()} className="rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white gap-2">
            <Printer className="h-4 w-4" /> Execute Print
         </Button>
      </div>

      <div className="max-w-3xl mx-auto space-y-12 print:max-w-full">
         {/* Invoice Header */}
         <div className="flex items-start justify-between border-b-2 border-black/10 pb-8">
            <div className="space-y-4">
               <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-xl bg-indigo-600 text-white flex items-center justify-center">
                     <Building2 className="h-6 w-6" />
                  </div>
                  <div>
                     <h1 className="text-2xl font-black uppercase tracking-tighter italic leading-none">Zahid Vai</h1>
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
               <h2 className="text-4xl font-black uppercase tracking-tighter text-black/20">INVOICE</h2>
               <div className="text-sm font-black uppercase tracking-widest text-indigo-600">#{invoice.invoiceId}</div>
               <div className="text-xs font-bold uppercase tracking-widest text-black/40">
                  Issued: {format(new Date(invoice.createdAt || invoice.date), 'MMM dd, yyyy')}
               </div>
            </div>
         </div>

         {/* Entity Details */}
         <div className="grid grid-cols-2 gap-12">
            <div className="space-y-4">
               <span className="text-[10px] font-black uppercase tracking-widest text-black/40 border-b border-black/10 pb-2 block">Billed To</span>
               <div>
                  <h3 className="text-lg font-black uppercase tracking-tight">{invoice.student?.user?.fullName || 'Walk-in Student'}</h3>
                  <div className="text-xs font-bold text-black/60 uppercase tracking-widest mt-1">
                     ID: {invoice.student?._id?.toString().slice(-6).toUpperCase() || 'N/A'}<br />
                     {invoice.student?.user?.phoneNumber || 'No Contact Info'}
                  </div>
               </div>
            </div>
            <div className="space-y-4">
               <span className="text-[10px] font-black uppercase tracking-widest text-black/40 border-b border-black/10 pb-2 block">Payment Details</span>
               <div className="grid grid-cols-2 gap-4 text-xs font-bold uppercase tracking-widest text-black/60">
                  <div>Status:</div>
                  <div className={`font-black ${invoice.status === 'PAID' ? 'text-emerald-600' : 'text-amber-600'}`}>{invoice.status}</div>
                  <div>Method:</div>
                  <div>{invoice.method || 'CASH'}</div>
                  {invoice.transactionId && (
                     <>
                        <div>Transaction ID:</div>
                        <div>{invoice.transactionId}</div>
                     </>
                  )}
               </div>
            </div>
         </div>

         {/* Line Items */}
         <div className="border-2 border-black/10 rounded-3xl overflow-hidden">
            <table className="w-full text-left border-collapse">
               <thead>
                  <tr className="bg-black/5 text-[10px] font-black uppercase tracking-widest text-black/40">
                     <th className="p-6 border-b border-black/10">Description</th>
                     <th className="p-6 border-b border-black/10 text-right">Amount</th>
                  </tr>
               </thead>
               <tbody className="text-sm font-bold uppercase tracking-widest text-black/80">
                  <tr>
                     <td className="p-6 border-b border-black/5">
                        <div className="font-black text-black">Academic Enrollment / Services</div>
                        <div className="text-[10px] text-black/40 mt-1">Institutional Fee - {format(new Date(invoice.createdAt || invoice.date), 'MMMM yyyy')}</div>
                     </td>
                     <td className="p-6 border-b border-black/5 text-right font-black">
                        ৳{invoice.amount + (invoice.discount || 0)}
                     </td>
                  </tr>
                  {invoice.discount > 0 && (
                     <tr>
                        <td className="p-6 border-b border-black/5">
                           <div className="font-black text-amber-600">Applied Discount</div>
                        </td>
                        <td className="p-6 border-b border-black/5 text-right font-black text-amber-600">
                           -৳{invoice.discount}
                        </td>
                     </tr>
                  )}
               </tbody>
               <tfoot>
                  <tr className="bg-indigo-600 text-white">
                     <td className="p-6 text-[10px] font-black uppercase tracking-widest text-white/60">Total Settlement</td>
                     <td className="p-6 text-right text-2xl font-black italic tracking-tighter">৳{invoice.amount}</td>
                  </tr>
               </tfoot>
            </table>
         </div>

         {/* Footer */}
         <div className="pt-12 text-center space-y-2">
            <p className="text-[10px] font-black uppercase tracking-widest text-black/40">Thank you for your trust in our academic institution.</p>
            <p className="text-[8px] font-bold uppercase tracking-widest text-black/20">This is a system generated document. Signature not required.</p>
         </div>
      </div>
    </div>
  );
}
