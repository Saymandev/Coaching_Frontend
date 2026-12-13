'use client';

import { useState, type ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LockKeyhole, RefreshCw } from 'lucide-react';
import api from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { PurchaseRequestModal } from './purchase-request-modal';

type Due = { enrollmentId: string; batchId: string | null; batch: string; course: string; balance: number; deadline: string | null };
type Access = { paymentOnly: boolean; eligibleCount: number; outstanding: number; overdue: Due[] };
const money = (amount: number) => '৳' + amount.toLocaleString('en-BD', { maximumFractionDigits: 2 });
const date = (value: string | null) => value ? new Date(value).toLocaleDateString('en-GB', {timeZone:'Asia/Dhaka',day:'numeric',month:'short',year:'numeric'}) : 'Not recorded';

export function PaymentAccessGate({ children, paymentHistory, userId, signOut }: { children: ReactNode; paymentHistory: ReactNode; userId: string; signOut: () => Promise<void> }) {
  const pathname = usePathname();
  const [selected, setSelected] = useState<Due | null>(null);
  // Never interrupt a timed exam with periodic entitlement refresh.
  const examWorkspace = pathname.startsWith('/courses/exams/') && !pathname.includes('/routine');
  const { data, isPending, isError, isFetching, refetch } = useQuery<Access>({
    queryKey: ['student-payment-access', userId],
    queryFn: async ({signal}) => {
      const response = (await api.get<Access>('/enrollment/my/payment-access', {signal})).data;
      if (typeof response?.paymentOnly !== 'boolean' || !Array.isArray(response.overdue)) throw new Error('Invalid payment access status');
      return response;
    },
    staleTime: 30000, refetchOnWindowFocus: !examWorkspace, refetchInterval: examWorkspace ? false : 60000,
  });
  if (!data && (isPending || isError)) return <main className="flex min-h-screen items-center justify-center bg-background p-4 text-foreground"><section className="w-full max-w-md space-y-3 rounded-2xl border bg-card p-5"><h1 className="font-semibold">{isError ? 'Unable to check course access' : 'Checking course access…'}</h1>{isError && <><p className="text-sm text-muted-foreground">Please retry. Your payments and results have not changed.</p><Button className="w-full" onClick={()=>void refetch()} disabled={isFetching}>Try again</Button><Button variant="outline" className="w-full" onClick={()=>void signOut()}>Sign out</Button></>}</section></main>;
  if (!data?.paymentOnly) return <>{children}</>;
  return <main className="min-h-screen bg-background px-4 py-6 text-foreground sm:py-12">
    <section className="mx-auto w-full max-w-2xl space-y-4">
      <header className="rounded-2xl border bg-card p-5 text-center sm:p-7">
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-destructive/10 text-destructive"><LockKeyhole size={26}/></div>
        <h1 className="text-xl font-bold sm:text-2xl">Course access temporarily restricted</h1>
        <p className="mt-2 text-sm text-muted-foreground">Clear the overdue balance to restore your course access after payment confirmation.</p>
        <p className="mt-4 text-sm text-muted-foreground">Outstanding balance</p><p className="text-3xl font-bold tabular-nums text-destructive">{money(data.outstanding)}</p>
      </header>
      {data.overdue.map(row=><article key={row.enrollmentId} className="space-y-2 rounded-xl border bg-card p-4"><div className="flex flex-wrap items-start justify-between gap-2"><div className="min-w-0"><h2 className="break-words font-semibold">{row.course}</h2><p className="text-xs text-muted-foreground">{row.batch}</p></div><p className="font-semibold tabular-nums">{money(row.balance)}</p></div><p className="text-xs text-muted-foreground">Payment deadline: {date(row.deadline)}</p><Button className="min-h-11 w-full" disabled={!row.batchId} onClick={()=>setSelected(row)}>Pay outstanding balance</Button>{!row.batchId&&<p className="text-xs text-muted-foreground">Contact the accounts office to settle this enrollment.</p>}</article>)}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <Button asChild variant="outline"><Link href="/dashboard/payments">Payment history &amp; support</Link></Button>
        <Button variant="outline" disabled={isFetching} onClick={()=>void refetch()}><RefreshCw className="mr-2 h-4 w-4"/>Check payment status</Button>
      </div>
      {isError&&<p role="alert" className="text-sm text-destructive">Could not refresh payment status. Please retry.</p>}
      {pathname === '/dashboard/payments' && <section className="min-w-0 rounded-xl border bg-card p-3 sm:p-4">{paymentHistory}</section>}
      <Button variant="ghost" className="w-full" onClick={()=>void signOut()}>Sign out</Button>
    </section>
    {selected && <PurchaseRequestModal key={selected.enrollmentId} open={!!selected} onOpenChange={open=>{if(!open){setSelected(null);void refetch();}}} batch={{_id:selected.batchId,enrollmentId:selected.enrollmentId,price:selected.balance,course:{title:selected.course,price:selected.balance}}}/>}
  </main>;
}
