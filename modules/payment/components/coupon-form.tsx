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
import { Loader2, Zap, Target, Search, ChevronsUpDown, Check } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { useDebounce } from '@/hooks/use-debounce';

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
  const [isStudentSelectOpen, setIsStudentSelectOpen] = useState(false);
  const [studentSearch, setStudentSearch] = useState('');
  const debouncedStudentSearch = useDebounce(studentSearch, 300);

  const { students, isLoading: isStudentsLoading } = useStudents({ 
    limit: 100,
    search: debouncedStudentSearch || undefined
  });
  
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
                    <FormItem className="flex flex-col">
                      <FormLabel className="mb-2">Target Dedicated Student (Scholarship)</FormLabel>
                      <Popover open={isStudentSelectOpen} onOpenChange={setIsStudentSelectOpen}>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant="outline"
                              role="combobox"
                              className={cn(
                                "w-full justify-between bg-white/5 border-white/10 rounded-xl h-10 focus:border-emerald-500/50 font-normal",
                                !field.value && "text-muted-foreground"
                              )}
                            >
                              {field.value
                                ? students?.find((s: any) => s._id === field.value)?.user?.fullName || "Select dedicated student..."
                                : "Public Campaign (All Students)"}
                              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0 bg-[#0a0a0a] border-white/10 rounded-2xl shadow-2xl overflow-hidden" align="start">
                          <div className="flex items-center border-b border-white/5 px-3 py-2 bg-white/5">
                            <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
                            <input
                              className="flex h-8 w-full rounded-md bg-transparent py-3 text-xs outline-none placeholder:text-muted-foreground"
                              placeholder="Search by name or email..."
                              value={studentSearch}
                              onChange={(e) => setStudentSearch(e.target.value)}
                            />
                          </div>
                          <ScrollArea className="h-72">
                            <div className="p-1">
                              <div
                                onClick={() => {
                                  field.onChange('');
                                  setIsStudentSelectOpen(false);
                                  setStudentSearch('');
                                }}
                                className={cn(
                                  "relative flex cursor-pointer select-none items-center rounded-lg px-3 py-2.5 text-xs outline-none hover:bg-white/10 transition-colors gap-3 italic opacity-60",
                                  !field.value && "bg-emerald-500/10 text-emerald-500 font-bold"
                                )}
                              >
                                Public Campaign (All Students)
                              </div>
                              {students?.filter((s: any) => 
                                !studentSearch || 
                                s.user?.fullName?.toLowerCase().includes(studentSearch.toLowerCase()) || 
                                s.user?.email?.toLowerCase().includes(studentSearch.toLowerCase())
                              ).map((student: any) => (
                                <div
                                  key={student._id}
                                  onClick={() => {
                                    field.onChange(student._id);
                                    setIsStudentSelectOpen(false);
                                    setStudentSearch('');
                                  }}
                                  className={cn(
                                    "relative flex cursor-pointer select-none items-center rounded-lg px-3 py-2.5 text-xs outline-none hover:bg-white/10 transition-colors gap-3",
                                    field.value === student._id && "bg-emerald-500/10 text-emerald-500 font-bold"
                                  )}
                                >
                                  <div className="flex-1 overflow-hidden">
                                    <p className="truncate font-bold uppercase tracking-tight">{student.user?.fullName}</p>
                                    <p className="truncate text-[10px] opacity-40 lowercase">{student.user?.email}</p>
                                  </div>
                                  {field.value === student._id && <Check className="h-4 w-4 shrink-0" />}
                                </div>
                              ))}
                              {students?.filter((s: any) => 
                                !studentSearch || 
                                s.user?.fullName?.toLowerCase().includes(studentSearch.toLowerCase()) || 
                                s.user?.email?.toLowerCase().includes(studentSearch.toLowerCase())
                              ).length === 0 && (
                                <div className="py-6 text-center text-xs text-muted-foreground italic opacity-50">
                                  No personnel detected matching this query.
                                </div>
                              )}
                            </div>
                          </ScrollArea>
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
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
