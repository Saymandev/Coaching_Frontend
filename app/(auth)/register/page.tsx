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
  fullName: z.string().min(3, 'Full name must be at least 3 characters.'),
  email: z.string().email('Please enter a valid email address.'),
  phoneNumber: z.string().min(10, 'Phone number is too short.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
  role: z.string().min(1, "Please select a role.").refine(
    (val) => ['student', 'guardian'].includes(val),
    "Invalid role selection."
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
    <Card className="backdrop-blur-xl bg-background/60 border border-border shadow-2xl shadow-brand-500/10 rounded-[2.5rem] overflow-hidden w-full max-w-xl mx-auto relative group">
      <div className="absolute inset-0 bg-gradient-to-br from-brand-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
      <CardHeader className="space-y-4 pb-8">
        <div className="flex items-center gap-2 text-brand-500">
           <UserPlus className="h-4 w-4" />
           <span className="text-[10px] font-black uppercase tracking-[0.3em]">Create Account</span>
        </div>
        <CardTitle className="text-4xl">Register <span className="text-brand-500">Now</span></CardTitle>
        <CardDescription className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60">
           Fill in your details below to create a new account.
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
                  <FormLabel>Full Name</FormLabel>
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
                     <FormLabel>Email</FormLabel>
                     <FormControl>
                       <Input type="email" placeholder="example@email.com" {...field} value={field.value || ""} />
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
                     <FormLabel>Phone Number</FormLabel>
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
                  <FormLabel>Register As</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger className="bg-muted/50 border-border rounded-xl h-11 focus:border-brand-500/50">
                        <SelectValue placeholder="Select role..." />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent className="bg-background border-border">
                      <SelectItem value="student">Student</SelectItem>
                      <SelectItem value="guardian">Guardian</SelectItem>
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
                      <FormLabel>Student Type</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-muted/50 border-border rounded-xl h-11 focus:border-brand-500/50">
                            <SelectValue placeholder="Select type..." />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="bg-background border-border">
                          <SelectItem value="online">Online</SelectItem>
                          <SelectItem value="offline">Offline</SelectItem>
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
                      <FormLabel>School / Institution</FormLabel>
                      <FormControl>
                        <Input placeholder="Institution name..." {...field} value={field.value || ""} />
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
                      <FormLabel className="text-brand-500 font-black italic">10-Digit Board Registration Number (SSC/HSC)</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter 10-digit registration..." {...field} value={field.value || ""} maxLength={10} className="border-brand-500/30 focus:border-brand-500" />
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
                  <FormLabel>Password</FormLabel>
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
              className="w-full h-14 rounded-2xl bg-brand-500 hover:bg-brand-600 text-black text-[11px] font-black uppercase tracking-[0.3em] transition-all shadow-xl shadow-brand-500/20 mt-2"
            >
              {isRegistering ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Create Account'}
            </Button>

            <p className="text-center text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              Already have an account? 
              <Link href="/login" className="ml-2 text-brand-500 hover:text-brand-400 underline underline-offset-4 font-black">
                 Sign In
              </Link>
            </p>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
