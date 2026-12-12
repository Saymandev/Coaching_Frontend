'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useDefaulters } from '@/hooks/api/use-payments';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { MatrixPagination } from '@/components/shared/matrix-pagination';
import { Badge } from '@/components/ui/badge';

const PAGE_SIZE=20;
export default function Page(){
  const query=useDefaulters();
  const [search,setSearch]=useState('');
  const [filter,setFilter]=useState<'overdue'|'all'>('overdue');
  const [page,setPage]=useState(1);
  const records=query.data ?? [];
  const rows=records.filter((row:any)=>(filter==='all'||row.status==='overdue')&&[row.student?.user?.fullName,row.student?.studentId,row.student?.omrRoll,row.batch?.name].some(v=>String(v??'').toLowerCase().includes(search.trim().toLowerCase())));
  const pages=Math.max(1,Math.ceil(rows.length/PAGE_SIZE)), current=Math.min(page,pages);
  return <div className="space-y-5">
    <header className="flex flex-wrap items-start justify-between gap-3"><div><h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Outstanding fees</h1><p className="mt-1 text-sm text-muted-foreground">Review unpaid balances and overdue enrollments.</p></div><Button asChild><Link href="/admin/payments">Collect payment</Link></Button></header>
    <section className="rounded-xl border bg-card p-4 space-y-4">
      <div className="flex flex-wrap items-center gap-2"><Button variant={filter==='overdue'?'default':'outline'} onClick={()=>{setFilter('overdue');setPage(1);}}>Overdue</Button><Button variant={filter==='all'?'default':'outline'} onClick={()=>{setFilter('all');setPage(1);}}>All unpaid balances</Button></div>
      <Input aria-label="Search unpaid balances" placeholder="Search by name, roll or batch" value={search} onChange={e=>{setSearch(e.target.value);setPage(1);}} className="max-w-md"/>
      {query.isLoading ? <Skeleton className="h-48 rounded-xl"/> : query.isError ? <div role="alert" className="space-y-2 text-sm text-destructive">Could not load outstanding fees. <Button variant="outline" onClick={()=>void query.refetch()}>Retry</Button></div> : <>
      <p className="text-sm text-muted-foreground">{rows.length} enrollment records · Balance: ৳{rows.reduce((sum:number,row:any)=>sum+Number(row.balanceAmount||0),0).toLocaleString('en-BD')}</p>
      {!rows.length?<p className="py-6 text-sm text-muted-foreground">No unpaid balances match these filters.</p>:<div className="divide-y divide-border">{rows.slice((current-1)*PAGE_SIZE,current*PAGE_SIZE).map((row:any)=><div key={row._id} className="flex flex-wrap items-center justify-between gap-3 py-4"><div className="min-w-0"><p className="font-medium break-words">{row.student?.user?.fullName || 'Unknown student'}</p><p className="text-sm text-muted-foreground">{row.batch?.name || 'Unknown batch'} · Roll: {row.student?.studentId || 'Not assigned'}</p></div><div className="flex items-center gap-3"><Badge variant="outline">{row.status==='overdue'?'Overdue':'Unpaid'}</Badge><span className="font-semibold tabular-nums">৳{Number(row.balanceAmount||0).toLocaleString('en-BD')}</span></div></div>)}</div>}
      <MatrixPagination page={current} totalPages={pages} total={rows.length} onPageChange={setPage} label="enrollments"/>
      </>}
    </section>
  </div>;
}
