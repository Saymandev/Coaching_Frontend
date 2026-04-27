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
  email: z.string().email('Institutional identity protocol failed.'),
});

const resetSchema = z.object({
  email: z.string().email(),
  otp: z.string().length(6, 'Verification code must be 6 digits.'),
  newPass: z.string().min(6, 'New security phrase must be at least 6 characters.'),
});

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<'request' | 'reset' | 'success'>('request');
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const forgotForm = useForm<z.infer<typeof forgotSchema>>({
    resolver: zodResolver(forgotSchema),
  });

  const resetForm = useForm<z.infer<typeof resetSchema>>({
    resolver: zodResolver(resetSchema),
    defaultValues: { email: '', otp: '', newPass: '' },
  });

  const onRequest = async (data: z.infer<typeof forgotSchema>) => {
    setIsLoading(true);
    try {
      await AuthService.forgotPassword(data.email);
      setEmail(data.email);
      resetForm.setValue('email', data.email);
      setStep('reset');
      toast({
        title: 'Recovery Code Dispatched',
        description: 'Verification code has been sent to your registered channel.',
      });
    } catch (error: any) {
      toast({
        title: 'Recovery Failed',
        description: error.response?.data?.message || 'Identity not found.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const onReset = async (data: z.infer<typeof resetSchema>) => {
    setIsLoading(true);
    try {
      await AuthService.resetPassword(data);
      setStep('success');
      toast({
        title: 'Identity Restored',
        description: 'Your security credentials have been recalibrated.',
      });
    } catch (error: any) {
      toast({
        title: 'Restoration Terminated',
        description: error.response?.data?.message || 'Verification token invalid.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (step === 'success') {
    return (
      <Card className="border-white/5 bg-white/[0.01] shadow-2xl rounded-[2rem] text-center p-8">
        <div className="flex justify-center mb-6">
           <div className="w-20 h-20 rounded-full bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
              <CheckCircle2 className="h-10 w-10 text-emerald-500" />
           </div>
        </div>
        <CardHeader className="p-0 mb-8">
          <CardTitle className="text-3xl uppercase tracking-tighter italic">Identity Restored</CardTitle>
          <CardDescription className="text-xs font-bold uppercase tracking-widest text-emerald-500">
             Security credentials have been successfully updated.
          </CardDescription>
        </CardHeader>
        <Button asChild className="w-full h-14 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-black text-[11px] font-black uppercase tracking-[0.3em] transition-all shadow-xl shadow-emerald-500/20">
          <Link href="/login">Verify New Access</Link>
        </Button>
      </Card>
    );
  }

  return (
    <Card className="border-white/5 bg-white/[0.01] shadow-2xl rounded-[2rem] overflow-hidden">
      <CardHeader className="space-y-4 pb-8">
        <div className="flex items-center gap-2 text-emerald-500">
           <ShieldAlert className="h-4 w-4" />
           <span className="text-[10px] font-black uppercase tracking-[0.3em]">Sector Protocol: Recovery</span>
        </div>
        <CardTitle className="text-4xl">
          {step === 'request' ? 'Request ' : 'Reset '} 
          <span className="text-emerald-500">Access</span>
        </CardTitle>
        <CardDescription className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60">
           {step === 'request' 
             ? 'Enter your identity email to initiate security recovery.' 
             : 'Enter the verification code and set your new security phrase.'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {step === 'request' ? (
          <Form {...forgotForm}>
            <form onSubmit={forgotForm.handleSubmit(onRequest)} className="space-y-6">
              <FormField
                control={forgotForm.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Identity Email</FormLabel>
                    <FormControl>
                      <Input placeholder="admin@academy.com" {...field} />
                    </FormControl>
                    <FormMessage className="text-[9px] uppercase font-bold text-red-400" />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={isLoading} className="w-full h-14 rounded-2xl bg-emerald-500 text-black text-[11px] font-black uppercase tracking-[0.3em]">
                {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Dispatch Code'}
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
                    <FormLabel>New Security Phrase</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="Min 6 characters..." {...field} />
                    </FormControl>
                    <FormMessage className="text-[9px] uppercase font-bold text-red-400" />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={isLoading} className="w-full h-14 rounded-2xl bg-emerald-500 text-black text-[11px] font-black uppercase tracking-[0.3em]">
                {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Execute Recall'}
              </Button>
            </form>
          </Form>
        )}

        <div className="mt-8 text-center">
           <Link href="/login" className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:text-white transition-colors">
              <ArrowLeft className="h-3 w-3" /> Abort Protocol: Back to Verification
           </Link>
        </div>
      </CardContent>
    </Card>
  );
}
