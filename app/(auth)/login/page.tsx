'use client';

import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { useToast } from '@/hooks/use-toast';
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
import { Loader2, KeyRound, Eye, EyeOff } from 'lucide-react';
import { isLocalBdMobile, toLocalBdMobile } from '@/lib/bd-phone';
import { recoveryTokenFromHash } from '@/lib/exam-device-recovery';

const loginSchema = z.object({
  email: z.string().trim().min(1, 'Email or phone number is required.').refine(
    (value) => value.includes('@') || (
      /^[+০-৯0-9\s()\-]+$/.test(value) && isLocalBdMobile(value)
    ),
    'Check your phone number. Use an 11-digit Bangladeshi mobile (01XXXXXXXXX). Bengali digits are accepted.',
  ),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
});

function LoginForm() {
  const { login, isLoggingIn } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [isRecovery, setIsRecovery] = useState(false);
  const searchParams = useSearchParams();
  const { toast } = useToast();

  useEffect(() => {
    setIsRecovery(recoveryTokenFromHash(window.location.hash) !== undefined);
  }, []);

  useEffect(() => {
    const error = searchParams.get('error');
    if (error === 'security_breach' || error === 'signed_out' || error === 'multi_device') {
      toast({
        variant: 'destructive',
        title: 'Signed out',
        description: 'Please sign in again. You can use two devices except while an exam is running.',
      });
    }
  }, [searchParams, toast]);

  const form = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const password = form.watch('password');

  const refreshLoginPage = () => {
    const url = new URL(window.location.href);
    url.searchParams.set('_refresh', Date.now().toString());
    window.location.replace(url.toString());
  };

  const onSubmit = (data: z.infer<typeof loginSchema>) => {
    const raw = data.email.trim();
    const localPhone = toLocalBdMobile(raw);
    const recoveryToken = recoveryTokenFromHash(window.location.hash);
    login({
      ...data,
      ...(recoveryToken === undefined ? {} : { recoveryToken }),
      email: localPhone && isLocalBdMobile(localPhone) ? localPhone : raw,
    });
  };

  return (
    <Card className="backdrop-blur-xl bg-background/60 border border-border shadow-2xl shadow-brand-500/10 rounded-[2.5rem] overflow-hidden w-full max-w-md mx-auto relative group">
      <div className="absolute inset-0 bg-gradient-to-br from-brand-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
      <CardHeader className="space-y-4 pb-8">
        <div className="flex items-center gap-2 text-brand-500">
           <KeyRound className="h-4 w-4" />
           <span className="text-[10px] font-black uppercase tracking-[0.3em]">Sign In</span>
        </div>
        <CardTitle className="text-4xl">Welcome <span className="text-brand-500">Back</span></CardTitle>
        <CardDescription className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60">
           Enter your phone number or email, and your password.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isRecovery && <p className="mb-5 rounded-xl border border-brand-500/30 p-3 text-sm">
          Exam device recovery: sign in with your own account to resume saved answers.
          Your original exam deadline remains unchanged. The previous device will be signed out.
        </p>}
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email or Phone</FormLabel>
                  <FormControl>
                    <Input autoComplete="username" autoCapitalize="none" spellCheck={false} placeholder="example@email.com or 01XXXXXXXXX" {...field} />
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
                  <div className="flex justify-between items-center">
                    <FormLabel>Password</FormLabel>
                    <Link href="/forgot-password" className="text-[9px] font-black uppercase text-brand-500 hover:text-brand-400 underline underline-offset-4 tracking-widest">
                      Forgot Password?
                    </Link>
                  </div>
                  <FormControl>
                    <div className="relative">
                      <Input 
                        type={showPassword ? "text" : "password"} 
                        autoComplete="current-password"
                        placeholder="••••••••" 
                        {...field} 
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4 text-muted-foreground" />
                        ) : (
                          <Eye className="h-4 w-4 text-muted-foreground" />
                        )}
                        <span className="sr-only">{showPassword ? "Hide password" : "Show password"}</span>
                      </Button>
                    </div>
                  </FormControl>
                  <FormMessage className="text-[9px] uppercase font-bold text-red-400" />
                  {password !== password.trim() && (
                    <p role="status" className="text-xs text-amber-600">
                      Your password starts or ends with spaces. Check that these are intentional.
                    </p>
                  )}
                  {/[০-৯]/.test(password) && (
                    <p role="status" className="text-xs text-amber-600">
                      Your password contains Bengali digits. They differ from English digits; use the exact characters you registered with.
                    </p>
                  )}
                </FormItem>
              )}
            />
            
            <Button 
              type="submit" 
              disabled={isLoggingIn}
              className="w-full h-14 rounded-2xl bg-brand-500 hover:bg-brand-600 text-black text-[11px] font-black uppercase tracking-[0.3em] transition-all shadow-xl shadow-brand-500/20"
            >
              {isLoggingIn ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Sign In'}
            </Button>

            <div className="text-center text-sm text-muted-foreground">
              <p>Still unable to sign in?</p>
              <Button type="button" variant="link" disabled={isLoggingIn} onClick={refreshLoginPage}>
                Refresh login page
              </Button>
            </div>

            <div className="pt-4 text-center">
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                Don't have an account?{' '}
              </span>
              <Link href="/register" className="text-[10px] font-black uppercase text-brand-500 hover:text-brand-400 tracking-widest underline underline-offset-4">
                Create one
              </Link>
            </div>

          </form>
        </Form>
      </CardContent>
    </Card>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <Card className="border-border/50 bg-muted/30 shadow-2xl rounded-[2rem] overflow-hidden animate-pulse">
        <div className="h-[400px] flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-brand-500" />
        </div>
      </Card>
    }>
      <LoginForm />
    </Suspense>
  );
}
