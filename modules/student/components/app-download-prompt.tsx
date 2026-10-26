'use client';

import { useSyncExternalStore } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, BookOpen, MessageCircle, Smartphone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { dismissStudentAppDownloadPrompt, getStudentAppDownloadPromptDismissal, subscribeStudentAppDownloadPrompt } from '@/lib/student-app-download-prompt';
import { useAuthStore } from '@/store/use-auth-store';

export function AppDownloadPrompt() {
  const user = useAuthStore((state) => state.user);
  const authenticated = useAuthStore((state) => Boolean(state.token));
  const dismissedFor = useSyncExternalStore(subscribeStudentAppDownloadPrompt, getStudentAppDownloadPromptDismissal, () => null);
  const studentId = authenticated && user?.role === 'student' && !user.mustChangePassword ? user.id : null;

  function dismiss() {
    if (!studentId) return;
    dismissStudentAppDownloadPrompt(studentId);
  }

  return <Dialog open={Boolean(studentId && dismissedFor !== studentId)} onOpenChange={(value) => { if (!value) dismiss(); }}>
    <DialogContent className="gap-6 rounded-3xl border-border bg-card p-6 text-foreground sm:p-8">
      <DialogHeader className="space-y-4">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/10">
          <Image src="/logo.png" alt="Zahid Admission Care" width={48} height={48} className="h-12 w-12 object-contain" />
        </div>
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">Student app · Android</p>
          <DialogTitle className="text-2xl font-bold leading-tight">Your learning, now in the app</DialogTitle>
          <DialogDescription className="text-sm leading-6">Download the Zahid Admission Care Android app and sign in with your existing student account.</DialogDescription>
        </div>
      </DialogHeader>
      <div className="grid gap-3 rounded-2xl bg-muted/50 p-4 text-sm">
        <p className="flex items-center gap-3"><BookOpen className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />Courses, videos, exams and results</p>
        <p className="flex items-center gap-3"><MessageCircle className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />Chats and academy updates</p>
      </div>
      <DialogFooter className="gap-3 sm:flex-col sm:space-x-0">
        <Button variant="ghost" className="min-h-12 w-full" onClick={dismiss}>Not now</Button>
        <Button asChild className="min-h-12 w-full bg-emerald-600 px-4 text-white hover:bg-emerald-700">
          <Link href="/download-app" target="_blank" rel="noopener noreferrer" prefetch={false} onClick={dismiss}>
            <Smartphone aria-hidden="true" />Download Android app<ArrowUpRight aria-hidden="true" />
          </Link>
        </Button>
      </DialogFooter>
      <p className="text-center text-xs text-muted-foreground">Already installed? Close this popup and continue learning.</p>
    </DialogContent>
  </Dialog>;
}
