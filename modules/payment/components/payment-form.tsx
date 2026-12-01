'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { PaymentFormData, paymentSchema } from '@/types/payment';
import { useStudents } from '@/hooks/api/use-students';
import { useCourses } from '@/hooks/api/use-courses';
import { useBatches } from '@/hooks/api/use-batches';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription 
} from '@/components/ui/dialog';
import { 
  Form, 
  FormControl, 
  FormField, 
  FormItem, 
  FormLabel, 
  FormMessage 
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Loader2 } from 'lucide-react';

interface PaymentFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: PaymentFormData) => void;
  isLoading?: boolean;
  initialSelection?: DuePaymentSelection | null;
}

export interface DuePaymentSelection {
  studentId: string;
  studentName: string;
  enrollmentId: string;
  batchId: string;
  dueAmount: number;
}

import { useState } from 'react';
import api from '@/lib/api-client';
import { Badge } from '@/components/ui/badge';
import { toast } from '@/hooks/use-toast';
import { Check, XSquare, Search, ChevronsUpDown } from 'lucide-react';
import { useEnrollments } from '@/hooks/api/use-enrollments';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { useDebounce } from '@/hooks/use-debounce';

export function PaymentForm({ open, onOpenChange, onSubmit, isLoading, initialSelection }: PaymentFormProps) {
  const [isStudentSelectOpen, setIsStudentSelectOpen] = useState(false);
  const [studentSearch, setStudentSearch] = useState('');
  const debouncedStudentSearch = useDebounce(studentSearch, 300);

  const { students, isLoading: isStudentsLoading } = useStudents({ 
    limit: 100,
    search: debouncedStudentSearch || undefined
  });
  
  const { courses, isLoading: isCoursesLoading } = useCourses();
  const { batches, isLoading: isBatchesLoading } = useBatches();

  const form = useForm<PaymentFormData>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      student: '',
      enrollmentId: '',
      item: '',
      itemModel: 'Course',
      amount: 0,
      method: 'cash',
      status: 'completed',
    },
  });

  const watchItemModel = form.watch('itemModel');
  const watchAmount = form.watch('amount');
  const watchCoupon = form.watch('couponCode');
  const watchStudent = form.watch('student');
  const watchItem = form.watch('item');
  const watchEnrollmentId = form.watch('enrollmentId');

  const { enrollments } = useEnrollments(
    watchStudent ? { student: watchStudent, limit: 100 } : undefined
  );

  const [isValidating, setIsValidating] = useState(false);
  const [discountInfo, setDiscountInfo] = useState<{ discount: number, final: number } | null>(null);

  const handleValidateCoupon = async () => {
    if (!watchCoupon || !watchAmount) {
      toast({ title: 'Amount and code required', description: 'Enter a payment amount and discount code.', variant: 'destructive' });
      return;
    }

    setIsValidating(true);
    try {
      const { data } = await api.post(`/payment/coupon/validate`, {
          code: watchCoupon,
          amount: watchAmount,
          studentId: watchStudent || undefined,
          courseId: watchItemModel === 'Course' ? watchItem : undefined,
          batchId: watchItemModel === 'Batch' ? watchItem : undefined
      });
      setDiscountInfo({ discount: data.discountAmount, final: data.finalAmount });
      toast({ title: 'Discount applied', description: `You saved ৳${data.discountAmount}.` });
    } catch (error: any) {
      setDiscountInfo(null);
      toast({ title: 'Could not apply discount', description: error.response?.data?.message || 'This code is not valid for the selected payment.', variant: 'destructive' });
    } finally {
      setIsValidating(false);
    }
  };

  useEffect(() => {
    if (open && initialSelection) {
      form.reset({
        student: initialSelection.studentId,
        enrollmentId: initialSelection.enrollmentId,
        item: initialSelection.batchId,
        itemModel: 'Batch',
        amount: initialSelection.dueAmount,
        method: 'cash',
        status: 'completed',
      });
      setStudentSearch('');
    } else if (!open) {
      form.reset();
    }
  }, [open, initialSelection, form]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[95vw] sm:max-w-[700px] border-border/50 bg-card shadow-2xl p-0 overflow-hidden gap-0 rounded-[1.5rem] md:rounded-[2rem]">
        <DialogHeader className="p-6 md:p-8 pb-4">
          <DialogTitle className="text-2xl md:text-3xl font-black uppercase italic tracking-tighter">
            Record a <span className="text-brand-500">Payment</span>
          </DialogTitle>
          <DialogDescription className="text-[10px] md:text-xs font-bold uppercase tracking-widest text-muted-foreground/60">
            Select a student and batch to collect a payment or settle an outstanding balance.
          </DialogDescription>
        </DialogHeader>

        <div className="px-6 md:px-8 pb-6 md:pb-8 max-h-[80vh] overflow-y-auto no-scrollbar">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 pt-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="student"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                       <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2">Student</FormLabel>
                      <Popover open={isStudentSelectOpen} onOpenChange={setIsStudentSelectOpen}>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant="outline"
                              role="combobox"
                              className={cn(
                                "w-full justify-between bg-muted/50 border-border rounded-xl h-11 md:h-12 uppercase text-[10px] font-bold text-left px-3 hover:bg-muted hover:text-foreground transition-colors",
                                !field.value && "text-muted-foreground"
                              )}
                            >
                              {field.value
                                 ? students?.find((s: any) => s._id === field.value)?.user?.fullName || (initialSelection?.studentId === field.value ? initialSelection.studentName : 'Selected student')
                                : "Select student..."}
                              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0 bg-card border-border rounded-2xl shadow-2xl overflow-hidden" align="start">
                          <div className="flex items-center border-b border-border/50 px-3 py-2 bg-muted/50">
                            <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
                            <input
                              className="flex h-8 w-full rounded-md bg-transparent py-3 text-xs outline-none placeholder:text-muted-foreground"
                               placeholder="Search by roll, name, or phone..."
                              value={studentSearch}
                              onChange={(e) => setStudentSearch(e.target.value)}
                            />
                          </div>
                           <ScrollArea className="h-72">
                             <div className="p-1">
                               {students?.map((student: any) => (
                                 <div
                                   key={student._id}
                                   onClick={() => {
                                     field.onChange(student._id);
                                      form.setValue('enrollmentId', '');
                                      form.setValue('item', '');
                                     setIsStudentSelectOpen(false);
                                     setStudentSearch('');
                                   }}
                                   className={cn(
                                     "relative flex cursor-pointer select-none items-center rounded-lg px-3 py-2.5 text-xs outline-none hover:bg-muted transition-colors gap-3",
                                     field.value === student._id && "bg-brand-500/10 text-brand-500 font-bold"
                                   )}
                                 >
                                   <div className="flex-1 overflow-hidden">
                                     <p className="truncate font-bold uppercase tracking-tight">{student.user?.fullName}</p>
                                      <p className="truncate text-[10px] opacity-60">Roll: {student.omrRoll || student.studentId || '—'} · {student.user?.phoneNumber || student.user?.email}</p>
                                   </div>
                                   {field.value === student._id && <Check className="h-4 w-4 shrink-0" />}
                                 </div>
                               ))}
                               {(!students || students.length === 0) && (
                                 <div className="py-6 text-center text-xs text-muted-foreground italic opacity-50">
                                    No matching students found.
                                 </div>
                               )}
                             </div>
                           </ScrollArea>
                        </PopoverContent>
                      </Popover>
                      <FormMessage className="text-[9px] uppercase font-bold text-red-400" />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="itemModel"
                  render={({ field }) => (
                    <FormItem>
                       <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Payment for</FormLabel>
                       <Select onValueChange={(value) => { field.onChange(value); form.setValue('item', ''); form.setValue('enrollmentId', ''); }} value={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-muted/50 border-border rounded-xl h-11 md:h-12 uppercase text-[10px] font-bold">
                           <SelectValue placeholder="Select a category" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="bg-background border-border">
                           <SelectItem value="Course" className="text-[10px] font-bold uppercase">Course</SelectItem>
                           <SelectItem value="Batch" className="text-[10px] font-bold uppercase">Batch</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />
              </div>

              {watchStudent && enrollments && (
                <div className="p-4 rounded-xl border border-border/50 bg-muted/30 space-y-3 animate-in fade-in duration-300">
                  <div className="flex items-center justify-between border-b border-border/50 pb-2">
                     <h4 className="text-xs font-semibold text-muted-foreground">Student's enrollments</h4>
                     <span className="text-[10px] font-medium text-brand-500">Choose a balance to collect</span>
                  </div>
                  {enrollments.length === 0 ? (
                     <p className="text-xs text-muted-foreground">This student has no enrollments yet.</p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-32 overflow-y-auto no-scrollbar">
                      {enrollments.map((env: any) => {
                        const batchName = env.batch?.name || 'Batch';
                         const courseTitle = env.batch?.course?.title || 'Course';
                         const balance = Math.max(0, env.balanceAmount ?? env.totalAmount - env.paidAmount);
                         const isFullyPaid = balance === 0;
                        return (
                           <button type="button"
                            key={env._id} 
                             disabled={isFullyPaid || env.status === 'CANCELLED' || env.status === 'BLOCKED'}
                             onClick={() => {
                               form.setValue('itemModel', 'Batch');
                               form.setValue('item', env.batch?._id || '');
                               form.setValue('enrollmentId', env._id);
                               form.setValue('amount', balance);
                             }}
                            className={cn(
                               "text-left text-[10px] font-medium py-3 px-3 rounded-lg border flex flex-col justify-center gap-1 disabled:opacity-60",
                              isFullyPaid 
                                ? "bg-brand-500/5 border-brand-500/10 text-brand-400" 
                                 : watchEnrollmentId === env._id ? "bg-brand-500/10 border-brand-500 text-brand-500" : "bg-amber-500/5 border-amber-500/10 text-amber-500"
                            )}
                          >
                            <div className="flex items-center gap-1.5 font-black truncate">
                              <span className={cn("h-1.5 w-1.5 rounded-full bg-current", isFullyPaid && "animate-pulse")} />
                              <span className="truncate">{courseTitle}</span>
                            </div>
                            <div className="flex justify-between items-center text-[8px] opacity-80 mt-0.5">
                              <span>Batch: {batchName}</span>
                               <span className="font-extrabold">{isFullyPaid ? "Paid in full" : `Due: ৳${balance.toLocaleString()}`}</span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              <FormField
                control={form.control}
                name="item"
                render={({ field }) => (
                  <FormItem>
                     <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{watchItemModel} name</FormLabel>
                     <Select onValueChange={(value) => { field.onChange(value); form.setValue('enrollmentId', ''); }} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="bg-muted/50 border-border rounded-xl h-11 md:h-12 uppercase text-[10px] font-bold">
                           <SelectValue placeholder={`Select a ${watchItemModel.toLowerCase()}`} />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className="bg-background border-border max-h-60">
                        {watchItemModel === 'Course' 
                          ? courses?.map((c: any) => <SelectItem key={c._id} value={c._id} className="text-[10px] font-bold uppercase">{c.title}</SelectItem>)
                          : batches?.map((b: any) => <SelectItem key={b._id} value={b._id} className="text-[10px] font-bold uppercase">{b.name}</SelectItem>)
                        }
                      </SelectContent>
                    </Select>
                    <FormMessage className="text-[9px] uppercase font-bold text-red-400" />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="amount"
                  render={({ field }) => (
                    <FormItem>
                       <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Amount received (৳)</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                           placeholder="Enter amount" 
                          {...field} 
                          onChange={(e) => field.onChange(Number(e.target.value))}
                          className="bg-muted/50 border-border rounded-xl h-11 md:h-12 text-[10px] font-bold"
                        />
                      </FormControl>
                      <FormMessage className="text-[9px] uppercase font-bold text-red-400" />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="method"
                  render={({ field }) => (
                    <FormItem>
                       <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Payment method</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-muted/50 border-border rounded-xl h-11 md:h-12 uppercase text-[10px] font-bold">
                            <SelectValue placeholder="METHOD..." />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="bg-background border-border">
                           <SelectItem value="cash" className="text-[10px] font-bold uppercase">Cash</SelectItem>
                           <SelectItem value="bkash" className="text-[10px] font-bold uppercase">bKash</SelectItem>
                           <SelectItem value="nagad" className="text-[10px] font-bold uppercase">Nagad</SelectItem>
                           <SelectItem value="rocket" className="text-[10px] font-bold uppercase">Rocket</SelectItem>
                           <SelectItem value="card" className="text-[10px] font-bold uppercase">Card</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage className="text-[9px] uppercase font-bold text-red-400" />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="transactionId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Transaction ID (Optional)</FormLabel>
                      <FormControl>
                         <Input placeholder="Enter transaction ID, if applicable" {...field} className="bg-muted/50 border-border rounded-xl h-11 md:h-12 text-[10px] font-bold" />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="couponCode"
                  render={({ field }) => (
                    <FormItem className="flex-1">
                       <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Discount code</FormLabel>
                      <div className="flex gap-2">
                        <FormControl>
                           <Input placeholder="Enter code" {...field} className="uppercase font-black tracking-widest border-brand-500/20 focus:border-brand-500 bg-muted/50 h-11 md:h-12 text-[10px]" />
                        </FormControl>
                        <Button 
                          type="button" 
                          onClick={handleValidateCoupon}
                          disabled={isValidating || !field.value}
                          variant="secondary"
                          className="h-11 md:h-12 px-4 rounded-xl font-black text-[10px] uppercase tracking-widest"
                        >
                          {isValidating ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Apply'}
                        </Button>
                      </div>
                      <FormMessage className="text-[9px] uppercase font-bold text-red-400" />
                    </FormItem>
                  )}
                />
              </div>

              {discountInfo && (
                <div className="p-4 md:p-6 rounded-xl md:rounded-[1.5rem] bg-brand-500/5 border border-brand-500/20 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 animate-in zoom-in-95 duration-300">
                   <div className="space-y-1">
                      <div className="flex items-center gap-2">
                         <Check className="h-4 w-4 text-brand-500" />
                          <span className="text-[10px] font-black uppercase text-brand-500 tracking-widest">Discount applied</span>
                      </div>
                       <p className="text-[9px] text-muted-foreground uppercase font-bold tracking-widest">The discount has been applied to this payment.</p>
                   </div>
                   <div className="flex items-center gap-6 md:gap-8 w-full sm:w-auto justify-between sm:justify-end">
                      <div className="text-right">
                          <span className="text-[8px] md:text-[9px] uppercase font-black text-muted-foreground/40 block">Before discount</span>
                         <span className="text-[10px] md:text-xs font-black line-through opacity-40">৳ {watchAmount.toLocaleString()}</span>
                      </div>
                      <div className="text-right">
                          <span className="text-[8px] md:text-[9px] uppercase font-black text-brand-500/60 block">After discount</span>
                         <span className="text-lg md:text-xl font-black italic tracking-tighter text-brand-400">৳ {discountInfo.final.toLocaleString()}</span>
                      </div>
                   </div>
                </div>
              )}

              <div className="flex justify-end pt-4">
                 <Button 
                   type="submit" 
                   disabled={isLoading}
                   className="h-12 md:h-14 px-8 rounded-xl bg-brand-500 hover:bg-brand-600 text-black text-[10px] md:text-[11px] font-black uppercase tracking-[0.3em] transition-all shadow-xl shadow-brand-500/20 w-full md:w-auto"
                 >
                    {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Save Payment'}
                 </Button>
              </div>
            </form>
          </Form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
