'use client';

import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Suspense } from 'react';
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
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Loader2, UserPlus } from 'lucide-react';

import { BD_MOBILE_MESSAGE, isLocalBdMobile, toLocalBdMobile } from '@/lib/bd-phone';

const registerSchema = z.object({
  fullName: z.string().min(3, 'Full name must be at least 3 characters.'),
  phoneNumber: z
    .string()
    .min(1, 'Phone number is required.')
    .transform((value) => toLocalBdMobile(value) || value)
    .refine((value) => isLocalBdMobile(value), BD_MOBILE_MESSAGE),
  email: z.string().email('Invalid email address.').optional().or(z.literal('')),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
  confirmPassword: z.string()
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

function RegisterForm() {
  const { register, isRegistering } = useAuth();

  const form = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: '',
      phoneNumber: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = (data: z.infer<typeof registerSchema>) => {
    // Only send the necessary fields to the backend
    register({
      fullName: data.fullName,
      phoneNumber: data.phoneNumber,
      email: data.email || undefined,
      password: data.password,
    });
  };

  return (
    <Card className="backdrop-blur-xl bg-background/60 border border-border shadow-2xl shadow-brand-500/10 rounded-[2.5rem] overflow-hidden w-full max-w-md mx-auto relative group">
      <div className="absolute inset-0 bg-gradient-to-br from-brand-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
      <CardHeader className="space-y-4 pb-8">
        <div className="flex items-center gap-2 text-brand-500">
           <UserPlus className="h-4 w-4" />
           <span className="text-[10px] font-black uppercase tracking-[0.3em]">Create Account</span>
        </div>
        <CardTitle className="text-4xl">Join <span className="text-brand-500">Us</span></CardTitle>
        <CardDescription className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60">
           Fill out the form below to register as a student.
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
                    <Input placeholder="John Doe" {...field} />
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
                    <Input placeholder="01XXXXXXXXX" {...field} />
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
                  <FormLabel>Email (Optional)</FormLabel>
                  <FormControl>
                    <Input type="email" placeholder="example@email.com" {...field} />
                  </FormControl>
                  <FormMessage className="text-[9px] uppercase font-bold text-red-400" />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="••••••••" {...field} />
                    </FormControl>
                    <FormMessage className="text-[9px] uppercase font-bold text-red-400" />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="confirmPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Confirm</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="••••••••" {...field} />
                    </FormControl>
                    <FormMessage className="text-[9px] uppercase font-bold text-red-400" />
                  </FormItem>
                )}
              />
            </div>
            
            <Button 
              type="submit" 
              disabled={isRegistering}
              className="w-full h-14 rounded-2xl bg-brand-500 hover:bg-brand-600 text-black text-[11px] font-black uppercase tracking-[0.3em] transition-all shadow-xl shadow-brand-500/20 mt-4"
            >
              {isRegistering ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Register Now'}
            </Button>
          </form>
        </Form>
      </CardContent>
      <CardFooter className="flex justify-center border-t border-border/50 pt-6 pb-8">
        <p className="text-xs text-muted-foreground font-bold tracking-wider">
          Already have an account?{' '}
          <Link href="/login" className="text-brand-500 hover:text-brand-400 uppercase tracking-widest underline underline-offset-4">
            Sign In
          </Link>
        </p>
      </CardFooter>
    </Card>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={
      <Card className="border-border/50 bg-muted/30 shadow-2xl rounded-[2rem] overflow-hidden animate-pulse">
        <div className="h-[400px] flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-brand-500" />
        </div>
      </Card>
    }>
      <RegisterForm />
    </Suspense>
  );
}
