'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Teacher, TeacherFormData, teacherSchema } from '@/types/teacher';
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
import { ImageUpload } from '@/components/image-upload';
import { Loader2 } from 'lucide-react';

interface TeacherFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: TeacherFormData) => void;
  initialData?: Teacher | null;
  isLoading?: boolean;
}

export function TeacherForm({ open, onOpenChange, onSubmit, initialData, isLoading }: TeacherFormProps) {
  const form = useForm<TeacherFormData>({
    resolver: zodResolver(teacherSchema),
      defaultValues: {
        fullName: '',
        email: '',
        phoneNumber: '',
        password: '',
        avatarUrl: '',
        bio: '',
        specialization: '',
        educationalBackground: '',
        experienceYears: 0,
      },
    });
  
    useEffect(() => {
      if (initialData) {
        form.reset({
          fullName: initialData.user.fullName,
          email: initialData.user.email,
          phoneNumber: initialData.user.phoneNumber,
          password: '', // Kept empty for security on edits
          avatarUrl: initialData.user.avatarUrl || '',
          bio: initialData.bio || '',
          specialization: initialData.specialization.join(', '),
          educationalBackground: initialData.educationalBackground || '',
          experienceYears: initialData.experienceYears,
        });
      } else {
        form.reset({
          fullName: '',
          email: '',
          phoneNumber: '',
          password: '',
          avatarUrl: '',
          bio: '',
          specialization: '',
          educationalBackground: '',
          experienceYears: 0,
        });
      }
    }, [initialData, form, open]);

  const handleSubmit = (data: TeacherFormData) => {
    onSubmit(data);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[95vw] sm:max-w-[600px] border-white/5 bg-[#0a0a0a] shadow-2xl p-0 overflow-hidden gap-0 rounded-[1.5rem] md:rounded-[2rem]">
        <DialogHeader className="p-6 md:p-8 pb-4 md:pb-4">
          <DialogTitle className="text-2xl md:text-3xl font-black uppercase italic tracking-tighter">
            {initialData ? 'Recalibrate' : 'Recruit'} <span className="text-emerald-500">Personnel</span>
          </DialogTitle>
          <DialogDescription className="text-[10px] md:text-xs font-bold uppercase tracking-widest text-muted-foreground/60">
            {initialData 
              ? 'Modify the operational parameters of this educator.' 
              : 'Synthesize a new academic identity for the platform.'}
          </DialogDescription>
        </DialogHeader>

        <div className="px-6 md:px-8 pb-6 md:pb-8 max-h-[70vh] overflow-y-auto no-scrollbar">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6 pt-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="fullName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Identity Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Full Name..." {...field} className="bg-white/5 border-white/10 rounded-xl h-11 md:h-12 focus:border-emerald-500/50 uppercase text-[10px] font-bold" />
                      </FormControl>
                      <FormMessage className="text-[9px] uppercase font-bold text-red-400" />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="avatarUrl"
                  render={({ field }) => (
                    <FormItem className="sm:col-span-2">
                      <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Personnel Identity Image</FormLabel>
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
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Operational Email</FormLabel>
                      <FormControl>
                        <Input type="email" placeholder="email@academy.com" disabled={!!initialData} {...field} className="bg-white/5 border-white/10 rounded-xl h-11 md:h-12 focus:border-emerald-500/50 text-[10px] font-bold" />
                      </FormControl>
                      <FormMessage className="text-[9px] uppercase font-bold text-red-400" />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="phoneNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Contact Sequence</FormLabel>
                      <FormControl>
                        <Input placeholder="+880..." {...field} className="bg-white/5 border-white/10 rounded-xl h-11 md:h-12 focus:border-emerald-500/50 text-[10px] font-bold" />
                      </FormControl>
                      <FormMessage className="text-[9px] uppercase font-bold text-red-400" />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{initialData ? 'Security Override' : 'Security Matrix'}</FormLabel>
                      <FormControl>
                        <Input type="password" placeholder="••••••••" {...field} className="bg-white/5 border-white/10 rounded-xl h-11 md:h-12 focus:border-emerald-500/50" />
                      </FormControl>
                      <FormMessage className="text-[9px] uppercase font-bold text-red-400" />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="specialization"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Specialization Variables</FormLabel>
                    <FormControl>
                      <Input placeholder="Physics, Math..." {...field} className="bg-white/5 border-white/10 rounded-xl h-11 md:h-12 focus:border-emerald-500/50 text-[10px] font-bold uppercase" />
                    </FormControl>
                    <FormMessage className="text-[9px] uppercase font-bold text-red-400" />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="educationalBackground"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Origin Institution</FormLabel>
                      <FormControl>
                        <Input placeholder="MSc in Physics..." {...field} className="bg-white/5 border-white/10 rounded-xl h-11 md:h-12 focus:border-emerald-500/50 text-[10px] font-bold" />
                      </FormControl>
                      <FormMessage className="text-[9px] uppercase font-bold text-red-400" />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="experienceYears"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Service Duration (Years)</FormLabel>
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
              </div>

              <FormField
                control={form.control}
                name="bio"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Personnel Bio</FormLabel>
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
                   {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : (initialData ? 'Execute Recalibration' : 'Synthesize Recruitment')}
                 </Button>
              </div>
            </form>
          </Form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
