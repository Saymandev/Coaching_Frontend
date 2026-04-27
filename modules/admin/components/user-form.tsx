'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { User, UserFormData } from '@/services/user-service';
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
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Loader2, ShieldCheck } from 'lucide-react';

const userSchema = z.object({
  fullName: z.string().min(3, 'Identity name requires at least 3 characters'),
  email: z.string().email('Invalid institutional email protocol'),
  phoneNumber: z.string().min(10, 'Contact sequence too short'),
  password: z.string().min(6, 'Security phrase must be at least 6 characters').optional().or(z.literal('')),
  role: z.enum(['admin', 'teacher', 'student', 'guardian', 'accountant']),
});

interface UserFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: UserFormData) => void;
  initialData?: User | null;
  isLoading?: boolean;
}

export function UserForm({ open, onOpenChange, onSubmit, initialData, isLoading }: UserFormProps) {
  const form = useForm<z.infer<typeof userSchema>>({
    resolver: zodResolver(userSchema),
    defaultValues: {
      fullName: '',
      email: '',
      phoneNumber: '',
      password: '',
      role: 'student'
    },
  });

  useEffect(() => {
    if (initialData) {
      form.reset({
        fullName: initialData.fullName,
        email: initialData.email,
        phoneNumber: initialData.phoneNumber,
        password: '',
        role: initialData.role as any
      });
    } else {
      form.reset({
        fullName: '',
        email: '',
        phoneNumber: '',
        password: '',
        role: 'student'
      });
    }
  }, [initialData, form, open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[550px] border-white/5 bg-[#0a0a0a] shadow-2xl p-0 overflow-hidden rounded-[2.5rem] backdrop-blur-2xl">
        <DialogHeader className="p-10 pb-4 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-blue-500 to-transparent opacity-50" />
          <DialogTitle className="text-4xl font-black uppercase italic tracking-tighter flex items-center gap-3">
            <ShieldCheck className="h-8 w-8 text-blue-500" />
            {initialData ? 'Recalibrate' : 'Synthesize'} <span className="text-blue-500 text-stroke">Identity</span>
          </DialogTitle>
          <DialogDescription className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground/40 mt-2">
            {initialData 
              ? 'Modify the core metadata parameters of this institutional node.' 
              : 'Register a new personnel identity into the academy ledger.'}
          </DialogDescription>
        </DialogHeader>

        <div className="px-10 pb-10">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 pt-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <FormField
                  control={form.control}
                  name="fullName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Full Legal Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Personnel Name..." {...field} className="h-12 rounded-xl bg-white/5 border-white/10 focus:border-blue-500/50" />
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
                      <FormLabel className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Institutional Email</FormLabel>
                      <FormControl>
                        <Input type="email" placeholder="email@domain.com" disabled={!!initialData} {...field} className="h-12 rounded-xl bg-white/5 border-white/10 focus:border-blue-500/50" />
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
                      <FormLabel className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Contact Sequence</FormLabel>
                      <FormControl>
                        <Input placeholder="+880..." {...field} className="h-12 rounded-xl bg-white/5 border-white/10 focus:border-blue-500/50" />
                      </FormControl>
                      <FormMessage className="text-[9px] uppercase font-bold text-red-400" />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="role"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Nexus Role</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                        <FormControl>
                          <SelectTrigger className="h-12 rounded-xl bg-white/5 border-white/10 focus:border-blue-500/50 uppercase text-[10px] font-black">
                            <SelectValue placeholder="Select Role" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="bg-black border-white/10 rounded-xl">
                          <SelectItem value="admin" className="text-[10px] font-black uppercase">Admin</SelectItem>
                          <SelectItem value="teacher" className="text-[10px] font-black uppercase">Teacher</SelectItem>
                          <SelectItem value="student" className="text-[10px] font-black uppercase">Student</SelectItem>
                          <SelectItem value="guardian" className="text-[10px] font-black uppercase">Guardian</SelectItem>
                          <SelectItem value="accountant" className="text-[10px] font-black uppercase">Accountant</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage className="text-[9px] uppercase font-bold text-red-400" />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem className="sm:col-span-2">
                      <FormLabel className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">
                        {initialData ? 'Security Phrase Override (Optional)' : 'Security Matrix Password'}
                      </FormLabel>
                      <FormControl>
                        <Input type="password" placeholder="••••••••" {...field} className="h-12 rounded-xl bg-white/5 border-white/10 focus:border-blue-500/50" />
                      </FormControl>
                      <FormMessage className="text-[9px] uppercase font-bold text-red-400" />
                    </FormItem>
                  )}
                />
              </div>

              <div className="flex justify-end pt-6">
                 <Button 
                   type="submit" 
                   disabled={isLoading}
                   className="h-14 px-10 rounded-[1.2rem] bg-blue-500 hover:bg-blue-600 text-black text-[12px] font-black uppercase tracking-[0.2em] transition-all shadow-2xl shadow-blue-500/20 active:scale-95"
                 >
                   {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : (initialData ? 'Update Record' : 'Synthesize Identity')}
                 </Button>
              </div>
            </form>
          </Form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
