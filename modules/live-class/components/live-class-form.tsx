'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { LiveClass, LiveClassFormData, liveClassSchema } from '@/types/live-class';
import { useBatches } from '@/hooks/api/use-batches';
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
        batch: initialData.batch?._id,
        teacher: initialData.teacher?._id,
        scheduledAt: new Date(initialData.scheduledAt).toISOString().slice(0, 16),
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
        teacher: '',
        scheduledAt: '',
        durationMinutes: 60,
        joinUrl: '',
        recordingUrl: '',
        status: 'scheduled',
      });
    }
  }, [initialData, form, open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] border-white/5 bg-[#0a0a0a] shadow-2xl p-0 overflow-hidden gap-0 rounded-[2rem]">
        <DialogHeader className="p-8 pb-4">
          <DialogTitle className="text-3xl font-black uppercase italic tracking-tighter">
            {initialData ? 'Recalibrate' : 'Schedule'} <span className="text-emerald-500">Live Session</span>
          </DialogTitle>
          <DialogDescription className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60">
            {initialData 
              ? 'Modify the temporal or relational parameters of this broadcast.' 
              : 'Synthesize a new academic broadcast for the academy.'}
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
                    <FormLabel>Session Identity (Title)</FormLabel>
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
                    <FormLabel>Knowledge Brief (Description)</FormLabel>
                    <FormControl>
                      <Textarea 
                         placeholder="Abstract of the session..." 
                         className="bg-white/5 border-white/10 rounded-xl min-h-[100px]" 
                         {...field} 
                      />
                    </FormControl>
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="batch"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Cohort Destination</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-white/5 border-white/10 rounded-xl h-10">
                            <SelectValue placeholder={isBatchesLoading ? "Scanning..." : "Select batch..."} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="bg-black border-white/10 max-h-64">
                          {batches?.map((batch: any) => (
                            <SelectItem key={batch._id} className="text-xs" value={batch._id}>
                              {batch.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />

                {!providedBatches && (
                  <FormField
                    control={form.control}
                    name="teacher"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Presiding Teacher</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                          <FormControl>
                            <SelectTrigger className="bg-white/5 border-white/10 rounded-xl h-10">
                              <SelectValue placeholder={isTeachersLoading ? "Scanning..." : "Select teacher..."} />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="bg-black border-white/10 max-h-64">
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
                      <FormLabel>Launch Time</FormLabel>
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
                          <SelectTrigger className="bg-white/5 border-white/10 rounded-xl h-10">
                            <SelectValue placeholder="Status" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="bg-black border-white/10">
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

              <div className="p-4 rounded-xl border border-white/5 bg-emerald-500/5 space-y-4">
                 <FormField
                  control={form.control}
                  name="joinUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-emerald-500 font-black tracking-widest">Broadcast Link (Zoom/Meet)</FormLabel>
                      <FormControl>
                        <Input placeholder="https://zoom.us/j/..." className="bg-black/50 border-emerald-500/20" {...field} />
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
                        <Input placeholder="Optional recording URL..." className="bg-black/20 border-white/10" {...field} />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>

              <div className="flex justify-end pt-4">
                 <Button 
                   type="submit" 
                   disabled={isLoading}
                   className="h-12 px-8 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-black text-[11px] font-black uppercase tracking-[0.3em] transition-all shadow-xl shadow-emerald-500/20"
                 >
                   {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : (initialData ? 'Update Broadcast' : 'Deploy Session')}
                 </Button>
              </div>
            </form>
          </Form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
