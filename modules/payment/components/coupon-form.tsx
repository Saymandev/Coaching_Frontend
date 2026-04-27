'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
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
import { useStudents } from '@/hooks/api/use-students';
import { useCourses } from '@/hooks/api/use-courses';
import { useBatches } from '@/hooks/api/use-batches';
import { Loader2, Zap, Target } from 'lucide-react';
import { useEffect } from 'react';

const couponSchema = z.object({
  code: z.string().min(3, 'Code must be at least 3 characters').toUpperCase(),
  discountType: z.enum(['percentage', 'fixed']),
  discountValue: z.number().min(1, 'Value must be at least 1'),
  maxUsage: z.number().optional(),
  validUntil: z.string().optional(),
  course: z.string().optional(),
  batch: z.string().optional(),
  student: z.string().optional(),
});

type CouponFormData = z.infer<typeof couponSchema>;

interface CouponFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: CouponFormData) => void;
  isLoading?: boolean;
}

export function CouponForm({ open, onOpenChange, onSubmit, isLoading }: CouponFormProps) {
  const { students, isLoading: isStudentsLoading } = useStudents();
  const { courses, isLoading: isCoursesLoading } = useCourses();
  const { batches, isLoading: isBatchesLoading } = useBatches();

  const form = useForm<CouponFormData>({
    resolver: zodResolver(couponSchema),
    defaultValues: {
      code: '',
      discountType: 'percentage',
      discountValue: 0,
    },
  });

  useEffect(() => {
    if (!open) form.reset();
  }, [open, form]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] border-white/5 bg-[#0a0a0a] shadow-2xl p-0 overflow-hidden gap-0 rounded-[2.5rem]">
        <DialogHeader className="p-10 pb-4">
          <div className="flex items-center gap-3 mb-2 text-emerald-500">
             <Zap className="h-5 w-5 fill-emerald-500" />
             <span className="text-[10px] font-black uppercase tracking-[0.4em]">Promotional Protocol Initializer</span>
          </div>
          <DialogTitle className="text-4xl font-black uppercase italic tracking-tighter">
            Initialize <span className="text-emerald-500">Campaign</span>
          </DialogTitle>
          <DialogDescription className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60 mt-2">
            Define institutional discount markers with optional course or student-level specificity.
          </DialogDescription>
        </DialogHeader>

        <div className="px-10 pb-10 max-h-[70vh] overflow-y-auto no-scrollbar">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 pt-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="code"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Campaign Token (Code)</FormLabel>
                      <FormControl>
                        <Input placeholder="E.G. EID2026" className="uppercase font-black border-emerald-500/20" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="discountType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Metric Type</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger className="bg-white/5 border-white/10 rounded-xl">
                              <SelectValue placeholder="Type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="bg-black border-white/10">
                            <SelectItem value="percentage">PERCENT (%)</SelectItem>
                            <SelectItem value="fixed">FIXED (৳)</SelectItem>
                          </SelectContent>
                        </Select>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="discountValue"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Value</FormLabel>
                        <FormControl>
                          <Input type="number" {...field} onChange={e => field.onChange(Number(e.target.value))} />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              <div className="p-6 rounded-3xl bg-white/[0.02] border border-white/5 space-y-6">
                <div className="flex items-center gap-2 mb-2">
                   <Target className="h-4 w-4 text-emerald-500" />
                   <span className="text-[10px] font-black uppercase tracking-widest text-white/40">Targeting Constraints (Optional)</span>
                </div>

                <FormField
                  control={form.control}
                  name="course"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Restrict to Course</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-white/5 border-white/10 rounded-xl group hover:border-emerald-500/30">
                            <SelectValue placeholder="Global (No restriction)" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="bg-black border-white/10 max-h-60">
                           <SelectItem value="all">Global (Apply to all)</SelectItem>
                           {courses?.map((c: any) => <SelectItem key={c._id} value={c._id}>{c.title}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="batch"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Restrict to Batch</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-white/5 border-white/10 rounded-xl">
                            <SelectValue placeholder="Global (No restriction)" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="bg-black border-white/10 max-h-60">
                           {batches?.map((b: any) => <SelectItem key={b._id} value={b._id}>{b.name}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="student"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Target Dedicated Student (Scholarship)</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-white/5 border-white/10 rounded-xl">
                            <SelectValue placeholder="Public Campaign" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="bg-black border-white/10 max-h-60">
                           {students?.map((s: any) => (
                             <SelectItem key={s._id} value={s._id}>{s.user?.fullName} ({s.studentId})</SelectItem>
                           ))}
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                 <FormField
                   control={form.control}
                   name="maxUsage"
                   render={({ field }) => (
                     <FormItem>
                       <FormLabel>Global Usage Limit</FormLabel>
                       <FormControl>
                         <Input type="number" placeholder="Infinite if empty" {...field} onChange={e => field.onChange(Number(e.target.value))} />
                       </FormControl>
                     </FormItem>
                   )}
                 />
                 <FormField
                   control={form.control}
                   name="validUntil"
                   render={({ field }) => (
                     <FormItem>
                       <FormLabel>Expiration Temporal marker</FormLabel>
                       <FormControl>
                         <Input type="date" {...field} />
                       </FormControl>
                     </FormItem>
                   )}
                 />
              </div>

              <div className="flex justify-end pt-6">
                <Button 
                  type="submit" 
                  disabled={isLoading}
                  className="h-14 px-10 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-black text-[11px] font-black uppercase tracking-[0.4em] transition-all shadow-2xl shadow-emerald-500/20"
                >
                  {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Synchronize Campaign'}
                </Button>
              </div>
            </form>
          </Form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
