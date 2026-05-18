'use client';

import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect } from 'react';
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
import { Loader2, KeyRound } from 'lucide-react';

const loginSchema = z.object({
  email: z.string().min(1, 'Identity email or phone number is required.'),
  password: z.string().min(6, 'Security phrase must be at least 6 characters.'),
});

function LoginForm() {
  const { login, isLoggingIn } = useAuth();
  const searchParams = useSearchParams();
  const { toast } = useToast();

  useEffect(() => {
    const error = searchParams.get('error');
    if (error === 'security_breach') {
      toast({
        variant: 'destructive',
        title: '🛡️ Perimeter Breach Detected',
        description: 'Concurrent session identified. Your previous institutional handshake has been neutralized by a newer login.',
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

  const onSubmit = (data: z.infer<typeof loginSchema>) => {
    login(data);
  };

  return (
    <Card className="border-white/5 bg-white/[0.01] shadow-2xl rounded-[2rem] overflow-hidden">
      <CardHeader className="space-y-4 pb-8">
        <div className="flex items-center gap-2 text-emerald-500">
           <KeyRound className="h-4 w-4" />
           <span className="text-[10px] font-black uppercase tracking-[0.3em]">Access Protocol: Verify</span>
        </div>
        <CardTitle className="text-4xl">Gains <span className="text-emerald-500">Access</span></CardTitle>
        <CardDescription className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60">
           Enter your institutional credentials to initialize the academy session.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Identity Email or Phone</FormLabel>
                  <FormControl>
                    <Input placeholder="admin@academy.com or 01XXXXXXXXX" {...field} />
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
                    <FormLabel>Security Phrase</FormLabel>
                    <Link href="/forgot-password" className="text-[9px] font-black uppercase text-emerald-500 hover:text-emerald-400 underline underline-offset-4 tracking-widest">
                      Recovery Protocol?
                    </Link>
                  </div>
                  <FormControl>
                    <Input type="password" placeholder="••••••••" {...field} />
                  </FormControl>
                  <FormMessage className="text-[9px] uppercase font-bold text-red-400" />
                </FormItem>
              )}
            />
            
            <Button 
              type="submit" 
              disabled={isLoggingIn}
              className="w-full h-14 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-black text-[11px] font-black uppercase tracking-[0.3em] transition-all shadow-xl shadow-emerald-500/20"
            >
              {isLoggingIn ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Execute Sequence'}
            </Button>

            <p className="text-center text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              New identity enrollment? 
              <Link href="/register" className="ml-2 text-emerald-500 hover:text-emerald-400 underline underline-offset-4 font-black">
                Enroll Academy
              </Link>
            </p>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <Card className="border-white/5 bg-white/[0.01] shadow-2xl rounded-[2rem] overflow-hidden animate-pulse">
        <div className="h-[400px] flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-500" />
        </div>
      </Card>
    }>
      <LoginForm />
    </Suspense>
  );
}
