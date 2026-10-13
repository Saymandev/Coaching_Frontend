'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { LiveClass, LiveClassFormData, liveClassSchema } from '@/types/live-class';
import { useBatches } from '@/hooks/api/use-batches';
import { useTeachers } from '@/hooks/api/use-teachers';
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
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Loader2 } from 'lucide-react';

interface LiveClassFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: LiveClassFormData) => void;
  initialData?: LiveClass | null;
  isLoading?: boolean;
  batches?: any[];
}

export function LiveClassForm({ open, onOpenChange, onSubmit, initialData, isLoading, batches: providedBatches }: LiveClassFormProps) {
  const { batches: hookBatches, isLoading: isBatchesLoading } = useBatches({ enabled: !providedBatches });
  const { teachers, isLoading: isTeachersLoading } = useTeachers();
  
  const batches = providedBatches || hookBatches;

  const form = useForm<LiveClassFormData>({
    resolver: zodResolver(liveClassSchema),
    defaultValues: {
      title: '',
      description: '',
      course: '',
      batch: '',
      teacher: providedBatches ? 'self' : '',
      scheduledAt: '',
      durationMinutes: 60,
      joinUrl: '',
      recordingUrl: '',
      status: 'scheduled',
    },
  });

  useEffect(() => {
    if (initialData) {
      form.reset({
        title: initialData.title,
        description: initialData.description || '',
        course: initialData.course?._id || '',
        batch: initialData.batch?._id,
        teacher: initialData.teacher?._id,
        scheduledAt: (() => { const date = new Date(initialData.scheduledAt); return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16); })(),
        durationMinutes: initialData.durationMinutes,
        joinUrl: initialData.joinUrl || '',
        recordingUrl: initialData.recordingUrl || '',
        status: initialData.status,
      });
    } else {
      form.reset({
        title: '',
        description: '',
        batch: '',
        teacher: providedBatches ? 'self' : '',
        scheduledAt: '',
        durationMinutes: 60,
        joinUrl: '',
        recordingUrl: '',
        status: 'scheduled',
      });
    }
  }, [initialData, form, open]);

  return (
    <Dialog open={open} onOpenChange={value => { if (!isLoading) onOpenChange(value); }}>
      <DialogContent className="sm:max-w-[700px] border-border/50 bg-card shadow-2xl p-0 overflow-hidden gap-0 rounded-[2rem]">
        <DialogHeader className="p-8 pb-4">
          <DialogTitle className="text-3xl font-black uppercase italic tracking-tighter">
            {initialData ? 'Update' : 'Schedule'} <span className="text-brand-500">Live Session</span>
          </DialogTitle>
          <DialogDescription className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60">
            {initialData 
              ? 'Update the class details, meeting link or schedule.'
              : 'Schedule a live class for a course and batch.'}
          </DialogDescription>
        </DialogHeader>

        <div className="px-8 pb-8 max-h-[75vh] overflow-y-auto no-scrollbar">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(values => onSubmit({ ...values, scheduledAt: new Date(values.scheduledAt).toISOString() }))} className="space-y-6 pt-2">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Class title</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Masterclass on Neuro-Linguistics" {...field} />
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
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea 
                         placeholder="Abstract of the session..." 
                         className="bg-muted/50 border-border rounded-xl min-h-[100px]" 
                         {...field} 
                      />
                    </FormControl>
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
                <CourseBatchSelector 
                  control={form.control} 
                  setValue={form.setValue} 
                  layout="stack"
                  className="md:col-span-1 space-y-4"
                />

                {!providedBatches && (
                  <FormField
                    control={form.control}
                    name="teacher"
                    render={({ field }) => (
                      <FormItem className="mb-0">
                        <FormLabel>Presiding Teacher</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                          <FormControl>
                            <SelectTrigger className="bg-muted/50 border-border rounded-xl h-10">
                              <SelectValue placeholder={isTeachersLoading ? "Scanning..." : "Select teacher..."} />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="bg-background border-border max-h-64">
                            {teachers?.map((teacher: any) => (
                              <SelectItem key={teacher._id} className="text-xs" value={teacher._id}>
                                {teacher.user?.fullName}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </FormItem>
                    )}
                  />
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                 <FormField
                  control={form.control}
                  name="scheduledAt"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Start time (your local time)</FormLabel>
                      <FormControl>
                        <Input type="datetime-local" className="h-10" {...field} />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="durationMinutes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Duration (Min)</FormLabel>
                      <FormControl>
                        <Input 
                           type="number" 
                           className="h-10" 
                           {...field} 
                           onChange={(e) => field.onChange(Number(e.target.value))}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="status"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Session Status</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-muted/50 border-border rounded-xl h-10">
                            <SelectValue placeholder="Status" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="bg-background border-border">
                          <SelectItem value="scheduled">SCHEDULED</SelectItem>
                          <SelectItem value="live">LIVE</SelectItem>
                          <SelectItem value="completed">COMPLETED</SelectItem>
                          <SelectItem value="cancelled">CANCELLED</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />
              </div>

              <div className="p-4 rounded-xl border border-border/50 bg-brand-500/5 space-y-4">
                 <FormField
                  control={form.control}
                  name="joinUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-brand-500 font-black tracking-widest">Broadcast Link (Zoom/Meet)</FormLabel>
                      <FormControl>
                        <Input placeholder="https://zoom.us/j/..." className="bg-background/50 border-brand-500/20" {...field} />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="recordingUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-muted-foreground font-black tracking-widest">Archive Link (Recording)</FormLabel>
                      <FormControl>
                        <Input placeholder="Optional recording URL..." className="bg-background/20 border-border" {...field} />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>

              <div className="flex justify-end pt-4">
                 <Button 
                   type="submit" 
                   disabled={isLoading}
                   className="h-12 px-8 rounded-xl bg-brand-500 hover:bg-brand-600 text-black text-[11px] font-black uppercase tracking-[0.3em] transition-all shadow-xl shadow-brand-500/20"
                 >
                   {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : (initialData ? 'Save changes' : 'Schedule class')}
                 </Button>
              </div>
            </form>
          </Form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
