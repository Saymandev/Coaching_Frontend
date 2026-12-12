'use client';

import { useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Enrollment, EnrollmentFormData, enrollmentSchema } from '@/types/enrollment';
import { useBatches } from '@/hooks/api/use-batches';
import { useStudents } from '@/hooks/api/use-students';
import { useCourses } from '@/hooks/api/use-courses';
import { useEnrollments } from '@/hooks/api/use-enrollments';
import { useDebounce } from '@/hooks/use-debounce';
import { PaymentDeadlineField, deadlineFromPreset } from './payment-deadline-field';
import { StudentForm } from '@/modules/student/components/student-form';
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
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Loader2, Check, Zap, UserPlus, BookOpen, Search, ChevronsUpDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState, useCallback } from 'react';
import api from '@/lib/api-client';
import { toast } from '@/hooks/use-toast';

interface EnrollmentFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: EnrollmentFormData) => void;
  initialData?: Enrollment | null;
  isLoading?: boolean;
}

export function EnrollmentForm({ open, onOpenChange, onSubmit, initialData, isLoading }: EnrollmentFormProps) {
  const { courses, isLoading: isCoursesLoading } = useCourses();
  const { batches, isLoading: isBatchesLoading } = useBatches();
  const [selectedCourseId, setSelectedCourseId] = useState<string>('');
  const [studentSearch, setStudentSearch] = useState('');
  const debouncedStudentSearch = useDebounce(studentSearch, 300);

  const { students, isLoading: isStudentsLoading, refetch: refetchStudents, createStudent } = useStudents({
    limit: 100,
    search: debouncedStudentSearch || undefined
  });

  const form = useForm<EnrollmentFormData>({
    resolver: zodResolver(enrollmentSchema),
    defaultValues: {
      student: '',
      batch: '',
      enrollmentType: 'manual',
      modalityChoice: 'full',
      totalAmount: 0,
      paidAmount: 0,
      overdueDate: deadlineFromPreset('7'),
      autoRestrictOnOverdue: true,
      status: 'PENDING',
    },
  });

  const filteredBatches = batches?.filter((b: any) => 
    !selectedCourseId || (b.course?._id || b.course) === selectedCourseId
  ) || [];

  const selectedBatchId = form.watch('batch');
  const watchTotal = form.watch('totalAmount');
  const watchPaid = form.watch('paidAmount');
  const watchCoupon = form.watch('couponCode');
  const watchStudent = form.watch('student');

  const { enrollments } = useEnrollments(
    watchStudent ? { student: watchStudent, limit: 100 } : undefined
  );

  const { enrollments: batchEnrollments } = useEnrollments(
    selectedBatchId ? { batchId: selectedBatchId, limit: 1000 } : undefined
  );

  const [isValidating, setIsValidating] = useState(false);
  const watchDeadline = form.watch('overdueDate') || '';
  const watchAutoRestrict = form.watch('autoRestrictOnOverdue') === true;
  const [discountInfo, setDiscountInfo] = useState<{ discount: number, final: number } | null>(null);
  const remainingDue = Math.max(0, (discountInfo?.final ?? (watchTotal - (initialData?.discountAmount || 0))) - watchPaid);
  const submitWithDeadline = (data: EnrollmentFormData) => {
    if (remainingDue > 0 && data.autoRestrictOnOverdue && !data.overdueDate) {
      form.setError('overdueDate', { message: 'Choose a payment due date.' });
      return;
    }
    onSubmit({ ...data, ...(remainingDue <= 0 ? { overdueDate: '', autoRestrictOnOverdue: false } : {}) });
  };
  const [isNewUserFormOpen, setIsNewUserFormOpen] = useState(false);
  const [isStudentSelectOpen, setIsStudentSelectOpen] = useState(false);
  const [selectedStudentData, setSelectedStudentData] = useState<any>(null);
  const studentSearchRef = useRef<HTMLInputElement>(null);

  // Auto-open student selector when dialog opens for new enrollments
  useEffect(() => {
    if (open && !initialData) {
      // Small delay to let the dialog animate in first
      const timer = setTimeout(() => {
        setIsStudentSelectOpen(true);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [open, initialData]);

  const handleValidateCoupon = async () => {
    if (!watchCoupon || !watchTotal) {
      toast({ title: 'Input Required', description: 'Total value and Token are necessary.', variant: 'destructive' });
      return;
    }

    setIsValidating(true);
    const selectedBatch = batches?.find((b: any) => b._id === selectedBatchId);
    
    try {
      const { data } = await api.post(`/payment/coupon/validate`, {
        code: watchCoupon,
        amount: watchTotal,
        studentId: watchStudent || undefined,
        batchId: selectedBatchId || undefined,
        courseId: selectedBatch?.course?._id || undefined
      });
      setDiscountInfo({ discount: data.discountAmount, final: data.finalAmount });
      
      // Auto-update paidAmount if it was matching the total (Full Pay mode)
      if (watchPaid === watchTotal) {
        form.setValue('paidAmount', data.finalAmount);
      }
      
      toast({ title: 'Promotional Sync', description: `Discount applied: ৳${data.discountAmount}` });
    } catch (error: any) {
      setDiscountInfo(null);
      toast({ title: 'Invalid coupon', description: error.response?.data?.message || 'This coupon is not valid for the selected batch.', variant: 'destructive' });
    } finally {
      setIsValidating(false);
    }
  };

  const handleCreateStudentOnFly = async (studentData: any) => {
    const payload: any = { ...studentData };
    
    if (payload.guardian === 'none' || payload.guardian === '') {
      delete payload.guardian;
    }
    
    if (!payload.createGuardianProfile) {
      delete payload.guardianEmail;
      delete payload.guardianPassword;
    }

    if (payload.password === '') {
      delete payload.password;
    }

    try {
      await createStudent.mutateAsync(payload);
      // Refetch students to ensure the new one appears in the list
      await refetchStudents();
      toast({ title: 'User Created', description: 'Student profile created quickly.' });
      setIsNewUserFormOpen(false);
    } catch (error) {
       // Handled in hook
    }
  };

  // Effect to auto-select student after fly-mode creation
  useEffect(() => {
    if (!watchStudent && students?.length > 0 && !isNewUserFormOpen) {
       // Optional: logic to find the newest student and select it
    }
  }, [students, isNewUserFormOpen, watchStudent]);

  useEffect(() => {
    setDiscountInfo(null);
    if (initialData) {
      setSelectedStudentData(initialData.student || null);
      const courseId = (initialData.batch as any)?.course?._id || (initialData.batch as any)?.course || '';
      setSelectedCourseId(courseId);
      
      form.reset({
        student: initialData.student?._id || '',
        batch: initialData.batch?._id || '',
        enrollmentType: initialData.enrollmentType || 'manual',
        modalityChoice: initialData.modalityChoice || 'full',
        totalAmount: initialData.totalAmount || 0,
        paidAmount: initialData.paidAmount || 0,
        overdueDate: initialData.overdueDate ? new Date(initialData.overdueDate).toISOString().split('T')[0] : '',
        autoRestrictOnOverdue: initialData.autoRestrictOnOverdue === true,
        status: initialData.status || 'PENDING',
      });
    } else {
      setSelectedCourseId('');
      form.reset({
        student: '',
        batch: '',
        enrollmentType: 'manual',
        modalityChoice: 'full',
        totalAmount: 0,
        paidAmount: 0,
        overdueDate: deadlineFromPreset('7'),
      autoRestrictOnOverdue: true,
        status: 'PENDING',
      });
    }
  }, [initialData, form, open]);

  // --- Auto-Price Synthesis ---
  useEffect(() => {
    if (selectedBatchId && !initialData) {
      const selectedBatch = batches?.find((b: any) => b._id === selectedBatchId);
      if (selectedBatch) {
        // Use batch-specific price if set, otherwise fall back to course price
        const effectivePrice = selectedBatch.price ?? selectedBatch.course?.price ?? 0;
        if (effectivePrice > 0) {
          form.setValue('totalAmount', effectivePrice);
          form.setValue('paidAmount', effectivePrice); // Default to full pay for easy entry
        }
      }
    }
  }, [selectedBatchId, batches, form, initialData]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] border-border/50 bg-card shadow-2xl p-0 overflow-hidden gap-0 rounded-[2rem] sm:p-0">
        <DialogHeader className="sr-only">
          <DialogTitle className="text-3xl font-black uppercase italic tracking-tighter">
            {initialData ? 'Update' : 'Create'} <span className="text-brand-500">Enrollment</span>
          </DialogTitle>
          <DialogDescription className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60">
            {initialData 
              ? 'Update an existing student enrollment.' 
              : 'Enroll a student in a batch.'}
          </DialogDescription>
        </DialogHeader>

        <div className="px-3 pt-12 pb-4 sm:px-4 sm:pb-5 max-h-[85dvh] overflow-y-auto no-scrollbar">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(submitWithDeadline)} className="space-y-6 pt-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="student"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel className="flex items-center justify-between mb-2">
                         <span>Student</span>
                         <Button 
                           type="button" 
                           variant="ghost" 
                           onClick={() => setIsNewUserFormOpen(true)}
                           className="h-6 px-2 rounded-lg bg-blue-500/10 text-blue-500 hover:bg-blue-500 hover:text-black transition-all gap-1 text-[8px] font-black uppercase"
                         >
                            <UserPlus className="h-3 w-3" /> Quick Create
                         </Button>
                      </FormLabel>
                      
                      <Popover open={isStudentSelectOpen} onOpenChange={setIsStudentSelectOpen}>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant="outline"
                              role="combobox"
                              className={cn(
                                "w-full justify-between bg-muted/50 border-border rounded-xl h-10 focus:border-brand-500/50 font-normal",
                                !field.value && "text-muted-foreground"
                              )}
                            >
                              {field.value
                                ? selectedStudentData?.user?.fullName || students?.find((s: any) => s._id === field.value)?.user?.fullName || "Select STUDENT..."
                                : "Select STUDENT..."}
                              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0 bg-card border-border rounded-2xl shadow-2xl overflow-hidden" align="start">
                          <div className="flex items-center border-b border-border/50 px-3 py-2 bg-muted/50">
                            <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
                            <input
                              ref={studentSearchRef}
                              autoFocus
                              className="flex h-8 w-full rounded-md bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50"
                              placeholder="Search by name or email..."
                              value={studentSearch}
                              onChange={(e) => setStudentSearch(e.target.value)}
                            />
                          </div>
                           <ScrollArea className="h-72">
                             <div className="p-1">
                               {students?.map((student: any) => {
                                 const isAlreadyEnrolled = batchEnrollments?.some(
                                   (env: any) => (env.student?._id || env.student) === student._id
                                 );

                                 return (
                                   <div
                                     key={student._id}
                                     onClick={() => {
                                       field.onChange(student._id);
                                       setSelectedStudentData(student);
                                       setIsStudentSelectOpen(false);
                                       setStudentSearch('');
                                     }}
                                     className={cn(
                                       "relative flex cursor-pointer select-none items-center rounded-lg px-3 py-2.5 text-xs outline-none hover:bg-muted transition-colors gap-3",
                                       field.value === student._id && "bg-brand-500/10 text-brand-500 font-bold"
                                     )}
                                   >
                                     <div className="flex-1 overflow-hidden">
                                       <div className="flex items-center gap-2">
                                         <p className="truncate font-bold uppercase tracking-tight">{student.user?.fullName}</p>
                                         {isAlreadyEnrolled && (
                                           <span className="px-1.5 py-0.5 rounded bg-brand-500/10 text-brand-500 border border-brand-500/20 text-[8px] font-black uppercase tracking-widest shrink-0">
                                             Enrolled
                                           </span>
                                         )}
                                       </div>
                                       <p className="truncate text-[10px] opacity-40 lowercase">{student.user?.email}</p>
                                     </div>
                                     {field.value === student._id && <Check className="h-4 w-4 shrink-0" />}
                                   </div>
                                 );
                               })}
                               {(!students || students.length === 0) && (
                                 <div className="py-6 text-center text-xs text-muted-foreground italic opacity-50">
                                   No STUDENT detected matching this query.
                                 </div>
                               )}
                             </div>
                           </ScrollArea>
                         </PopoverContent>
                       </Popover>
                       <FormMessage className="text-[9px] uppercase font-bold text-red-400" />
                       
                       {watchStudent && enrollments && (
                         <div className="mt-3 p-4 rounded-xl border border-border/50 bg-muted/30 space-y-3 animate-in fade-in duration-300">
                           <div className="flex items-center justify-between border-b border-border/50 pb-2">
                             <h4 className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/60">Active Enrollments</h4>
                             <span className="text-[8px] font-black text-brand-500 uppercase tracking-widest bg-brand-500/10 px-2 py-0.5 rounded-full border border-brand-500/20">Active</span>
                           </div>
                           
                           {enrollments.length > 0 && (
                             <div className="flex items-center gap-2 p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-500 text-[10px] font-bold uppercase tracking-wider">
                               <span>⚠️ NOTICE: This student is already enrolled in another batch!</span>
                             </div>
                           )}

                           {enrollments.length === 0 ? (
                             <p className="text-[9px] font-bold text-amber-500/70 uppercase tracking-widest italic py-1">No active enrollments found for this student.</p>
                           ) : (
                             <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-32 overflow-y-auto no-scrollbar">
                               {enrollments.map((env: any) => {
                                 const batchName = env.batch?.name || 'Batch';
                                 const courseName = env.batch?.course?.title || env.course?.title || 'Curriculum';
                                 return (
                                   <div key={env._id} className="p-2 rounded-lg border border-border/50 bg-muted/50 flex flex-col justify-between gap-1">
                                     <div className="flex flex-col">
                                       <span className="text-[9px] font-black uppercase tracking-tight text-white/90 truncate">{courseName}</span>
                                       <span className="text-[8px] font-bold text-muted-foreground uppercase">{batchName}</span>
                                     </div>
                                     <div className="flex items-center justify-between mt-1 pt-1 border-t border-border/50">
                                       <span className="text-[8px] font-bold uppercase tracking-wider text-brand-400">🟢 Enrolled</span>
                                       <span className="text-[8px] font-black text-foreground/80 uppercase">
                                         {env.status}
                                       </span>
                                     </div>
                                   </div>
                                 );
                               })}
                             </div>
                           )}
                         </div>
                       )}
                    </FormItem>
                  )}
                />

                <div className="space-y-2">
                  <FormLabel className="flex items-center gap-2">
                    <BookOpen className="h-3 w-3 text-brand-500" /> Course (Filter)
                  </FormLabel>
                  <Select onValueChange={setSelectedCourseId} value={selectedCourseId}>
                    <SelectTrigger className="bg-muted/50 border-border rounded-xl h-10 focus:border-brand-500/50">
                      <SelectValue placeholder={isCoursesLoading ? "Scanning..." : "Select curriculum..."} />
                    </SelectTrigger>
                    <SelectContent className="bg-background border-border">
                      <SelectItem value="none" className="text-[10px] font-black uppercase tracking-widest opacity-40 italic">All Courses</SelectItem>
                      {courses?.map((course: any) => (
                        <SelectItem key={course._id} className="text-xs" value={course._id}>
                          {course.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <FormField
                  control={form.control}
                  name="batch"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Batch</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-muted/50 border-border rounded-xl h-10 focus:border-brand-500/50">
                            <SelectValue placeholder={isBatchesLoading ? "Scanning..." : "Select cohort..."} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="bg-background border-border max-h-64">
                          {filteredBatches.map((batch: any) => (
                            <SelectItem key={batch._id} className="text-xs" value={batch._id}>
                              {batch.name} ({batch.course?.title || 'No Course Link'})
                            </SelectItem>
                          ))}
                          {filteredBatches.length === 0 && (
                            <div className="p-4 text-center text-[10px] font-black uppercase tracking-widest opacity-20 italic">
                               No active batches found for this course.
                            </div>
                          )}
                        </SelectContent>
                      </Select>
                      <FormMessage className="text-[9px] uppercase font-bold text-red-400" />
                    </FormItem>
                  )}
                />
              </div>

              <div className="p-4 rounded-xl border border-border/50 bg-muted/50 space-y-4">
                <h4 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground border-b border-border/50 pb-2">Financial Details</h4>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="enrollmentType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Enrollment Type</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                          <FormControl>
                            <SelectTrigger className="bg-muted/50 border-border rounded-xl h-10 focus:border-brand-500/50">
                              <SelectValue placeholder="Mode..." />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="bg-background border-border">
                            <SelectItem value="onlinePurchase">ONLINE PURCHASE</SelectItem>
                            <SelectItem value="manual">MANUAL</SelectItem>
                          </SelectContent>
                        </Select>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="modalityChoice"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Payment Type</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                          <FormControl>
                            <SelectTrigger className="bg-muted/50 border-border rounded-xl h-10 focus:border-brand-500/50">
                              <SelectValue placeholder="Mechanism..." />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="bg-background border-border">
                            <SelectItem value="full">ONE-TIME</SelectItem>
                            <SelectItem value="installments">INSTALLMENTS</SelectItem>
                          </SelectContent>
                        </Select>
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="totalAmount"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Total Amount (৳)</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            {...field} 
                            onChange={(e) => field.onChange(Number(e.target.value))}
                          />
                        </FormControl>
                        <FormMessage className="text-[9px] uppercase font-bold text-red-400" />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="paidAmount"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Paid Amount (৳)</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            {...field} 
                            onChange={(e) => field.onChange(Number(e.target.value))}
                          />
                        </FormControl>
                        <FormMessage className="text-[9px] uppercase font-bold text-red-400" />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="couponCode"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Coupon Code</FormLabel>
                        <div className="flex gap-2">
                          <FormControl>
                            <Input placeholder="Code..." {...field} className="uppercase font-black border-brand-500/20" />
                          </FormControl>
                          <Button 
                            type="button" 
                            onClick={handleValidateCoupon}
                            disabled={isValidating || !field.value}
                            variant="secondary"
                            className="h-10 px-4 rounded-xl font-black text-[10px] uppercase tracking-widest"
                          >
                            {isValidating ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Apply'}
                          </Button>
                        </div>
                      </FormItem>
                    )}
                  />
                </div>

                {discountInfo && (
                  <div className="p-4 rounded-xl bg-brand-500/5 border border-brand-500/20 flex justify-between items-center animate-in slide-in-from-top-1 duration-300">
                     <div className="flex items-center gap-2">
                        <Check className="h-3.5 w-3.5 text-brand-500" />
                        <span className="text-[10px] font-black uppercase text-brand-500 tracking-widest">Discount Applied</span>
                     </div>
                     <div className="text-right">
                        <span className="text-[9px] uppercase font-black text-brand-500/60 block leading-none">Final Amount</span>
                        <span className="text-lg font-black italic tracking-tighter text-brand-400">৳ {discountInfo.final.toLocaleString()}</span>
                     </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="status"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Status</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-muted/50 border-border rounded-xl h-10 focus:border-brand-500/50">
                            <SelectValue placeholder="Status..." />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="bg-background border-border">
                          <SelectItem value="PENDING">PENDING</SelectItem>
                          <SelectItem value="ACTIVE">ACTIVE</SelectItem>
                          <SelectItem value="PAID_IN_FULL">PAID_IN_FULL</SelectItem>
                          <SelectItem value="OVERDUE">OVERDUE</SelectItem>
                          <SelectItem value="CANCELLED">CANCELLED</SelectItem>
                          <SelectItem value="BLOCKED">BLOCKED</SelectItem>
                          <SelectItem value="COMPLETED">COMPLETED</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />

              </div>
              <PaymentDeadlineField due={remainingDue} date={watchDeadline} enabled={watchAutoRestrict} existing={!!initialData}
                onDate={value => { form.setValue('overdueDate', value); form.clearErrors('overdueDate'); }}
                onEnabled={value => form.setValue('autoRestrictOnOverdue', value)} />
              {form.formState.errors.overdueDate?.message && <p role="alert" className="text-sm text-red-500">{form.formState.errors.overdueDate.message}</p>}

              <div className="flex justify-end pt-4">
                 <Button 
                   type="submit" 
                   disabled={isLoading || isBatchesLoading || isStudentsLoading}
                   className="h-12 px-8 rounded-xl bg-brand-500 hover:bg-brand-600 text-black text-[11px] font-black uppercase tracking-[0.3em] transition-all shadow-xl shadow-brand-500/20"
                 >
                   {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : (initialData ? 'Update Enrollment' : 'Create Enrollment')}
                 </Button>
              </div>
            </form>
          </Form>
        </div>
      </DialogContent>

      <Dialog open={isNewUserFormOpen} onOpenChange={setIsNewUserFormOpen}>
        <DialogContent className="max-w-3xl bg-card border-border rounded-[2rem] p-8 overflow-hidden">
          <DialogHeader className="mb-6">
            <DialogTitle className="text-3xl font-black uppercase italic tracking-tighter">
              Quick <span className="text-blue-500">Create</span>
            </DialogTitle>
            <DialogDescription className="text-xs font-bold uppercase tracking-widest text-muted-foreground/50">
              Create a new student profile quickly.
            </DialogDescription>
          </DialogHeader>
          <div className="max-h-[60vh] overflow-y-auto pr-2 no-scrollbar">
            <StudentForm 
              onSubmit={handleCreateStudentOnFly}
              isLoading={createStudent.isPending}
            />
          </div>
        </DialogContent>
      </Dialog>
    </Dialog>
  );
}
