'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useRouter } from 'next/navigation';
import api from '@/lib/api-client';
import { useAuthStore } from '@/store/use-auth-store';
import { homeForRole } from '@/lib/auth-redirect';
import { useToast } from '@/hooks/use-toast';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Loader2, KeyRound } from 'lucide-react';

const schema = z
  .object({
    newPass: z.string().min(6, 'Use at least 6 characters.'),
    confirm: z.string().min(6, 'Confirm your new password.'),
  })
  .refine((data) => data.newPass === data.confirm, {
    message: 'Passwords do not match.',
    path: ['confirm'],
  })
  .refine((data) => data.newPass !== '123456', {
    message: 'Please choose a password other than 123456.',
    path: ['newPass'],
  });

export default function SetPasswordPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { user, token, updateUser } = useAuthStore();
  const [saving, setSaving] = useState(false);

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { newPass: '', confirm: '' },
  });

  const onSubmit = async (data: z.infer<typeof schema>) => {
    setSaving(true);
    try {
      await api.post('/auth/set-password', { newPass: data.newPass });
      updateUser({ mustChangePassword: false });
      if (token) {
        const { useAuthStore: store } = await import('@/store/use-auth-store');
        store.getState().syncCookies();
      }
      toast({
        title: 'Password saved',
        description: 'Use this password the next time you sign in.',
      });
      router.replace(homeForRole(user?.role));
    } catch (error: any) {
      toast({
        title: 'Could not save password',
        description: error.response?.data?.message || 'Please try again.',
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card className="backdrop-blur-xl bg-background/60 border border-border w-full max-w-md mx-auto">
      <CardHeader className="space-y-3">
        <div className="flex items-center gap-2 text-brand-500">
          <KeyRound className="h-4 w-4" />
          <span className="text-[10px] font-black uppercase tracking-[0.3em]">Security</span>
        </div>
        <CardTitle className="text-3xl">Set a new password</CardTitle>
        <CardDescription>
          Your account still uses the default password 123456. Choose a new one before you continue.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
            <FormField
              control={form.control}
              name="newPass"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>New password</FormLabel>
                  <FormControl>
                    <Input type="password" autoComplete="new-password" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="confirm"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Confirm password</FormLabel>
                  <FormControl>
                    <Input type="password" autoComplete="new-password" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button
              type="submit"
              disabled={saving}
              className="w-full h-12 bg-brand-500 hover:bg-brand-600 text-black font-bold"
            >
              {saving ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Save password'}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
