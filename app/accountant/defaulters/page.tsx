'use client';

import { useState } from 'react';
import { useDefaulters } from '@/hooks/api/use-payments';
import { usePayments } from '@/hooks/api/use-payments';
import { PaymentForm } from '@/modules/payment/components/payment-form';
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Search, 
  AlertCircle, 
  UserX, 
  ArrowUpRight, 
  DollarSign, 
  Mail, 
  MessageSquare,
  ShieldAlert,
  ChevronRight
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function AccountantDefaultersPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const { recordPayment } = usePayments();
  
  const handleRecordSubmit = async (data: any) => {
    await recordPayment.mutateAsync(data);
    setIsFormOpen(false);
  };
  
  const { data: enrollments = [], isLoading } = useDefaulters();

  const filteredDefaulters = enrollments.filter((e: any) => 
    e.student?.user?.fullName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    e.student?.studentId?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    e.student?.user?.phone?.includes(searchQuery)
  );

  const totalDeficit = filteredDefaulters.reduce((acc: number, e: any) => acc + (e.balanceAmount || 0), 0);

  return (
    <div className="space-y-6 md:space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Strategic Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
        <div className="space-y-3 md:space-y-4">
          <div className="flex items-center gap-2 text-amber-500">
             <ShieldAlert className="h-4 w-4" />
             <span className="text-[9px] md:text-[10px] font-black uppercase tracking-[0.3em]">Fiscal Integrity Audit</span>
          </div>
          <h1 className="text-3xl md:text-5xl font-black uppercase tracking-tighter italic leading-none">
            Defaulter <span className="text-amber-500 text-stroke">Matrix</span>
          </h1>
          <p className="text-[10px] md:text-xs font-bold uppercase tracking-widest text-muted-foreground/50 max-w-xl leading-relaxed">
            High-fidelity oversight of institutional receivables. Identify, audit, and resolve student deficit nodes in real-time.
          </p>
        </div>

        <div className="w-full lg:w-auto flex flex-col items-end">
           <Card className="w-full lg:w-auto bg-amber-500/10 border-amber-500/20 p-5 md:p-6 rounded-[1.5rem] md:rounded-3xl flex items-center justify-between md:justify-start md:gap-6">
              <div className="space-y-1">
                 <span className="text-[9px] md:text-[10px] font-black uppercase tracking-widest text-amber-500/60">Global Deficit</span>
                 <h4 className="text-2xl md:text-3xl font-black italic tracking-tighter text-amber-500">৳{totalDeficit.toLocaleString()}</h4>
              </div>
              <div className="h-10 w-10 md:h-12 md:w-12 rounded-xl md:rounded-2xl bg-amber-500 flex items-center justify-center shadow-lg shadow-amber-500/20">
                 <DollarSign className="h-5 w-5 md:h-6 md:w-6 text-black" />
              </div>
           </Card>
        </div>
      </div>

      {/* Control Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
         <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/40" />
            <Input 
              placeholder="AUDIT PERSONNEL..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-12 md:h-14 pl-12 bg-muted/50 border-border rounded-xl md:rounded-2xl text-[10px] md:text-[11px] font-bold uppercase tracking-widest focus:ring-amber-500/20 focus:border-amber-500/50 transition-all"
            />
         </div>
         <Button 
            onClick={() => setIsFormOpen(true)}
            className="h-12 md:h-14 px-8 rounded-xl md:rounded-2xl bg-indigo-500 text-white font-black uppercase text-[10px] md:text-[11px] tracking-widest hover:bg-indigo-600 shadow-xl shadow-indigo-500/10 transition-all active:scale-95"
         >
            Record Settlement
         </Button>
         <Button className="h-12 md:h-14 px-8 rounded-xl md:rounded-2xl bg-amber-500 text-black font-black uppercase text-[10px] md:text-[11px] tracking-widest hover:bg-amber-600 shadow-xl shadow-amber-500/10 transition-all active:scale-95">
            Broadcast Reminders
         </Button>
      </div>

      {/* Defaulter Ledger */}
      <div className="grid grid-cols-1 gap-4 md:gap-6">
        {isLoading ? (
          Array(4).fill(0).map((_, i) => (
            <div key={i} className="h-24 md:h-32 bg-muted/50 rounded-2xl md:rounded-3xl animate-pulse" />
          ))
        ) : filteredDefaulters.length === 0 ? (
          <div className="py-20 md:py-40 text-center border-2 border-dashed border-border/50 rounded-[2rem] md:rounded-[3rem] opacity-20">
             <UserX className="h-12 w-12 md:h-16 md:w-16 mx-auto mb-6" />
             <p className="text-[12px] md:text-[14px] font-black uppercase tracking-widest">No outstanding deficit nodes detected</p>
          </div>
        ) : (
          filteredDefaulters.map((defaulter: any) => (
            <Card key={defaulter._id} className="bg-card border-border/50 rounded-[1.5rem] md:rounded-[2.5rem] p-5 md:p-8 hover:border-amber-500/30 transition-all group relative overflow-hidden">
               <div className="absolute top-0 right-0 p-40 -m-20 bg-amber-500/[0.02] blur-[100px] rounded-full pointer-events-none" />
               
               <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6 md:gap-8">
                  <div className="flex items-center gap-4 md:gap-6">
                     <Avatar className="h-12 w-12 md:h-16 md:w-16 border-2 border-border/50 group-hover:scale-110 transition-transform">
                        <AvatarImage src={defaulter.student?.user?.avatarUrl} />
                        <AvatarFallback className="bg-amber-500/10 text-amber-500 font-black">
                           {defaulter.student?.user?.fullName?.[0]}
                        </AvatarFallback>
                     </Avatar>
                     <div className="space-y-1 md:space-y-2 overflow-hidden">
                        <div className="flex flex-col md:flex-row md:items-center gap-1 md:gap-3">
                           <h3 className="text-lg md:text-xl font-black uppercase tracking-tighter italic truncate">
                              {defaulter.student?.user?.fullName}
                           </h3>
                           <Badge variant="outline" className="w-fit text-[8px] md:text-[9px] font-black uppercase tracking-widest border-amber-500/20 bg-amber-500/5 text-amber-500">
                              {defaulter.student?.studentId}
                           </Badge>
                        </div>
                        <div className="flex items-center gap-2 md:gap-4 text-[8px] md:text-[10px] font-bold uppercase tracking-widest text-muted-foreground/40">
                           <span className="text-muted-foreground truncate">{defaulter.batch?.name}</span>
                           <div className="h-1 w-1 rounded-full bg-muted shrink-0" />
                           <span className="shrink-0">{new Date(defaulter.createdAt).toLocaleDateString()}</span>
                        </div>
                     </div>
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between lg:justify-end gap-4 md:gap-10 border-t lg:border-t-0 border-border/50 pt-5 md:pt-0">
                     <div className="flex flex-row sm:flex-col items-center sm:items-end justify-between sm:justify-start">
                        <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/30 sm:hidden">Deficit</span>
                        <div className="flex flex-col items-end">
                          <span className="text-2xl md:text-3xl font-black italic tracking-tighter text-amber-500">৳{defaulter.balanceAmount.toLocaleString()}</span>
                          <span className="hidden sm:block text-[9px] font-black uppercase tracking-widest text-muted-foreground/30">Outstanding Deficit</span>
                        </div>
                     </div>

                     <div className="flex items-center gap-2 md:gap-3">
                        <Button 
                          variant="ghost" 
                          className="flex-1 sm:flex-none h-11 md:h-12 w-full sm:w-12 rounded-xl bg-muted/50 text-foreground hover:bg-muted transition-all p-0"
                          title="Email Reminder"
                        >
                           <Mail className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          className="flex-1 sm:flex-none h-11 md:h-12 w-full sm:w-12 rounded-xl bg-muted/50 text-foreground hover:bg-muted transition-all p-0"
                          title="SMS Handshake"
                        >
                           <MessageSquare className="h-4 w-4" />
                        </Button>
                        <Button 
                          onClick={() => setIsFormOpen(true)}
                          className="flex-[2] sm:flex-none h-11 md:h-12 px-6 rounded-xl bg-muted/50 text-foreground font-black uppercase text-[10px] md:text-[11px] tracking-widest hover:bg-muted transition-all gap-2"
                        >
                           Settle <ChevronRight className="h-3 w-3" />
                        </Button>
                     </div>
                  </div>
               </div>
            </Card>
          ))
        )}
      </div>

      <PaymentForm 
        open={isFormOpen} 
        onOpenChange={setIsFormOpen} 
        onSubmit={handleRecordSubmit}
        isLoading={recordPayment.isPending}
      />
    </div>
  );
}
