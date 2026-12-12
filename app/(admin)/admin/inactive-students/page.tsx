'use client';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { AnalyticsService } from '@/services/analytics-service';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { MatrixPagination } from '@/components/shared/matrix-pagination';
import { Skeleton } from '@/components/ui/skeleton';
import { Phone, RefreshCw } from 'lucide-react';

type InactiveStudent = { _id: string; fullName: string; phoneNumber?: string; email?: string; lastActive?: string | null };
const PAGE_SIZE = 20;
export default function Page() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const list = useQuery<InactiveStudent[]>({
    queryKey: ['admin-inactive-students'], queryFn: AnalyticsService.getAtRiskStudents,
    enabled: false, retry: false, staleTime: 60_000, refetchOnWindowFocus: false, refetchOnReconnect: false,
  });
  const rows = (list.data ?? []).filter(row => [row.fullName,row.phoneNumber,row.email].some(v => v?.toLowerCase().includes(search.trim().toLowerCase())));
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  return <div className="space-y-5">
    <header className="flex flex-wrap items-start justify-between gap-3">
      <div><h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Inactive students</h1><p className="mt-1 text-sm text-muted-foreground">Enrolled students with no recorded learning activity in the last 14 days.</p></div>
      <Button disabled={list.isFetching} onClick={() => { setPage(1); void list.refetch(); }}><RefreshCw className={'mr-2 h-4 w-4 '+(list.isFetching?'animate-spin':'')}/>{list.isFetching?'Loading students...':list.data?'Refresh list':'Load students'}</Button>
    </header>
    <section className="rounded-xl border bg-card p-4">
      <p className="text-sm text-muted-foreground">Students in this list</p><p className="mt-2 text-2xl font-semibold tabular-nums">{list.data?.length.toLocaleString() ?? '—'}</p>
      <p className="mt-2 text-sm text-muted-foreground">This list covers enrolled students. The overview count may differ because it uses all student records.</p>
    </section>
    {list.isError && <p role="alert" className="rounded-lg border border-destructive/30 p-4 text-sm text-destructive">Could not load inactive students. Select Load students or Refresh list to try again.</p>}
    {list.isFetching && !list.data ? <Skeleton className="h-52 w-full rounded-xl"/> : !list.data ? <p className="rounded-xl border border-dashed p-6 text-sm text-muted-foreground">Select Load students to retrieve the latest list.</p> : <section className="rounded-xl border bg-card p-4 space-y-4">
      <Input aria-label="Search inactive students" placeholder="Search by name, phone or email" value={search} onChange={e=>{setSearch(e.target.value);setPage(1);}} className="max-w-md"/>
      {!rows.length ? <p className="py-6 text-center text-sm text-muted-foreground">No students match this search.</p> : <div className="divide-y divide-border">
        {rows.slice((current-1)*PAGE_SIZE,current*PAGE_SIZE).map(row=><div key={row._id} className="flex flex-wrap items-center justify-between gap-3 py-4">
          <div className="min-w-0"><p className="font-medium break-words">{row.fullName}</p><p className="text-sm text-muted-foreground">{row.email || 'No email saved'}</p></div>
          <p className="text-sm text-muted-foreground">Last active: {row.lastActive ? new Date(row.lastActive).toLocaleDateString('en-GB',{timeZone:'Asia/Dhaka'}) : 'No activity recorded'}</p>
          {row.phoneNumber ? <a className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-brand-700 dark:text-brand-400" href={'tel:'+row.phoneNumber}><Phone className="h-4 w-4"/>{row.phoneNumber}</a> : <span className="text-sm text-muted-foreground">No phone number</span>}
        </div>)}
      </div>}
      <MatrixPagination page={current} totalPages={pages} total={rows.length} onPageChange={setPage} label="students"/>
    </section>}
  </div>;
}
