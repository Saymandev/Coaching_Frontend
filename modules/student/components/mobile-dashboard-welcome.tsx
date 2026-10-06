'use client';
import Link from 'next/link';
import { ArrowRight, BookOpen, Video, CalendarDays } from 'lucide-react';

export function MobileDashboardWelcome({ name, level, xp }: { name?: string; level: number; xp: number }) {
  return (
    <section aria-label="Welcome" className="rounded-2xl border border-brand-500/20 bg-gradient-to-br from-brand-500/10 to-card p-5 sm:hidden">
      <p className="text-sm font-medium text-muted-foreground">Welcome back</p>
      <h1 className="mt-1 break-words text-2xl font-bold leading-tight tracking-tight">{name || 'Student'}</h1>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Your classes, exams and learning progress, in one place.</p>
      <Link href="/courses" className="mt-4 flex min-h-12 items-center justify-between gap-3 rounded-xl bg-brand-500 px-4 py-3 font-semibold text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500">
        <span className="flex items-center gap-2"><BookOpen className="h-5 w-5 shrink-0" />Continue learning</span>
        <ArrowRight className="h-5 w-5 shrink-0" />
      </Link>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <Link href="/courses/live" className="flex min-h-12 items-center justify-center gap-2 rounded-xl border border-border bg-background/70 px-2 text-sm font-medium"><Video className="h-4 w-4 shrink-0" />Live classes</Link>
        <Link href="/courses/exams/routine" className="flex min-h-12 items-center justify-center gap-2 rounded-xl border border-border bg-background/70 px-2 text-sm font-medium"><CalendarDays className="h-4 w-4 shrink-0" />Exam routine</Link>
      </div>
      <p className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs font-medium text-muted-foreground"><span>Level {level}</span><span>{xp.toLocaleString()} XP earned</span></p>
    </section>
  );
}
