'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Batch, BatchFormData, batchSchema } from '@/types/batch';
import { useCourses } from '@/hooks/api/use-courses';
import { useTeachers } from '@/hooks/api/use-teachers';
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

interface BatchFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: BatchFormData) => void;
  initialData?: Batch | null;
  isLoading?: boolean;
}

export function BatchForm({ open, onOpenChange, onSubmit, initialData, isLoading }: BatchFormProps) {
  const { courses, isLoading: isCoursesLoading } = useCourses();
  const { teachers, isLoading: isTeachersLoading } = useTeachers();

  const form = useForm<BatchFormData>({
    resolver: zodResolver(batchSchema),
    defaultValues: {
      name: '',
      course: '',
      teacher: '',
      startTime: '',
      days: '',
      maxStudents: 50,
      status: 'upcoming',
      price: undefined,
      isStudentSmsEnabled: true,
      isGuardianSmsEnabled: true,
    },
  });

  useEffect(() => {
    if (initialData) {
      form.reset({
        name: initialData.name,
        course: initialData.course?._id || '',
        teacher: initialData.teacher?._id || '',
        startTime: initialData.startTime || '',
        days: initialData.days?.join(', ') || '',
        maxStudents: initialData.maxStudents,
        status: initialData.status,
        price: initialData.price,
        isStudentSmsEnabled: initialData.isStudentSmsEnabled ?? true,
        isGuardianSmsEnabled: initialData.isGuardianSmsEnabled ?? true,
      });
    } else {
      form.reset({
        name: '',
        course: '',
        teacher: '',
        startTime: '',
        days: '',
        maxStudents: 50,
        status: 'upcoming',
        price: undefined,
        isStudentSmsEnabled: true,
        isGuardianSmsEnabled: true,
      });
    }
  }, [initialData, form, open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[95vw] sm:max-w-[600px] border-border/50 bg-card shadow-2xl p-0 overflow-hidden gap-0 rounded-[1.5rem] md:rounded-[2rem]">
        <DialogHeader className="p-6 md:p-8 pb-4">
          <DialogTitle className="text-2xl md:text-3xl font-black uppercase italic tracking-tighter">
            {initialData ? 'Update' : 'Create'} <span className="text-brand-500">Batch</span>
          </DialogTitle>
          <DialogDescription className="text-[10px] md:text-xs font-bold uppercase tracking-widest text-muted-foreground/60">
            {initialData 
              ? 'Update the details for this batch.' 
              : 'Fill in the details to create a new batch.'}
          </DialogDescription>
        </DialogHeader>

        <div className="px-6 md:px-8 pb-6 md:pb-8 max-h-[80vh] overflow-y-auto no-scrollbar">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 pt-2">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Batch Name</FormLabel>
                    <FormControl>
                      <Input placeholder="E.g., Quantum Batch 01..." {...field} className="bg-muted/50 border-border rounded-xl h-11 md:h-12 focus:border-brand-500/50 uppercase text-[10px] font-bold" />
                    </FormControl>
                    <FormMessage className="text-[9px] uppercase font-bold text-red-400" />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="course"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Course</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-muted/50 border-border rounded-xl h-11 md:h-12 focus:border-brand-500/50 uppercase text-[10px] font-bold">
                            <SelectValue placeholder={isCoursesLoading ? "Loading..." : "Select Course..."} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="bg-background border-border">
                          {courses.map((course: any) => (
                            <SelectItem key={course._id} className="text-[10px] font-bold uppercase" value={course._id}>
                              {course.title}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage className="text-[9px] uppercase font-bold text-red-400" />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="teacher"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Teacher</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-muted/50 border-border rounded-xl h-11 md:h-12 focus:border-brand-500/50 uppercase text-[10px] font-bold">
                            <SelectValue placeholder={isTeachersLoading ? "Loading..." : "Select Teacher..."} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="bg-background border-border">
                          {teachers.map((teacher: any) => (
                            <SelectItem key={teacher._id} className="text-[10px] font-bold uppercase" value={teacher._id}>
                              {teacher.user?.fullName}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage className="text-[9px] uppercase font-bold text-red-400" />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <FormField
                  control={form.control}
                  name="maxStudents"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Max Students</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          {...field} 
                          onChange={(e) => field.onChange(Number(e.target.value))} 
                          className="bg-muted/50 border-border rounded-xl h-11 md:h-12 focus:border-brand-500/50 text-[10px] font-bold"
                        />
                      </FormControl>
                      <FormMessage className="text-[9px] uppercase font-bold text-red-400" />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="status"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Batch Status</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-muted/50 border-border rounded-xl h-11 md:h-12 focus:border-brand-500/50 uppercase text-[10px] font-bold">
                            <SelectValue placeholder="Status..." />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="bg-background border-border">
                          <SelectItem value="upcoming" className="text-[10px] font-bold uppercase">UPCOMING</SelectItem>
                          <SelectItem value="ongoing" className="text-[10px] font-bold uppercase">ONGOING</SelectItem>
                          <SelectItem value="completed" className="text-[10px] font-bold uppercase">COMPLETED</SelectItem>
                          <SelectItem value="cancelled" className="text-[10px] font-bold uppercase">CANCELLED</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage className="text-[9px] uppercase font-bold text-red-400" />
                    </FormItem>
                  )}
                />
              <FormField
                  control={form.control}
                  name="price"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Price Override</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          {...field} 
                          value={field.value ?? ''}
                          placeholder="Default Course Price"
                          onChange={(e) => field.onChange(e.target.value ? Number(e.target.value) : undefined)} 
                          className="bg-muted/50 border-border rounded-xl h-11 md:h-12 focus:border-brand-500/50 text-[10px] font-bold"
                        />
                      </FormControl>
                      <FormMessage className="text-[9px] uppercase font-bold text-red-400" />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <FormField
                    control={form.control}
                    name="days"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Class Days</FormLabel>
                        <FormControl>
                          <Input placeholder="Mon, Wed, Fri" {...field} className="bg-muted/50 border-border rounded-xl h-11 md:h-12 focus:border-brand-500/50 uppercase text-[10px] font-bold" />
                        </FormControl>
                        <FormMessage className="text-[9px] uppercase font-bold text-red-400" />
                      </FormItem>
                    )}
                  />
                </div>
                <div>
                  <FormField
                    control={form.control}
                    name="startTime"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Start Time</FormLabel>
                        <FormControl>
                          <Input placeholder="10:00 AM" {...field} className="bg-muted/50 border-border rounded-xl h-11 md:h-12 focus:border-brand-500/50 uppercase text-[10px] font-bold" />
                        </FormControl>
                        <FormMessage className="text-[9px] uppercase font-bold text-red-400" />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-muted/50 border border-border">
                <FormField
                  control={form.control}
                  name="isStudentSmsEnabled"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between p-2">
                      <div className="space-y-0.5">
                        <FormLabel className="text-[10px] font-black uppercase tracking-widest text-foreground/80 cursor-pointer">Student SMS</FormLabel>
                        <p className="text-[8px] font-bold uppercase text-muted-foreground/60">Broadcast scores to students</p>
                      </div>
                      <FormControl>
                        <input 
                          type="checkbox" 
                          checked={field.value} 
                          onChange={(e) => field.onChange(e.target.checked)}
                          className="w-5 h-5 accent-brand-500 rounded border-border bg-background cursor-pointer"
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="isGuardianSmsEnabled"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between p-2">
                      <div className="space-y-0.5">
                        <FormLabel className="text-[10px] font-black uppercase tracking-widest text-foreground/80 cursor-pointer">Guardian SMS</FormLabel>
                        <p className="text-[8px] font-bold uppercase text-muted-foreground/60">Broadcast scores to guardians</p>
                      </div>
                      <FormControl>
                        <input 
                          type="checkbox" 
                          checked={field.value} 
                          onChange={(e) => field.onChange(e.target.checked)}
                          className="w-5 h-5 accent-brand-500 rounded border-border bg-background cursor-pointer"
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>

              <div className="flex justify-end pt-4">
                 <Button 
                   type="submit" 
                   disabled={isLoading || isCoursesLoading || isTeachersLoading}
                   className="h-12 md:h-14 px-8 rounded-xl bg-brand-500 hover:bg-brand-600 text-black text-[10px] md:text-[11px] font-black uppercase tracking-[0.3em] transition-all shadow-xl shadow-brand-500/20 w-full md:w-auto"
                 >
                   {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : (initialData ? 'Update' : 'Create')}
                 </Button>
              </div>
            </form>
          </Form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
