'use client';

import Link from 'next/link';
import { useAnalytics } from '@/hooks/api/use-analytics';
import { Users, CreditCard, BookOpen, HelpCircle, UserPlus, FilePlus, ScanLine, Trophy, ChevronRight, UserRound, AlertCircle } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const quickLinks = [
  { name: 'Manage students', href: '/admin/students', icon: UserPlus },
  { name: 'Manage exams', href: '/admin/exams', icon: FilePlus },
  { name: 'Payments', href: '/admin/payments', icon: CreditCard },
  { name: 'OMR scan', href: '/admin/offline-exams', icon: ScanLine },
  { name: 'Results', href: '/admin/results', icon: BookOpen },
  { name: 'Academic rank', href: '/admin/academic-leaderboard', icon: Trophy },
];

export default function DashboardPage() {
  const { stats, revenueTrends, isLoading } = useAnalytics();
  const metrics = [
    { name: 'Total revenue', value: stats ? `৳${stats.revenue.toLocaleString()}` : '—', icon: CreditCard, href: '/admin/reports' },
    { name: 'Total students', value: stats?.studentCount?.toLocaleString() ?? '—', icon: Users, href: '/admin/students' },
    { name: 'Total enrollments', value: stats?.enrollments?.toLocaleString() ?? '—', icon: UserRound, href: '/admin/enrollments' },
    { name: 'Total exams', value: stats?.examsCount?.toLocaleString() ?? '—', icon: BookOpen, href: '/admin/exams' },
  ];
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Dashboard</h1>
        <p className="mt-1 text-sm text-muted-foreground">An overview of your students, exams and finances.</p>
      </div>
      {!isLoading && !stats && <p role="status" className="rounded-lg border border-border p-3 text-sm text-muted-foreground">Dashboard statistics are unavailable. Please refresh the page to try again.</p>}
      <section aria-label="Key statistics" className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {metrics.map(({ name, value, icon: Icon, href }) => (
          <Link key={name} href={href} className="min-w-0 rounded-xl border bg-card p-4 transition-colors hover:border-brand-500 focus-visible:outline-2 focus-visible:outline-offset-2">
            <div className="flex items-center gap-2 text-sm text-muted-foreground"><Icon className="h-4 w-4 shrink-0" /><span>{name}</span></div>
            {isLoading && !stats ? <div className="mt-3 h-8 w-24 max-w-full animate-pulse rounded bg-muted" aria-label="Loading" /> : <p className="mt-3 break-words text-xl font-semibold tabular-nums sm:text-2xl">{value}</p>}
          </Link>
        ))}
      </section>
      <section aria-labelledby="quick-actions" className="space-y-3">
        <h2 id="quick-actions" className="text-lg font-semibold">Quick access</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
          {quickLinks.map(({ name, href, icon: Icon }) => (
            <Link key={href} href={href} className="flex min-h-12 min-w-0 items-center gap-2 rounded-lg border bg-card p-3 text-sm font-medium hover:bg-muted">
              <Icon className="h-4 w-4 shrink-0 text-brand-600 dark:text-brand-400" />{name}
            </Link>
          ))}
        </div>
      </section>
      <div className="grid min-w-0 gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
        <section aria-labelledby="revenue-heading" className="min-w-0 rounded-xl border bg-card p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="revenue-heading" className="text-lg font-semibold">Revenue overview</h2>
            <span className="text-sm text-muted-foreground">Last 30 days</span>
          </div>
          {isLoading && !revenueTrends.length ? <div className="mt-4 h-64 animate-pulse rounded-lg bg-muted" aria-label="Loading revenue chart" /> : revenueTrends.length ? (
            <div className="mt-4 h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueTrends.map(row => ({ ...row, chartDate: (row as typeof row & { date?: string }).date ?? row._id }))} margin={{ left: 4, right: 12 }}>
                  <defs><linearGradient id="dashboardRevenue" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#10b981" stopOpacity={0.22}/><stop offset="100%" stopColor="#10b981" stopOpacity={0}/></linearGradient></defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                  <XAxis dataKey="chartDate" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => String(value ?? '').slice(5)} minTickGap={24} />
                  <YAxis fontSize={12} tickLine={false} axisLine={false} width={72} tickFormatter={(value) => `৳${Number(value).toLocaleString()}`} />
                  <Tooltip formatter={(value) => [`৳${Number(value).toLocaleString()}`, 'Revenue']} contentStyle={{ backgroundColor: 'var(--background)', border: '1px solid var(--border)', borderRadius: '8px' }} />
                  <Area type="monotone" dataKey="amount" stroke="#10b981" strokeWidth={2} fill="url(#dashboardRevenue)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : <p className="flex min-h-64 items-center justify-center text-sm text-muted-foreground">No revenue data available.</p>}
        </section>
        <div className="space-y-4">
          <section aria-labelledby="attention-heading" className="rounded-xl border bg-card p-4 sm:p-5">
            <h2 id="attention-heading" className="text-lg font-semibold">Needs attention</h2>
            <div className="mt-3 divide-y divide-border">
              <Link href="/admin/inactive-students" className="flex min-h-14 items-center gap-3 py-3 hover:text-brand-700 dark:hover:text-brand-400">
                <AlertCircle className="h-5 w-5 shrink-0 text-amber-600" />
                <div className="min-w-0 flex-1"><p className="text-sm font-medium">Inactive students</p><p className="text-xs text-muted-foreground">No recorded learning activity in 14 days</p></div>
                <span className="font-semibold tabular-nums">{stats?.dropoutRiskCount ?? '—'}</span><ChevronRight className="h-4 w-4 shrink-0" />
              </Link>
              <Link href="/admin/missed-exams" className="flex min-h-14 items-center gap-3 py-3 hover:text-brand-600">
                <BookOpen className="h-5 w-5 shrink-0 text-muted-foreground" />
                <div className="min-w-0 flex-1"><p className="text-sm font-medium">Missed exams</p><p className="text-xs text-muted-foreground">Review attendance and follow-ups</p></div><ChevronRight className="h-4 w-4 shrink-0" />
              </Link>
              <Link href="/admin/doubts" className="flex min-h-14 items-center gap-3 py-3 hover:text-brand-600">
                <HelpCircle className="h-5 w-5 shrink-0 text-muted-foreground" /><span className="flex-1 text-sm font-medium">Open student questions</span><span className="font-semibold tabular-nums">{stats?.pendingDoubts ?? '—'}</span><ChevronRight className="h-4 w-4 shrink-0" />
              </Link>
            </div>
          </section>
          <section className="rounded-xl border bg-card p-4 sm:p-5">
            <h2 className="text-lg font-semibold">Exam performance</h2>
            <p className="mt-3 text-3xl font-semibold tabular-nums">{stats ? `${stats.passRate}%` : '—'}</p>
            <p className="text-sm text-muted-foreground">Overall pass rate</p>
            <Link href="/admin/academic-performance" className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-brand-700 dark:text-brand-400">View academic performance <ChevronRight className="h-4 w-4" /></Link>
          </section>
        </div>
      </div>
    </div>
  );
}
