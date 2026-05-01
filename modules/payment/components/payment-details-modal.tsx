'use client';

import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription 
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Calendar, 
  CreditCard, 
  User, 
  BookOpen, 
  Ticket, 
  CheckCircle2, 
  Clock, 
  XCircle,
  Hash,
  Wallet,
  UserCheck
} from 'lucide-react';
import { Payment } from '@/types/payment';

interface PaymentDetailsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  payment: Payment | null;
}

export function PaymentDetailsModal({ open, onOpenChange, payment }: PaymentDetailsModalProps) {
  if (!payment) return null;

  const getStatusStyles = (status: string) => {
    switch (status) {
      case 'completed': return 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20';
      case 'pending': return 'text-amber-400 bg-amber-400/10 border-amber-400/20';
      case 'rejected':
      case 'failed': return 'text-red-400 bg-red-400/10 border-red-400/20';
      default: return 'text-muted-foreground bg-white/5 border-white/10';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle2 className="h-4 w-4 text-emerald-500" />;
      case 'pending': return <Clock className="h-4 w-4 text-amber-500" />;
      case 'failed': return <XCircle className="h-4 w-4 text-red-500" />;
      default: return null;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[550px] border-white/5 bg-[#0a0a0a] shadow-2xl p-0 overflow-hidden gap-0 rounded-[2rem]">
        <DialogHeader className="p-8 pb-4">
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <DialogTitle className="text-3xl font-black uppercase italic tracking-tighter">
                Payment <span className="text-emerald-500">Dossier</span>
              </DialogTitle>
              <DialogDescription className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">
                Invoice Reference: {payment.invoiceId}
              </DialogDescription>
            </div>
            <Badge variant="outline" className={`text-[10px] uppercase tracking-widest px-3 py-1 border-white/10 ${getStatusStyles(payment.status)}`}>
              <span className="flex items-center gap-1.5">
                {getStatusIcon(payment.status)}
                {payment.status}
              </span>
            </Badge>
          </div>
        </DialogHeader>

        <div className="px-8 pb-8 space-y-6">
          {/* Financial Breakdown Matrix */}
          <div className="p-6 rounded-3xl bg-white/[0.02] border border-white/5 space-y-4">
             <div className="grid grid-cols-2 gap-8">
                <div className="space-y-1">
                   <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/40 block">Base Valuation</span>
                   <span className="text-xl font-black italic text-white/80 tracking-tighter">৳ {payment.amount.toLocaleString()}</span>
                </div>
                {payment.discountAmount > 0 && (
                   <div className="space-y-1 text-right">
                      <span className="text-[10px] font-black uppercase tracking-widest text-red-500/60 block leading-none">Scholarship Deduction</span>
                      <span className="text-xl font-black italic text-red-400 tracking-tighter">- ৳ {payment.discountAmount.toLocaleString()}</span>
                   </div>
                )}
             </div>

             <div className="pt-4 border-t border-white/5 flex justify-between items-end">
                <div className="space-y-1">
                   <span className="text-[10px] font-black uppercase tracking-widest text-emerald-500/60 block leading-none">Net Settlement</span>
                   <span className="text-4xl font-black italic text-emerald-400 tracking-tighter leading-none">
                      ৳ {payment.finalAmount.toLocaleString()}
                   </span>
                </div>
                {payment.coupon && (
                   <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                      <Ticket className="h-3 w-3 text-emerald-500" />
                      <span className="text-[10px] font-black uppercase text-emerald-500 tracking-widest">{payment.coupon.code}</span>
                   </div>
                )}
             </div>
          </div>

          {/* Audit Protocol Data */}
          <div className="grid grid-cols-2 gap-4">
             <div className="p-4 rounded-2xl bg-white/[0.01] border border-white/5 space-y-3">
                <div className="flex items-center gap-2 opacity-40">
                   <User className="h-3.5 w-3.5" />
                   <span className="text-[9px] font-black uppercase tracking-widest">Personnel Node</span>
                </div>
                <div className="space-y-1">
                   <p className="text-sm font-black uppercase tracking-tight">{payment.student?.user?.fullName}</p>
                   <p className="text-[10px] text-muted-foreground font-medium truncate">{payment.student?.user?.email}</p>
                </div>
             </div>

             <div className="p-4 rounded-2xl bg-white/[0.01] border border-white/5 space-y-3">
                <div className="flex items-center gap-2 opacity-40">
                   <BookOpen className="h-3.5 w-3.5" />
                   <span className="text-[9px] font-black uppercase tracking-widest">Academic Context</span>
                </div>
                <div className="space-y-1">
                   <p className="text-sm font-black uppercase tracking-tight truncate">{payment.item.title || payment.item.name}</p>
                   <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest opacity-60">{payment.itemModel}</p>
                </div>
             </div>

             <div className="p-4 rounded-2xl bg-white/[0.01] border border-white/5 space-y-3">
                <div className="flex items-center gap-2 opacity-40">
                   <Hash className="h-3.5 w-3.5" />
                   <span className="text-[9px] font-black uppercase tracking-widest">Correlation Hash</span>
                </div>
                <div className="space-y-1">
                   <p className="font-mono text-xs font-black tracking-tighter text-emerald-500/80 uppercase">{payment.transactionId || 'NOT RECORDED'}</p>
                   <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest opacity-60">TXID Reference</p>
                </div>
             </div>

             <div className="p-4 rounded-2xl bg-white/[0.01] border border-white/5 space-y-3">
                <div className="flex items-center gap-2 opacity-40">
                   <UserCheck className="h-3.5 w-3.5" />
                   <span className="text-[9px] font-black uppercase tracking-widest">Sender ID</span>
                </div>
                <div className="space-y-1">
                   <p className="font-mono text-xs font-black tracking-tighter text-emerald-500/80 uppercase">{payment.senderNumber || 'NOT RECORDED'}</p>
                   <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest opacity-60">Phone Number</p>
                </div>
             </div>

             <div className="p-4 rounded-2xl bg-white/[0.01] border border-white/5 space-y-3">
                <div className="flex items-center gap-2 opacity-40">
                   <Wallet className="h-3.5 w-3.5" />
                   <span className="text-[9px] font-black uppercase tracking-widest">Transfer Channel</span>
                </div>
                <div className="space-y-1">
                   <p className="text-sm font-black uppercase tracking-tight">{payment.method}</p>
                   <div className="flex items-center gap-1.5 opacity-60">
                      <Calendar className="h-3 w-3" />
                      <p className="text-[9px] text-muted-foreground font-bold">{new Date(payment.createdAt).toLocaleDateString()}</p>
                   </div>
                </div>
             </div>
          </div>

          {payment.collectedBy && (
            <div className="p-4 rounded-2xl bg-blue-500/5 border border-blue-500/10 flex items-center gap-4">
               <div className="h-10 w-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
                  <UserCheck className="h-5 w-5 text-blue-400" />
               </div>
               <div>
                  <p className="text-[9px] font-black uppercase tracking-widest text-blue-500/60">Administrative Overseer</p>
                  <p className="text-xs font-bold text-blue-400/80">{payment.collectedBy.fullName}</p>
               </div>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-2">
             <Button 
               variant="outline" 
               onClick={() => onOpenChange(false)}
               className="rounded-xl border-white/10 hover:bg-white/5 text-[10px] font-black uppercase tracking-widest h-10 px-6"
             >
                Close Protocol
             </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
