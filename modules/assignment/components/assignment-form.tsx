'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Assignment, AssignmentFormData, assignmentSchema } from '@/types/assignment';
import { useBatches } from '@/hooks/api/use-batches';
import { useCourses } from '@/hooks/api/use-courses';
import { CourseBatchSelector } from '@/components/shared/course-batch-selector';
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
import { Textarea } from '@/components/ui/textarea';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Loader2, BookOpen, Calendar, Award } from 'lucide-react';

interface AssignmentFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: AssignmentFormData) => void;
  initialData?: Assignment | null;
  isLoading?: boolean;
}

export function AssignmentForm({ open, onOpenChange, onSubmit, initialData, isLoading }: AssignmentFormProps) {
  const { batches, isLoading: isBatchesLoading } = useBatches();
  const { courses, isLoading: isCoursesLoading } = useCourses();
  
  const form = useForm<AssignmentFormData>({
    resolver: zodResolver(assignmentSchema),
    defaultValues: {
      title: '',
      description: '',
      course: '',
      batch: '',
      dueDate: '',
      publishDate: new Date().toISOString().split('T')[0],
      status: 'published',
      maxMarks: 100,
    },
  });

  useEffect(() => {
    if (initialData) {
      form.reset({
        title: initialData.title,
        description: initialData.description,
        course: initialData.course?._id || '',
        batch: initialData.batch?._id || '',
        dueDate: new Date(initialData.dueDate).toISOString().split('T')[0],
        publishDate: initialData.publishDate ? new Date(initialData.publishDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
        status: initialData.status || 'published',
        maxMarks: initialData.maxMarks,
      });
    } else if (open) {
      form.reset({
        title: '',
        description: '',
        course: '',
        batch: '',
        dueDate: '',
        publishDate: new Date().toISOString().split('T')[0],
        status: 'published',
        maxMarks: 100,
      });
    }
  }, [initialData, form, open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] border-border/50 bg-card shadow-2xl p-0 overflow-hidden gap-0 rounded-[2rem]">
        <DialogHeader className="p-8 pb-4">
          <div className="flex items-center gap-3 text-brand-500 mb-2">
            <BookOpen className="h-5 w-5" />
            <span className="text-[10px] font-black uppercase tracking-[0.4em]">Sector Protocol: Distribution</span>
          </div>
          <DialogTitle className="text-4xl font-black uppercase italic tracking-tighter">
            {initialData ? 'Recalibrate' : 'Synthesize'} <span className="text-brand-500">Assignment</span>
          </DialogTitle>
          <DialogDescription className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60">
            Define academic requirements and temporal constraints for student tasks.
          </DialogDescription>
        </DialogHeader>

        <div className="px-8 pb-8 max-h-[75vh] overflow-y-auto no-scrollbar">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 pt-2">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[10px] uppercase font-black tracking-widest text-muted-foreground/60">Task Designation</FormLabel>
                    <FormControl>
                      <Input placeholder="E.g., Quantum Mechanics Application Paper..." {...field} className="h-12 bg-muted/50 border-border rounded-xl" />
                    </FormControl>
                    <FormMessage className="text-[9px] uppercase font-bold text-red-400" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[10px] uppercase font-black tracking-widest text-muted-foreground/60">Instructions & Objectives</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Provide detailed submission parameters..." 
                        className="bg-muted/50 border-border rounded-xl min-h-[120px]" 
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage className="text-[9px] uppercase font-bold text-red-400" />
                  </FormItem>
                )}
              />

                <CourseBatchSelector 
                  control={form.control} 
                  setValue={form.setValue} 
                />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 p-4 rounded-3xl border border-border/50 bg-muted/50">
                <FormField
                  control={form.control}
                  name="publishDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2 text-[10px] uppercase font-black tracking-widest text-brand-500/60">
                        <Calendar className="h-3 w-3" /> Activation Date
                      </FormLabel>
                      <FormControl>
                        <Input type="date" className="h-12 bg-background/40 border-border/50 rounded-xl" {...field} />
                      </FormControl>
                      <FormMessage className="text-[9px] uppercase font-bold text-red-400" />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="dueDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2 text-[10px] uppercase font-black tracking-widest text-brand-500/60">
                        <Calendar className="h-3 w-3" /> Termination Date
                      </FormLabel>
                      <FormControl>
                        <Input type="date" className="h-12 bg-background/40 border-border/50 rounded-xl" {...field} />
                      </FormControl>
                      <FormMessage className="text-[9px] uppercase font-bold text-red-400" />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 p-4 rounded-3xl border border-border/50 bg-muted/50">
                <FormField
                  control={form.control}
                  name="status"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] uppercase font-black tracking-widest text-brand-500/60">Lifecycle State</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-background/40 border-border/50 rounded-xl h-12">
                            <SelectValue placeholder="Select state..." />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="bg-background border-border">
                          <SelectItem value="draft" className="text-xs">DRAFT (Hidden)</SelectItem>
                          <SelectItem value="published" className="text-xs">PUBLISHED (Active)</SelectItem>
                          <SelectItem value="expired" className="text-xs">EXPIRED (ReadOnly)</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage className="text-[9px] uppercase font-bold text-red-400" />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="maxMarks"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2 text-[10px] uppercase font-black tracking-widest text-brand-500/60">
                        <Award className="h-3 w-3" /> Max Resolution (Points)
                      </FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          className="h-12 bg-background/40 border-border/50 rounded-xl text-center font-black" 
                          {...field} 
                          onChange={(e) => field.onChange(Number(e.target.value))}
                        />
                      </FormControl>
                      <FormMessage className="text-[9px] uppercase font-bold text-red-400" />
                    </FormItem>
                  )}
                />
              </div>

              <div className="flex justify-end pt-4">
                 <Button 
                   type="submit" 
                   disabled={isLoading || isBatchesLoading || isCoursesLoading}
                   className="h-14 px-10 rounded-2xl bg-brand-500 hover:bg-brand-600 text-black text-[11px] font-black uppercase tracking-[0.3em] transition-all shadow-xl shadow-brand-500/20"
                 >
                   {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : (initialData ? 'Recalibrate Task' : 'Deploy Protocol')}
                 </Button>
              </div>
            </form>
          </Form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
