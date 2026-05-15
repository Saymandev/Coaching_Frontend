'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Course, CourseFormData, courseSchema } from '@/types/course';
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ImageUpload } from '@/components/image-upload';
import { Loader2 } from 'lucide-react';

interface CourseFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: CourseFormData) => void;
  initialData?: Course | null;
  isLoading?: boolean;
}

export function CourseForm({ open, onOpenChange, onSubmit, initialData, isLoading }: CourseFormProps) {
  const form = useForm<CourseFormData>({
    resolver: zodResolver(courseSchema),
    defaultValues: {
      title: '',
      description: '',
      price: 0,
      thumbnail: '',
      status: 'draft',
    },
  });

  useEffect(() => {
    if (initialData) {
      form.reset({
        title: initialData.title,
        description: initialData.description || '',
        price: initialData.price,
        thumbnail: initialData.thumbnail || '',
        status: initialData.status,
      });
    } else {
      form.reset({
        title: '',
        description: '',
        price: 0,
        thumbnail: '',
        status: 'draft',
      });
    }
  }, [initialData, form, open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[95vw] sm:max-w-[600px] border-white/5 bg-[#0a0a0a] shadow-2xl p-0 overflow-hidden gap-0 rounded-[1.5rem] md:rounded-[2rem]">
        <DialogHeader className="p-6 md:p-8 pb-4">
          <DialogTitle className="text-2xl md:text-3xl font-black uppercase italic tracking-tighter">
            {initialData ? 'Recalibrate' : 'Synthesize'} <span className="text-emerald-500">Framework</span>
          </DialogTitle>
          <DialogDescription className="text-[10px] md:text-xs font-bold uppercase tracking-widest text-muted-foreground/60">
            {initialData 
              ? 'Modify the metadata parameters of this curriculum hub.' 
              : 'Construct a new structural framework for academy deployment.'}
          </DialogDescription>
        </DialogHeader>

        <div className="px-6 md:px-8 pb-6 md:pb-8 max-h-[80vh] overflow-y-auto no-scrollbar">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 pt-2">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Framework Title</FormLabel>
                    <FormControl>
                      <Input placeholder="E.g., Physics Masterclass..." {...field} className="bg-white/5 border-white/10 rounded-xl h-11 md:h-12 focus:border-emerald-500/50 uppercase text-[10px] font-bold" />
                    </FormControl>
                    <FormMessage className="text-[9px] uppercase font-bold text-red-400" />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="price"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Valuation (৳)</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          {...field} 
                          onChange={(e) => field.onChange(Number(e.target.value))}
                          className="bg-white/5 border-white/10 rounded-xl h-11 md:h-12 focus:border-emerald-500/50 text-[10px] font-bold"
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
                      <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Deployment Status</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-white/5 border-white/10 rounded-xl h-11 md:h-12 focus:border-emerald-500/50 uppercase text-[10px] font-bold">
                            <SelectValue placeholder="Status..." />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="bg-black border-white/10">
                          <SelectItem value="draft" className="uppercase text-[10px] font-bold">Draft</SelectItem>
                          <SelectItem value="published" className="uppercase text-[10px] font-bold">Published</SelectItem>
                          <SelectItem value="archived" className="uppercase text-[10px] font-bold">Archived</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage className="text-[9px] uppercase font-bold text-red-400" />
                    </FormItem>
                  )}
                />
              </div>

                <FormField
                  control={form.control}
                  name="thumbnail"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Framework Visual (Thumbnail)</FormLabel>
                      <FormControl>
                        <ImageUpload 
                          value={field.value || ''} 
                          onChange={field.onChange} 
                        />
                      </FormControl>
                      <FormMessage className="text-[9px] uppercase font-bold text-red-400" />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Institutional Sector</FormLabel>
                      <FormControl>
                        <Input placeholder="E.g., Mathematics, Science..." {...field} className="bg-white/5 border-white/10 rounded-xl h-11 md:h-12 focus:border-emerald-500/50 uppercase text-[10px] font-bold" />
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
                    <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Brief Overview</FormLabel>
                    <FormControl>
                      <Textarea 
                         placeholder="Short operational summary..." 
                         className="resize-none min-h-[100px] border-white/10 bg-white/[0.03] focus-visible:border-emerald-500/50 rounded-xl text-[10px] font-medium"
                         {...field} 
                      />
                    </FormControl>
                    <FormMessage className="text-[9px] uppercase font-bold text-red-400" />
                  </FormItem>
                )}
              />

              <div className="flex justify-end pt-4">
                 <Button 
                   type="submit" 
                   disabled={isLoading}
                   className="h-12 md:h-14 px-8 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-black text-[10px] md:text-[11px] font-black uppercase tracking-[0.3em] transition-all shadow-xl shadow-emerald-500/20 w-full md:w-auto"
                 >
                   {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : (initialData ? 'Update Matrix' : 'Synthesize')}
                 </Button>
              </div>
            </form>
          </Form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
