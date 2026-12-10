'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { studentSchema, StudentFormValues, Student } from '@/types/student';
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
import { ImageUpload } from '@/components/image-upload';
import { Loader2, Save, Zap, Shield, UserPlus, GraduationCap } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Batch } from '@/types/batch';

import { useGuardians } from '@/hooks/api/use-guardians';
import { toLocalBdMobile } from '@/lib/bd-phone';

import { PaymentDeadlineField, deadlineFromPreset } from '@/modules/enrollment/components/payment-deadline-field';

export interface AdmissionDetails {
  batch: string;
  overdueDate?: string;
  autoRestrictOnOverdue?: boolean;
  totalAmount: number;
  paidAmount: number;
  paymentMethod: 'cash' | 'bkash' | 'nagad' | 'rocket' | 'card';
}

interface StudentFormProps {
  initialData?: Student | null;
  onSubmit: (data: StudentFormValues, admission?: AdmissionDetails) => void;
  isLoading?: boolean;
  enableAdmission?: boolean;
  availableBatches?: Batch[];
}

export const StudentForm = ({ initialData, onSubmit, isLoading, enableAdmission = false, availableBatches = [] }: StudentFormProps) => {
  const { guardians } = useGuardians();
  const [batchId, setBatchId] = useState('');
  const [courseFee, setCourseFee] = useState(0);
  const [initialPayment, setInitialPayment] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState<AdmissionDetails['paymentMethod']>('cash');
  const [deadlineDate, setDeadlineDate] = useState(() => deadlineFromPreset('7'));
  const [autoRestrict, setAutoRestrict] = useState(true);
  const [admissionError, setAdmissionError] = useState('');
  const selectedBatch = availableBatches.find((batch) => batch._id === batchId);
  const amountDue = Math.max(0, courseFee - initialPayment);

  const submitStudent = (data: StudentFormValues) => {
    if (!enableAdmission || initialData) {
      onSubmit(data);
      return;
    }
    if (!selectedBatch) {
      setAdmissionError('Choose a batch before adding the student.');
      return;
    }
    if (!Number.isFinite(courseFee) || courseFee < 0 || !Number.isFinite(initialPayment) || initialPayment < 0 || initialPayment > courseFee) {
      setAdmissionError('Enter valid amounts. The initial payment cannot exceed the course fee.');
      return;
    }
    if (amountDue > 0 && autoRestrict && !deadlineDate) {
      setAdmissionError('Choose a payment due date.');
      return;
    }
    setAdmissionError('');
    onSubmit(data, { batch: batchId, totalAmount: courseFee, paidAmount: initialPayment, paymentMethod, overdueDate: amountDue > 0 ? deadlineDate : '', autoRestrictOnOverdue: amountDue > 0 && autoRestrict });
  };
  const form = useForm({
    resolver: zodResolver(studentSchema),
    defaultValues: {
      fullName: '',
      email: '',
      phoneNumber: '',
      studentId: '',
      omrRoll: '',
      type: 'school',
      institutionName: '',
      guardianName: '',
      guardianPhone: '',
      guardianRelation: '',
      sscRoll: '',
      sscRegistration: '',
      hscRoll: '',
      hscRegistration: '',
      board: '',
      avatarUrl: '',
      password: '123456',
      guardian: '',
      createGuardianProfile: false,
    },
  });

  useEffect(() => {
    if (initialData) {
      form.reset({
        fullName: initialData.user?.fullName || initialData.fullName,
        email: initialData.user?.email || initialData.email,
        phoneNumber: initialData.user?.phoneNumber || initialData.phoneNumber,
        studentId: initialData.studentId,
        omrRoll: initialData.omrRoll,
        type: initialData.type,
        institutionName: initialData.institutionName,
        guardianName: initialData.guardianName,
        guardianPhone: initialData.guardianPhone,
        guardianRelation: initialData.guardianRelation,
        sscRoll: initialData.sscRoll,
        sscRegistration: initialData.sscRegistration,
        hscRoll: initialData.hscRoll,
        hscRegistration: initialData.hscRegistration,
        board: initialData.board,
        avatarUrl: initialData.user?.avatarUrl || initialData.avatarUrl,
        guardian: (initialData as any).guardian?._id || (initialData as any).guardian || 'none',
      });
    }
  }, [initialData, form]);

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(submitStudent)} className="space-y-10">
        
        {/* Section 1: Core Identity */}
        <div className="space-y-6">
          <div className="flex items-center gap-3 border-b border-border/50 pb-2">
            <span className="h-2 w-2 rounded-full bg-brand-500" />
            <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-brand-500">Student Details</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField
              control={form.control}
              name="fullName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Full Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter student name..." {...field} value={field.value || ""} className="bg-muted/50 border-border rounded-xl h-12 focus:border-brand-500/50" />
                  </FormControl>
                  <FormMessage className="text-[10px] uppercase font-bold" />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="avatarUrl"
              render={({ field }) => (
                <FormItem className="md:col-span-2">
                  <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Student Image</FormLabel>
                  <FormControl>
                    <ImageUpload 
                      value={field.value || ''} 
                      onChange={field.onChange} 
                    />
                  </FormControl>
                  <FormMessage className="text-[10px] uppercase font-bold" />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Email Address</FormLabel>
                  <FormControl>
                    <Input type="email" autoComplete="new-password" placeholder="example@academy.com" {...field} value={field.value || ""} className="bg-muted/50 border-border rounded-xl h-12 focus:border-brand-500/50" />
                  </FormControl>
                  <FormMessage className="text-[10px] uppercase font-bold" />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="phoneNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Phone Number</FormLabel>
                  <FormControl>
                    <Input placeholder="01XXXXXXXXX" {...field} value={field.value || ""} onBlur={(event) => {
                      field.onBlur();
                      field.onChange(toLocalBdMobile(event.target.value) || event.target.value);
                    }} className="bg-muted/50 border-border rounded-xl h-12 focus:border-brand-500/50" />
                  </FormControl>
                  <FormMessage className="text-[10px] uppercase font-bold" />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="omrRoll"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">OMR Roll Number</FormLabel>
                  <FormControl>
                    <Input placeholder="Auto-generates if empty..." {...field} value={field.value || ""} className="bg-muted/50 border-border rounded-xl h-12 focus:border-brand-500/50" />
                  </FormControl>
                  <FormMessage className="text-[10px] uppercase font-bold" />
                </FormItem>
              )}
            />
          </div>
        </div>

        {/* Section 2: Academic Background */}
        <div className="space-y-6">
          <div className="flex items-center gap-3 border-b border-border/50 pb-2">
            <span className="h-2 w-2 rounded-full bg-blue-500" />
            <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-500">Academic Information</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
            <FormField
              control={form.control}
              name="board"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Education Board</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                    <FormControl>
                      <SelectTrigger className="bg-muted/50 border-border rounded-xl h-12 focus:border-blue-500/50 uppercase text-[10px] font-bold">
                        <SelectValue placeholder="Select Board" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent className="bg-background border-border">
                      {['Dhaka', 'Rajshahi', 'Chittagong', 'Sylhet', 'Cumilla', 'Barisal', 'Jessore', 'Dinajpur', 'Mymensingh', 'Madrasah', 'Technical'].map(b => (
                        <SelectItem key={b} value={b} className="uppercase text-[10px] font-bold">{b} Board</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="sscRoll"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">SSC Roll</FormLabel>
                  <FormControl>
                    <Input placeholder="Roll..." {...field} className="bg-muted/50 border-border rounded-xl h-12 focus:border-blue-500/50" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="sscRegistration"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">SSC Registration</FormLabel>
                  <FormControl>
                    <Input placeholder="Reg..." {...field} className="bg-muted/50 border-border rounded-xl h-12 focus:border-blue-500/50" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="hscRoll"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">HSC Roll</FormLabel>
                  <FormControl>
                    <Input placeholder="Roll..." {...field} className="bg-muted/50 border-border rounded-xl h-12 focus:border-blue-500/50" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="hscRegistration"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">HSC Registration</FormLabel>
                  <FormControl>
                    <Input placeholder="Reg..." {...field} className="bg-muted/50 border-border rounded-xl h-12 focus:border-blue-500/50" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="institutionName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">SCHOOL</FormLabel>
                  <FormControl>
                    <Input placeholder="School/College..." {...field} value={field.value || ""} className="bg-muted/50 border-border rounded-xl h-12 focus:border-blue-500/50" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>

        {/* Section 3: Guardian Oversight */}
        <div className="space-y-6">
          <div className="flex items-center gap-3 border-b border-border/50 pb-2">
            <span className="h-2 w-2 rounded-full bg-amber-500" />
            <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-amber-500">Guardian Details</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField
              control={form.control}
              name="guardian"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-[10px] font-black uppercase tracking-widest text-brand-500">Link Existing Guardian</FormLabel>
                  <Select 
                    onValueChange={(val) => {
                      field.onChange(val);
                      if (val !== 'none') {
                        form.setValue('createGuardianProfile', false);
                      }
                    }} 
                    defaultValue={field.value} 
                    value={field.value}
                  >
                    <FormControl>
                      <SelectTrigger className="bg-brand-500/5 border-brand-500/20 rounded-xl h-12 focus:border-brand-500 text-[10px] font-bold">
                        <SelectValue placeholder="Registered Guardian..." />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent className="bg-background border-border">
                      <SelectItem value="none" className="text-[10px] font-black uppercase tracking-widest opacity-40 italic">No User Linked</SelectItem>
                      {guardians.map((g: any) => (
                        <SelectItem key={g._id} value={g._id} className="text-[10px] font-bold uppercase">
                          {g.fullName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

              <div className="space-y-4">
                <FormField
                  control={form.control}
                  name="createGuardianProfile"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-xl border border-border/50 bg-muted/50 p-4">
                      <div className="space-y-0.5">
                        <FormLabel className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                          <UserPlus className="h-3 w-3 text-amber-500" />
                          Create Guardian Account?
                        </FormLabel>
                        <p className="text-[8px] font-bold text-muted-foreground uppercase">Enable portal access for parent</p>
                      </div>
                      <FormControl>
                        <button
                          type="button"
                          onClick={() => {
                            field.onChange(!field.value);
                            if (!field.value) form.setValue('guardian', 'none');
                          }}
                          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${field.value ? 'bg-amber-500' : 'bg-muted'}`}
                        >
                          <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${field.value ? 'translate-x-6' : 'translate-x-1'}`} />
                        </button>
                      </FormControl>
                    </FormItem>
                  )}
                />

                {form.watch('createGuardianProfile') && (
                  <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-[10px] text-amber-600 dark:text-amber-400 font-medium leading-relaxed animate-in fade-in slide-in-from-top-2 duration-300">
                    <span className="font-bold uppercase tracking-wider block mb-1">Important:</span>
                    The guardian will log in using the <strong>Guardian Phone Number</strong> specified below. 
                    The default password is <strong>123456</strong>. They must set a new password after the first sign-in.
                    <br/><br/>
                    <em>Note: The guardian phone must be different from the student's phone number.</em>
                  </div>
                )}
              </div>
            <div className="p-4 rounded-xl bg-amber-500/5 border border-amber-500/10 flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4">
               <Zap className="h-5 w-5 text-amber-500 shrink-0" />
               <p className="text-[8px] md:text-[9px] font-medium text-amber-500/60 uppercase leading-relaxed">The guardian will be able to see the student's progress and results.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 md:gap-6 pt-2 md:pt-4">
            <FormField
              control={form.control}
              name="guardianName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Guardian Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Parent/Guardian..." {...field} value={field.value || ""} className="bg-muted/50 border-border rounded-xl h-12 focus:border-amber-500/50" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="guardianRelation"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Relationship</FormLabel>
                  <FormControl>
                    <Input placeholder="Father/Mother/Other..." {...field} value={field.value || ""} className="bg-muted/50 border-border rounded-xl h-12 focus:border-amber-500/50" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="guardianPhone"
              render={({ field }) => (
                <FormItem className="sm:col-span-2 md:col-span-1">
                  <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Guardian Phone</FormLabel>
                  <FormControl>
                    <Input placeholder="01XXXXXXXXX" {...field} value={field.value || ""} onBlur={(event) => {
                      field.onBlur();
                      if (!event.target.value.trim()) return;
                      field.onChange(toLocalBdMobile(event.target.value) || event.target.value);
                    }} className="bg-muted/50 border-border rounded-xl h-12 focus:border-amber-500/50" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>



        {enableAdmission && !initialData && (
          <section className="space-y-5 rounded-2xl border border-brand-500/20 bg-brand-500/[0.04] p-4 sm:p-6" aria-label="Course enrollment and payment">
            <div className="flex items-center gap-3">
              <GraduationCap className="h-5 w-5 text-brand-500" />
              <div>
                <h3 className="font-bold text-sm">Course enrollment</h3>
                <p className="text-xs text-muted-foreground">Choose a batch and record any payment received today.</p>
              </div>
            </div>
            <div className="space-y-2">
              <label htmlFor="admission-batch" className="text-xs font-semibold">Batch <span className="text-red-500">*</span></label>
              <Select value={batchId} onValueChange={(value) => {
                setBatchId(value);
                const batch = availableBatches.find((item) => item._id === value);
                setCourseFee(batch?.price ?? batch?.course?.price ?? 0);
                setAdmissionError('');
              }}>
                <SelectTrigger id="admission-batch" className="h-12 rounded-xl bg-background"><SelectValue placeholder="Select a course and batch" /></SelectTrigger>
                <SelectContent>
                  {availableBatches.filter((batch) => batch.status !== 'completed' && batch.status !== 'cancelled' && !batch.isDeleted).map((batch) => (
                    <SelectItem key={batch._id} value={batch._id}>{batch.course?.title || 'Course'} — {batch.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {selectedBatch && <p className="text-xs text-muted-foreground">Course: {selectedBatch.course?.title || 'Course'} · Batch: {selectedBatch.name}</p>}
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label htmlFor="admission-fee" className="text-xs font-semibold">Course fee (৳)</label>
                <Input id="admission-fee" type="number" min="0" step="1" value={Number.isFinite(courseFee) ? courseFee : ''} onChange={(event) => setCourseFee(event.target.value === '' ? Number.NaN : Number(event.target.value))} className="h-12 rounded-xl bg-background" />
              </div>
              <div className="space-y-2">
                <label htmlFor="admission-payment" className="text-xs font-semibold">Initial payment (৳)</label>
                <Input id="admission-payment" type="number" min="0" step="1" max={courseFee} value={Number.isFinite(initialPayment) ? initialPayment : ''} onChange={(event) => setInitialPayment(event.target.value === '' ? Number.NaN : Number(event.target.value))} className="h-12 rounded-xl bg-background" />
              </div>
            </div>
            {initialPayment > 0 && (
              <div className="space-y-2">
                <label htmlFor="admission-method" className="text-xs font-semibold">Payment method</label>
                <Select value={paymentMethod} onValueChange={(value) => setPaymentMethod(value as AdmissionDetails['paymentMethod'])}>
                  <SelectTrigger id="admission-method" className="h-12 rounded-xl bg-background"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cash">Cash</SelectItem><SelectItem value="bkash">bKash</SelectItem><SelectItem value="nagad">Nagad</SelectItem><SelectItem value="rocket">Rocket</SelectItem><SelectItem value="card">Card</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
            <div className="grid grid-cols-3 gap-2 rounded-xl bg-background p-4 text-center">
              <div><p className="text-[11px] text-muted-foreground">Course fee</p><p className="font-bold">৳{Number.isFinite(courseFee) ? courseFee.toLocaleString() : '—'}</p></div>
              <div><p className="text-[11px] text-muted-foreground">Paid today</p><p className="font-bold text-emerald-600">৳{Number.isFinite(initialPayment) ? initialPayment.toLocaleString() : '—'}</p></div>
              <div><p className="text-[11px] text-muted-foreground">Remaining due</p><p className="font-bold text-amber-600">৳{Number.isFinite(amountDue) ? amountDue.toLocaleString() : '—'}</p></div>
            </div>
            <PaymentDeadlineField due={amountDue} date={deadlineDate} enabled={autoRestrict} onDate={setDeadlineDate} onEnabled={setAutoRestrict} />
            {admissionError && <p role="alert" className="text-sm text-red-500">{admissionError}</p>}
          </section>
        )}

        <div className="flex justify-end pt-4">
          <Button 
            type="submit" 
            disabled={isLoading}
            className="w-full md:w-auto bg-brand-500 hover:bg-brand-600 text-black font-black uppercase tracking-widest h-12 md:h-14 px-8 rounded-xl gap-3 shadow-xl shadow-brand-500/20"
          >
            {isLoading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <Save className="h-5 w-5" />
            )}
            {initialData ? 'Save Changes' : enableAdmission ? 'Add Student & Enroll' : 'Add Student'}
          </Button>
        </div>
      </form>
    </Form>
  );
};
