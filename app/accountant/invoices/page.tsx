'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { usePayments } from '@/hooks/api/use-payments';
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Search, 
  FileText, 
  Download, 
  Eye, 
  Filter, 
  ArrowUpRight,
  Printer,
  Calendar,
  User,
  ChevronRight
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function AccountantInvoicesPage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<string | null>(null);
  
  const { payments, isLoading } = usePayments({ 
    search: searchQuery || undefined,
    status: filterStatus || undefined
  });

  const handlePrint = (payment: any) => {
    // Logic to open printable invoice view
    router.push(`/accountant/invoices/${payment._id}`);
    return;
    if (payment.receiptUrl) {
      window.open(payment.receiptUrl, '_blank');
    } else {
      // Fallback or generic print
      window.print();
    }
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

        <div className="flex items-center gap-3">
           <Button className="h-14 px-8 rounded-2xl bg-white/5 border border-white/10 text-white font-black uppercase tracking-widest hover:bg-white/10 transition-all gap-2">
              <Download className="h-4 w-4" /> Export Ledger
           </Button>
        </div>
      </div>

      {/* Audit Controls */}
      <div className="flex flex-col md:flex-row items-center gap-3">
         <div className="relative flex-1 w-full">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/40" />
            <Input 
              placeholder="Audit Invoice Node, Student, or TXID..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-14 pl-12 bg-white/5 border-white/10 rounded-2xl text-[11px] font-bold uppercase tracking-widest focus:ring-indigo-500/20 focus:border-indigo-500/50 transition-all"
            />
         </div>
         
         <div className="flex items-center gap-3 w-full md:w-auto">
            <DropdownMenu>
               <DropdownMenuTrigger asChild>
                  <Button className="h-14 px-6 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all gap-3 flex-1 md:flex-none">
                     <Filter className="h-4 w-4 text-indigo-500" />
                     <span className="text-[10px] font-black uppercase tracking-widest">
                        {filterStatus || 'All Statuses'}
                     </span>
                  </Button>
               </DropdownMenuTrigger>
               <DropdownMenuContent className="bg-black border-white/10 p-2 rounded-xl min-w-[180px]">
                  <DropdownMenuItem onClick={() => setFilterStatus(null)} className="text-[9px] font-black uppercase tracking-widest focus:bg-indigo-500 focus:text-white rounded-lg p-3">All Matrix Nodes</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setFilterStatus('PAID')} className="text-[9px] font-black uppercase tracking-widest focus:bg-emerald-500 focus:text-white rounded-lg p-3">Settled (Paid)</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setFilterStatus('PENDING')} className="text-[9px] font-black uppercase tracking-widest focus:bg-amber-500 focus:text-white rounded-lg p-3">Awaiting (Pending)</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setFilterStatus('REJECTED')} className="text-[9px] font-black uppercase tracking-widest focus:bg-red-500 focus:text-white rounded-lg p-3">Neutralized (Rejected)</DropdownMenuItem>
               </DropdownMenuContent>
            </DropdownMenu>

            <Button variant="outline" className="h-14 w-14 rounded-2xl bg-white/5 border-white/10 p-0 flex-none">
               <Calendar className="h-4 w-4 opacity-40" />
            </Button>
         </div>
      </div>

      {/* Invoice Grid */}
      <div className="grid grid-cols-1 gap-6">
        {isLoading ? (
          Array(5).fill(0).map((_, i) => (
            <div key={i} className="h-28 bg-white/5 rounded-3xl animate-pulse" />
          ))
        ) : payments.length === 0 ? (
          <div className="py-40 text-center border-2 border-dashed border-white/5 rounded-[3rem] opacity-20">
             <FileText className="h-16 w-16 mx-auto mb-6" />
             <p className="text-[14px] font-black uppercase tracking-widest">No situational invoice nodes detected</p>
          </div>
        ) : (
          payments.map((invoice: any) => (
            <Card key={invoice._id} className="bg-[#0a0a0a] border-white/5 rounded-[2.5rem] p-8 hover:border-indigo-500/30 transition-all group relative overflow-hidden">
               <div className="absolute top-0 right-0 p-40 -m-20 bg-indigo-500/[0.02] blur-[100px] rounded-full pointer-events-none" />
               
               <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
                  <div className="flex items-center gap-6">
                     <div className="h-14 w-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                        <FileText className="h-6 w-6 text-indigo-500" />
                     </div>
                     <div className="space-y-2">
                        <div className="flex items-center gap-3">
                           <span className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">#{invoice.invoiceId}</span>
                           <Badge variant="outline" className={cn(
                             "text-[8px] font-black uppercase tracking-widest",
                             invoice.status === 'PAID' ? "text-emerald-500 border-emerald-500/20" : "text-amber-500 border-amber-500/20"
                           )}>
                              {invoice.status}
                           </Badge>
                        </div>
                        <h3 className="text-xl font-black uppercase tracking-tighter italic">
                           {invoice.student?.user?.fullName || 'Personnel Node'}
                        </h3>
                     </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-10">
                     <div className="flex flex-col items-start lg:items-end">
                        <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/30">Issued Date</span>
                        <span className="text-[11px] font-bold text-white/60">
                           {invoice.createdAt ? format(new Date(invoice.createdAt), 'MMM dd, yyyy') : 'Unknown'}
                        </span>
                     </div>
                     
                     <div className="h-8 w-px bg-white/5 hidden lg:block" />

                     <div className="flex flex-col items-start lg:items-end">
                        <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/30">Final Settlement</span>
                        <span className="text-2xl font-black italic tracking-tighter text-white">৳{invoice.amount}</span>
                     </div>

                     <div className="flex items-center gap-2">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => handlePrint(invoice)}
                          className="h-12 w-12 rounded-xl bg-white/5 hover:bg-indigo-500 hover:text-black transition-all"
                        >
                           <Printer className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-12 w-12 rounded-xl bg-white/5 hover:bg-white/10 transition-all"
                        >
                           <Download className="h-4 w-4" />
                        </Button>
                        <Button 
                          className="h-12 px-6 rounded-xl bg-white/5 text-white font-black uppercase tracking-widest hover:bg-white/10 transition-all gap-2"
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
    </div>
  );
}
