'use client';

import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api-client';
import { 
  CreditCard, 
  Download, 
  Receipt, 
  ShieldCheck, 
  Clock, 
  CheckCircle2,
  AlertCircle,
  ArrowRight
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useState, useEffect } from 'react';
import { PurchaseRequestModal } from '@/modules/student/components/purchase-request-modal';
import { MatrixPagination } from '@/components/shared/matrix-pagination';

export default function StudentPaymentsPage() {
  const [page, setPage] = useState(1);
  const [contactInfo, setContactInfo] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedBatchForBalance, setSelectedBatchForBalance] = useState<any>(null);

  useEffect(() => {
    const syncContact = async () => {
      try {
        const { data } = await api.get('/auth/institutional-contact');
        setContactInfo(data);
      } catch (error) {
        console.error('Contact Sync Failure:', error);
      }
    };
    syncContact();
  }, []);

  const { data: response, isLoading } = useQuery({
    queryKey: ['my-payments', page],
    queryFn: async () => {
      const { data } = await api.get('/payment/my', { params: { page, limit: 10 } }); 
      return data;
    }
  });

  const payments = response?.data || [];

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header HUD */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b border-white/5 pb-10">
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-emerald-500">
             <ShieldCheck className="h-4 w-4" />
             <span className="text-[10px] font-black uppercase tracking-[0.3em]">Financial Ledger: Student Access</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-black tracking-tighter uppercase italic leading-none">
            Billing <br/> <span className="text-emerald-500 not-italic">& Archives</span>
          </h1>
          <p className="text-xs font-bold text-muted-foreground/60 uppercase tracking-widest max-w-md mt-2">
             Verify your institutional contributions and download official tax receipts for your academic archives.
          </p>
        </div>

        <div className="px-6 py-4 rounded-3xl bg-white/5 border border-white/10 flex items-center gap-4">
           <Receipt className="h-6 w-6 text-emerald-500" />
           <div className="flex flex-col">
              <span className="text-[10px] font-black uppercase text-muted-foreground tracking-widest leading-none mb-1">Active Ledger</span>
              <span className="text-xl font-black text-white italic">SYNCHRONIZED</span>
           </div>
        </div>
      </div>

      {/* Transaction Feed */}
      <div className="space-y-6">
         <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground/40 mb-4">Tactical Transaction History</h3>
         
         <div className="grid gap-4">
            {isLoading ? (
               [1, 2].map(i => <Skeleton key={i} className="h-32 w-full bg-white/5 rounded-[2rem]" />)
            ) : payments?.length === 0 ? (
               <div className="py-20 flex flex-col items-center justify-center bg-white/[0.01] border-2 border-dashed border-white/5 rounded-[3rem] text-center">
                  <CreditCard className="h-12 w-12 text-muted-foreground/20 mb-6" />
                  <p className="text-xs font-bold text-muted-foreground/40 uppercase tracking-widest">No transaction signals detected in the ledger.</p>
               </div>
                        ) : payments?.map((payment: any) => {
               const hasBalance = payment.enrollment?.balanceAmount > 0;
               return (
               <Card key={payment._id} className="p-8 rounded-[2rem] bg-white/[0.02] border border-white/5 hover:border-emerald-500/20 transition-all flex flex-col md:flex-row justify-between items-center gap-6 group relative overflow-hidden">
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-emerald-500 scale-y-0 group-hover:scale-y-100 transition-transform origin-top" />
                  
                  <div className="flex items-center gap-6 w-full md:w-auto">
                     <div className="h-16 w-16 rounded-2xl bg-white/5 flex items-center justify-center border border-white/10">
                        <CreditCard className="h-8 w-8 text-emerald-500" />
                     </div>
                     <div className="space-y-1">
                        <div className="flex items-center gap-3">
                           <h4 className="text-xl font-black italic tracking-tighter text-white">{payment.invoiceId}</h4>
                           <Badge className={payment.status === 'completed' ? "bg-emerald-500/10 text-emerald-500" : "bg-amber-500/10 text-amber-500"}>
                              {payment.status.toUpperCase()}
                           </Badge>
                        </div>
                        <p className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest flex items-center gap-2">
                           <Clock className="h-3 w-3" /> {new Date(payment.createdAt).toLocaleDateString()} • {payment.method.toUpperCase()}
                        </p>
                        <p className="text-[9px] font-bold uppercase text-emerald-500/60 tracking-wider">
                           Target: {payment.item?.title || payment.item?.name || 'Academic Unit'}
                        </p>
                     </div>
                  </div>

                  <div className="flex items-center gap-8 w-full md:w-auto justify-between md:justify-end">
                     <div className="text-right flex flex-col items-end">
                        <span className="text-[10px] font-black uppercase text-muted-foreground/60 tracking-widest block mb-1">Amount Settled</span>
                        <h3 className="text-3xl font-black italic tracking-tighter text-emerald-400">৳{payment.finalAmount.toLocaleString()}</h3>
                        {hasBalance && (
                           <Badge variant="outline" className="mt-2 border-amber-500/20 text-amber-500 text-[8px] font-black uppercase tracking-widest">
                              Remaining: ৳{payment.enrollment.balanceAmount.toLocaleString()}
                           </Badge>
                        )}
                     </div>
                     
                     <div className="h-12 w-px bg-white/5 hidden md:block" />

                     <div className="flex items-center gap-2">
                        {hasBalance && payment.status === 'completed' && (
                           <Button 
                              onClick={() => {
                                 setSelectedBatchForBalance({
                                    _id: payment.item._id,
                                    course: { 
                                       title: payment.item.title || payment.item.name,
                                       price: payment.enrollment.balanceAmount
                                    },
                                    enrollmentId: payment.enrollment._id
                                 });
                                 setIsModalOpen(true);
                              }}
                              className="h-14 px-6 rounded-2xl bg-amber-500 text-black hover:bg-amber-600 transition-all group/balance"
                           >
                              <span className="text-[10px] font-black uppercase tracking-widest">Settle Balance</span>
                           </Button>
                        )}
                        <Button 
                           variant="ghost" 
                           onClick={async () => {
                              try {
                                 const response = await api.get(`/payment/${payment._id}/invoice`, { 
                                    responseType: 'blob' 
                                 });
                                 const url = window.URL.createObjectURL(new Blob([response.data]));
                                 const link = document.createElement('a');
                                 link.href = url;
                                 link.setAttribute('download', `invoice-${payment.invoiceId}.pdf`);
                                 document.body.appendChild(link);
                                 link.click();
                                 link.remove();
                              } catch (error) {
                                 console.error('Invoice Download Failure:', error);
                              }
                           }}
                           className="h-14 px-6 rounded-2xl border border-white/5 bg-white/5 hover:bg-emerald-500 hover:text-black transition-all group/btn"
                        >
                           <Download className="mr-2 h-4 w-4 group-hover/btn:animate-bounce" />
                           <span className="text-[10px] font-black uppercase tracking-widest">Archive Receipt</span>
                        </Button>
                     </div>
                  </div>
               </Card>
            )})}
         </div>

         <div className="pt-10">
            <MatrixPagination 
              page={response?.page || 1}
              totalPages={response?.totalPages || 1}
              total={response?.total || 0}
              onPageChange={setPage}
              label="Transactions"
            />
         </div>
      </div>

      {/* Info Card */}
      <div className="p-10 rounded-[3rem] bg-emerald-500 text-black shadow-2xl flex flex-col md:flex-row justify-between items-center relative overflow-hidden group">
         <div className="absolute top-0 right-0 p-32 bg-white/10 rounded-full -m-16 group-hover:scale-110 transition-transform blur-2xl pointer-events-none" />
         
         <div className="space-y-4 relative z-10 max-w-xl">
            <h3 className="text-3xl font-black uppercase italic tracking-tighter leading-tight">Financial <br/> Transparency</h3>
            <p className="text-[10px] font-bold uppercase tracking-widest leading-relaxed opacity-70">
              Your payments support the institutional evolution. All transactions are recorded in the central academic ledger for maximum security and accountability.
            </p>
         </div>

         <div className="flex flex-col items-end relative z-10 mt-6 md:mt-0">
            <span className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-2">Support Assistance</span>
            <Button 
               onClick={() => {
                  if (contactInfo?.whatsapp) {
                     window.open(`https://wa.me/${contactInfo.whatsapp.replace(/\D/g, '')}`, '_blank');
                  }
               }}
               className="h-12 px-6 rounded-2xl bg-black text-white text-[10px] font-black uppercase tracking-widest hover:bg-white hover:text-black transition-all"
            >
               Contact Accountant <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
         </div>
      </div>

       <PurchaseRequestModal 
         open={isModalOpen} 
         onOpenChange={setIsModalOpen} 
         batch={selectedBatchForBalance} 
       />
    </div>
  );
}
