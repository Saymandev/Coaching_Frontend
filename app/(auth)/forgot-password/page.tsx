'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { AuthService } from '@/services/api/auth.service';
import { useToast } from '@/hooks/use-toast';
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
import { Loader2, ShieldAlert, ArrowLeft, CheckCircle2 } from 'lucide-react';

const forgotSchema = z.object({
  identifier: z.string().min(3, 'Please enter a valid phone number or email.'),
});

const resetSchema = z.object({
  identifier: z.string().min(3, 'Please enter a valid phone number or email.'),
  otp: z.string().length(6, 'Verification code must be 6 digits.'),
  newPass: z.string().min(6, 'New password must be at least 6 characters.'),
});

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<'request' | 'reset' | 'success'>('request');
  const [identifier, setIdentifier] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const forgotForm = useForm<z.infer<typeof forgotSchema>>({
    resolver: zodResolver(forgotSchema),
  });

  const resetForm = useForm<z.infer<typeof resetSchema>>({
    resolver: zodResolver(resetSchema),
    defaultValues: { identifier: '', otp: '', newPass: '' },
  });

  const onRequest = async (data: z.infer<typeof forgotSchema>) => {
    setIsLoading(true);
    try {
      await AuthService.forgotPassword(data.identifier);
      setIdentifier(data.identifier);
      resetForm.setValue('identifier', data.identifier);
      setStep('reset');
      toast({
        title: 'Verification Code Sent',
        description: 'A verification code has been sent to your registered channel.',
      });
    } catch (error: any) {
      toast({
        title: 'Request Failed',
        description: error.response?.data?.message || 'Email address not found.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const onReset = async (data: z.infer<typeof resetSchema>) => {
    setIsLoading(true);
    try {
      await AuthService.resetPassword({ identifier: data.identifier, otp: data.otp, newPass: data.newPass });
      setStep('success');
      toast({
        title: 'Password Reset Successful',
        description: 'Your password has been updated successfully.',
      });
    } catch (error: any) {
      toast({
        title: 'Reset Failed',
        description: error.response?.data?.message || 'Invalid or expired verification code.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (step === 'success') {
    return (
      <Card className="border-border/50 bg-muted/30 shadow-2xl rounded-[2rem] text-center p-8">
        <div className="flex justify-center mb-6">
           <div className="w-20 h-20 rounded-full bg-brand-500/10 flex items-center justify-center border border-brand-500/20">
              <CheckCircle2 className="h-10 w-10 text-brand-500" />
           </div>
        </div>
        <CardHeader className="p-0 mb-8">
          <CardTitle className="text-3xl uppercase tracking-tighter italic">Password Updated</CardTitle>
          <CardDescription className="text-xs font-bold uppercase tracking-widest text-brand-500">
             Your password has been successfully changed.
          </CardDescription>
        </CardHeader>
        <Button asChild className="w-full h-14 rounded-2xl bg-brand-500 hover:bg-brand-600 text-black text-[11px] font-black uppercase tracking-[0.3em] transition-all shadow-xl shadow-brand-500/20">
          <Link href="/login">Go to Login</Link>
        </Button>
      </Card>
    );
  }

  return (
    <Card className="border-border/50 bg-muted/30 shadow-2xl rounded-[2rem] overflow-hidden">
      <CardHeader className="space-y-4 pb-8">
        <div className="flex items-center gap-2 text-brand-500">
           <ShieldAlert className="h-4 w-4" />
           <span className="text-[10px] font-black uppercase tracking-[0.3em]">Password Recovery</span>
        </div>
        <CardTitle className="text-4xl">
          {step === 'request' ? 'Forgot ' : 'Reset '} 
          <span className="text-brand-500">Password</span>
        </CardTitle>
        <CardDescription className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60">
           {step === 'request' 
             ? 'Enter your phone number or email. Recovery requests are protected by the academy security policy.' 
             : 'Enter the verification code and set your new password.'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {step === 'request' ? (
          <Form {...forgotForm}>
            <form onSubmit={forgotForm.handleSubmit(onRequest)} className="space-y-6">
              <FormField
                control={forgotForm.control}
                name="identifier"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone Number or Email</FormLabel>
                    <FormControl>
                      <Input placeholder="01XXX-XXXXXX or email" {...field} />
                    </FormControl>
                    <FormMessage className="text-[9px] uppercase font-bold text-red-400" />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={isLoading} className="w-full h-14 rounded-2xl bg-brand-500 text-black text-[11px] font-black uppercase tracking-[0.3em]">
                {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Send Code'}
              </Button>
            </form>
          </Form>
        ) : (
          <Form {...resetForm}>
            <form onSubmit={resetForm.handleSubmit(onReset)} className="space-y-4">
              <FormField
                control={resetForm.control}
                name="otp"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Verification Code</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter 6-digit code..." {...field} />
                    </FormControl>
                    <FormMessage className="text-[9px] uppercase font-bold text-red-400" />
                  </FormItem>
                )}
              />
              <FormField
                control={resetForm.control}
                name="newPass"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>New Password</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="Min 6 characters..." {...field} />
                    </FormControl>
                    <FormMessage className="text-[9px] uppercase font-bold text-red-400" />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={isLoading} className="w-full h-14 rounded-2xl bg-brand-500 text-black text-[11px] font-black uppercase tracking-[0.3em]">
                {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Reset Password'}
              </Button>
            </form>
          </Form>
        )}

        <div className="mt-8 text-center">
           <Link href="/login" className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors">
              <ArrowLeft className="h-3 w-3" /> Back to Login
           </Link>
        </div>
      </CardContent>
    </Card>
  );
}
