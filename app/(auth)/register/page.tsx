'use client';

import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuth } from '@/hooks/api/use-auth';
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
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Loader2, UserPlus } from 'lucide-react';

const registerSchema = z.object({
  fullName: z.string().min(3, 'Identity name requires at least 3 characters.'),
  email: z.string().email('Institutional identity protocol failed.'),
  phoneNumber: z.string().min(10, 'Contact sequence too short.'),
  password: z.string().min(6, 'Security phrase must be at least 6 characters.'),
  role: z.string().min(1, "Role identification required.").refine(
    (val) => ['student', 'guardian'].includes(val),
    "Invalid sector selection."
  ),
  // Student Specific Fields
  studentType: z.union([z.literal('online'), z.literal('offline')]).optional(),
  institution: z.string().optional(),
  guardianPhone: z.string().optional(),
  sscRoll: z.string().optional().or(z.literal('')),
  sscRegistration: z.string().optional().or(z.literal('')),
}).superRefine((data, ctx) => {
  if (data.role === 'student') {
    if (!data.sscRoll || data.sscRoll.length < 5) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "SSC Roll is required for students.",
        path: ["sscRoll"],
      });
    }
    if (!data.sscRegistration || data.sscRegistration.length !== 10) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "10-digit Registration Number is required for students.",
        path: ["sscRegistration"],
      });
    }
  }
});

export default function RegisterPage() {
  const { register, isRegistering } = useAuth();

  const form = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: '',
      email: '',
      phoneNumber: '',
      password: '',
      role: 'student',
      studentType: 'online',
      institution: '',
      guardianPhone: '',
      sscRoll: '',
      sscRegistration: '',
    },
  });

  const watchRole = form.watch('role');

  const onSubmit = (data: z.infer<typeof registerSchema>) => {
    register(data);
  };

  return (
    <Card className="border-white/5 bg-white/[0.01] shadow-2xl rounded-[2rem] overflow-hidden">
      <CardHeader className="space-y-4 pb-8">
        <div className="flex items-center gap-2 text-emerald-500">
           <UserPlus className="h-4 w-4" />
           <span className="text-[10px] font-black uppercase tracking-[0.3em]">Sector Protocol: Enrollment</span>
        </div>
        <CardTitle className="text-4xl">Enroll <span className="text-emerald-500">Academy</span></CardTitle>
        <CardDescription className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60">
           Initialize your academic identity with the institutional core.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
            <FormField
              control={form.control}
              name="fullName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Identity Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter full name..." {...field} value={field.value || ""} />
                  </FormControl>
                  <FormMessage className="text-[9px] uppercase font-bold text-red-400" />
                </FormItem>
              )}
            />
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
               <FormField
                 control={form.control}
                 name="email"
                 render={({ field }) => (
                   <FormItem>
                     <FormLabel>Identity Email</FormLabel>
                     <FormControl>
                       <Input type="email" placeholder="example@academy.com" {...field} value={field.value || ""} />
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
                     <FormLabel>Contact Sequence</FormLabel>
                     <FormControl>
                       <Input placeholder="+880..." {...field} value={field.value || ""} />
                     </FormControl>
                     <FormMessage className="text-[9px] uppercase font-bold text-red-400" />
                   </FormItem>
                 )}
               />
            </div>

            <FormField
              control={form.control}
              name="role"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Academic Sector</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger className="bg-white/5 border-white/10 rounded-xl h-11 focus:border-emerald-500/50">
                        <SelectValue placeholder="Select sector..." />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent className="bg-black border-white/10">
                      <SelectItem value="student">STATION: STUDENT</SelectItem>
                      <SelectItem value="guardian">STATION: GUARDIAN</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage className="text-[9px] uppercase font-bold text-red-400" />
                </FormItem>
              )}
            />

            {watchRole === 'student' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 animate-in fade-in slide-in-from-top-2 duration-500">
                <FormField
                  control={form.control}
                  name="studentType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Operation Mode</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-white/5 border-white/10 rounded-xl h-11 focus:border-emerald-500/50">
                            <SelectValue placeholder="Mode..." />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="bg-black border-white/10">
                          <SelectItem value="online">MODE: ONLINE</SelectItem>
                          <SelectItem value="offline">MODE: OFFLINE</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="institution"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Origin Hub</FormLabel>
                      <FormControl>
                        <Input placeholder="Institution..." {...field} value={field.value || ""} />
                      </FormControl>
                      <FormMessage className="text-[9px] uppercase font-bold text-red-400" />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="sscRoll"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>SSC Roll Number</FormLabel>
                      <FormControl>
                        <Input placeholder="Roll No..." {...field} value={field.value || ""} />
                      </FormControl>
                      <FormMessage className="text-[9px] uppercase font-bold text-red-400" />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="sscRegistration"
                  render={({ field }) => (
                    <FormItem className="sm:col-span-2">
                      <FormLabel className="text-emerald-500 font-black italic">10-Digit Board Registration Number (SSC/HSC)</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter 10-digit registration..." {...field} value={field.value || ""} maxLength={10} className="border-emerald-500/30 focus:border-emerald-500" />
                      </FormControl>
                      <FormMessage className="text-[9px] uppercase font-bold text-red-400" />
                    </FormItem>
                  )}
                />
              </div>
            )}

            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Security Phrase</FormLabel>
                  <FormControl>
                    <Input type="password" placeholder="Min 6 characters..." {...field} value={field.value || ""} />
                  </FormControl>
                  <FormMessage className="text-[9px] uppercase font-bold text-red-400" />
                </FormItem>
              )}
            />
            
            <Button 
              type="submit" 
              disabled={isRegistering}
              className="w-full h-14 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-black text-[11px] font-black uppercase tracking-[0.3em] transition-all shadow-xl shadow-emerald-500/20 mt-2"
            >
              {isRegistering ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Synthesize Identity'}
            </Button>

            <p className="text-center text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              Already enrolled? 
              <Link href="/login" className="ml-2 text-emerald-500 hover:text-emerald-400 underline underline-offset-4 font-black">
                 Verify Access
              </Link>
            </p>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
