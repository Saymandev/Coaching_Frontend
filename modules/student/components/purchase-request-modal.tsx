'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import {
  Loader2,
  Check,
  ArrowRight,
  ShieldCheck,
  Wallet,
  Zap,
  RefreshCw
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import api from '@/lib/api-client';
import { PaymentService } from '@/services/payment-service';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { useSettings } from '@/hooks/api/use-settings';

interface PurchaseRequestModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  batch: any;
}

export function PurchaseRequestModal({ open, onOpenChange, batch }: PurchaseRequestModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { paymentNumbers, isPaymentNumbersLoading } = useSettings();

  const [couponCode, setCouponCode] = useState('');
  const [isValidating, setIsValidating] = useState(false);
  const [discountInfo, setDiscountInfo] = useState<{ discount: number, final: number } | null>(null);

  const [paymentMethod, setPaymentMethod] = useState<string>('');
  const [transactionId, setTransactionId] = useState('');
  const [senderNumber, setSenderNumber] = useState('');
  const gatewayNumber = typeof paymentNumbers?.[paymentMethod] === 'string' ? paymentNumbers[paymentMethod].trim() : '';
  const gatewayConfigured = ['bkash','nagad','rocket'].includes(paymentMethod) && /^(?:\+?88)?01[3-9]\d{8}$/.test(gatewayNumber) && !/^(?:\+?88)?01700000000$/.test(gatewayNumber);

  const handleValidateCoupon = async () => {
    if (!couponCode) return;
    setIsValidating(true);
    try {
      const { data } = await api.post('/payment/coupon/validate', {
        code: couponCode,
        amount: batch.price ?? batch.course?.price ?? 0,
        batchId: batch._id,
        courseId: batch.course?._id
      });
      setDiscountInfo({ discount: data.discountAmount, final: data.finalAmount });
      toast({ title: "Scholarship Token Applied", description: `You saved ৳${data.discountAmount} on this unit.` });
    } catch (error: any) {
      setDiscountInfo(null);
      toast({
        title: "Validation Failed",
        description: error.response?.data?.message || "Invalid or ineligible token.",
        variant: "destructive"
      });
    } finally {
      setIsValidating(false);
    }
  };

  const requestMutation = useMutation({
    mutationFn: (data: any) => PaymentService.request(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-payments'] });
      toast({
        title: "Request sent",
        description: "Admin notified. Please wait for verification.",
      });
      onOpenChange(false);
      resetForm();
    },
    onError: (error: any) => {
      toast({
        title: "Request Failed",
        description: error.response?.data?.message || "Failed to submit request.",
        variant: "destructive"
      });
    }
  });

  const resetForm = () => {
    setCouponCode('');
    setDiscountInfo(null);
    setPaymentMethod('');
    setTransactionId('');
    setSenderNumber('');
  };

  const handleSubmit = () => {
    if (!paymentMethod) {
      toast({ title: "Missing Information", description: "Please select a Payment Method (Bkash/Nagad/Rocket).", variant: "destructive" });
      return;
    }
    if (!gatewayConfigured) {
      toast({ title: 'Payment number unavailable', description: 'Contact the accounts office before sending money.', variant: 'destructive' });
      return;
    }
    if (!transactionId) {
      toast({ title: "Missing Information", description: "Transaction ID (TxID) is required.", variant: "destructive" });
      return;
    }
    if (!senderNumber) {
      toast({ title: "Missing Information", description: "Sender Number is required for manual verification.", variant: "destructive" });
      return;
    }

    requestMutation.mutate({
      item: batch._id,
      itemModel: 'Batch',
      amount: batch.price ?? batch.course?.price ?? 0,
      couponCode: discountInfo ? couponCode : undefined,
      method: paymentMethod as any,
      transactionId,
      senderNumber,
      enrollmentId: batch.enrollmentId,
    });
  };

  if (!batch) return null;

  const basePrice = batch.price ?? batch.course?.price ?? 0;
  const finalPrice = discountInfo ? discountInfo.final : basePrice;


  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] border-border dark:border-border/50 bg-card shadow-2xl p-0 overflow-y-auto gap-0 rounded-[2.5rem]">
        <DialogHeader className="p-8 pb-4">
          <DialogTitle className="text-3xl font-black uppercase italic tracking-tighter">
            Submit <span className="text-brand-700 dark:text-brand-500">Payment</span>
          </DialogTitle>
          <DialogDescription className="text-xs font-bold uppercase tracking-widest text-muted-foreground dark:text-muted-foreground/60">
            {batch.enrollmentId ? 'Outstanding balance:' : 'Course:'} {batch.course?.title}
          </DialogDescription>
        </DialogHeader>

        <div className="px-8 pb-8 space-y-6">
          {/* Price Adjustment Matrix */}
          <div className="p-6 rounded-3xl bg-muted/50 border border-border dark:border-border/50 space-y-4">
             <div className="flex justify-between items-end">
                <div className="space-y-1">
                   <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground dark:text-muted-foreground/40 block">{batch.enrollmentId ? 'Outstanding balance' : 'Course price'}</span>
                   <span className={discountInfo ? "text-sm text-muted-foreground dark:text-muted-foreground/30 line-through font-bold" : "text-2xl font-black italic text-foreground tracking-tighter"}>
                      ৳ {basePrice.toLocaleString()}
                   </span>
                </div>
                {discountInfo && (
                   <div className="text-right space-y-1">
                      <span className="text-[10px] font-black uppercase tracking-widest text-brand-700 dark:text-brand-500/60 block">Final Price</span>
                      <span className="text-3xl font-black italic text-brand-700 dark:text-brand-400 tracking-tighter leading-none animate-in zoom-in-50 duration-300">
                         ৳ {finalPrice.toLocaleString()}
                      </span>
                   </div>
                )}
             </div>

              {!batch.enrollmentId && (
                <div className="pt-4 border-t border-border dark:border-border/50 space-y-3">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground dark:text-muted-foreground/60">Coupon Code</Label>
                    <div className="flex gap-2">
                      <Input
                        placeholder="ENTER CODE..."
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                        className="bg-muted/50 border-border rounded-xl h-10 text-[10px] font-black uppercase tracking-widest focus:border-brand-500/50"
                      />
                      <Button
                        variant="secondary"
                        onClick={handleValidateCoupon}
                        disabled={isValidating || !couponCode}
                        className="h-10 px-4 rounded-xl text-[10px] font-bold uppercase"
                      >
                          {isValidating ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Sync'}
                      </Button>
                    </div>
                </div>
              )}
          </div>

          {/* Payment Protocol Data */}
          <div className="space-y-4">
             <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground dark:text-muted-foreground/60">Payment Method</Label>
                   <Select onValueChange={setPaymentMethod} value={paymentMethod}>
                      <SelectTrigger className="bg-muted/50 border-border rounded-xl h-10 text-[10px] font-bold uppercase focus:border-brand-500/50">
                         <SelectValue placeholder="METHOD..." />
                      </SelectTrigger>
                      <SelectContent className="bg-popover border-border">
                         <SelectItem value="bkash">BKASH</SelectItem>
                         <SelectItem value="nagad">NAGAD</SelectItem>
                         <SelectItem value="rocket">ROCKET</SelectItem>
                      </SelectContent>
                   </Select>
                </div>
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground dark:text-muted-foreground/60">Transaction ID (TxID)</Label>
                   <Input
                     placeholder="TRX-XXXX..."
                     value={transactionId}
                     onChange={(e) => setTransactionId(e.target.value)}
                     className="bg-muted/50 border-border rounded-xl h-10 text-[10px] font-black uppercase tracking-widest focus:border-brand-500/50"
                   />
                </div>
             </div>

             <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground dark:text-muted-foreground/60">Sender Phone Number</Label>
                <Input
                  placeholder="017XXXXXXXX"
                  value={senderNumber}
                  onChange={(e) => setSenderNumber(e.target.value)}
                  className="bg-muted/50 border-border rounded-xl h-10 text-[10px] font-black uppercase tracking-widest focus:border-brand-500/50"
                />
             </div>

             <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/10 flex gap-3">
                <Wallet className="h-4 w-4 text-amber-700 dark:text-amber-500 shrink-0 mt-0.5" />
                <p className="text-[9px] text-amber-700 dark:text-amber-500/80 font-bold leading-relaxed uppercase tracking-wider">
                   {isPaymentNumbersLoading ? 'Loading payment details…' : !paymentMethod ? 'Select a payment method to see the configured payment number.' : gatewayConfigured ? <>Send exactly <strong>৳{finalPrice.toLocaleString()}</strong> to <strong>{gatewayNumber}</strong>, then submit your transaction ID for verification.</> : 'Payment number unavailable. Contact the accounts office before sending money.'}
                </p>
             </div>
          </div>

          <Button
            onClick={handleSubmit}
            disabled={requestMutation.isPending || !gatewayConfigured || isPaymentNumbersLoading}
            className="w-full h-14 rounded-2xl bg-brand-500 hover:bg-brand-600 text-black text-xs font-black uppercase tracking-[0.3em] transition-all shadow-xl shadow-brand-500/20"
          >
             {requestMutation.isPending ? <Loader2 className="h-5 w-5 animate-spin" /> : (
                <span className="flex items-center gap-2">
                   Submit Payment <ArrowRight className="h-4 w-4" />
                </span>
             )}
          </Button>

          <div className="flex items-center justify-center gap-2 pt-2 opacity-40">
             <ShieldCheck className="h-3.5 w-3.5" />
             <span className="text-[8px] font-black uppercase tracking-widest">Secure Payment Ready</span>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
