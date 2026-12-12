'use client';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { StudentService } from '@/services/student-service';
import { useDebounce } from '@/hooks/use-debounce';
import { useSession } from '@/hooks/api/use-session';
import type { Student } from '@/types/student';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { MatrixPagination } from '@/components/shared/matrix-pagination';
import { ExamDeviceManagementModal } from '@/modules/student/components/exam-device-management-modal';
import { BulkAccountRestrictionModal } from '@/modules/student/components/bulk-account-restriction-modal';
import { AccountRestrictionHistoryModal } from '@/modules/student/components/account-restriction-history-modal';

export function StudentAccessPage({ mode }: { mode: 'restricted' | 'device' }) {
  const { user } = useSession();
  const admin = user?.role === 'admin';
  const restricted = mode === 'restricted';
  const [search,setSearch] = useState('');
  const [page,setPage] = useState(1);
  const term = useDebounce(search.trim(), 400);
  const [device,setDevice] = useState<Student|null>(null);
  const [history,setHistory] = useState<Student|null>(null);
  const [access,setAccess] = useState<{ ids:string[]; action:'restrict'|'restore' }|null>(null);
  const params = { page, limit: 20, search: term || undefined, ...(restricted?{isRestricted:true}:{}) };
  const list = useQuery({ queryKey:['students',params], queryFn:()=>StudentService.getAll(params), enabled:admin && (restricted || !!term) });
  const rows = list.data?.data || [];
  return <div className="space-y-5">
    <header className="flex flex-wrap items-start justify-between gap-3"><div><h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{restricted?'Restricted students':'Exam device recovery'}</h1><p className="mt-1 text-sm text-muted-foreground">{restricted?'Review restricted accounts and restore access when appropriate.':'Find a student to check device locks and eligible exam recovery options.'}</p></div>
    {restricted && admin && <Button onClick={()=>setAccess({ids:[],action:'restrict'})}>Manage account access</Button>}</header>
    <section className="rounded-xl border bg-card p-4 space-y-4">
      <Input aria-label="Search students" placeholder="Search by name or roll number" value={search} onChange={e=>{setSearch(e.target.value);setPage(1);}} className="max-w-md"/>
      {!admin ? <p className="text-sm text-muted-foreground">Administrator access is required.</p> : !restricted && !term ? <p className="py-6 text-sm text-muted-foreground">Enter a name or roll number to find a student.</p> : list.isLoading ? <Skeleton className="h-48 rounded-xl"/> : list.isError ? <div role="alert" className="space-y-2 text-sm text-destructive">Could not load students. <Button variant="outline" onClick={()=>void list.refetch()}>Retry</Button></div> : !rows.length ? <p className="py-6 text-sm text-muted-foreground">No matching students.</p> : <>
      <div className="divide-y divide-border">{rows.map(student=><div key={student._id} className="flex flex-wrap items-center justify-between gap-3 py-4">
        <div className="min-w-0"><p className="font-medium break-words">{student.user?.fullName || student.fullName}</p><p className="text-sm text-muted-foreground">Roll: {student.studentId || 'Not assigned'} · OMR: {student.omrRoll || 'Not assigned'}</p>{restricted && student.user?.accountRestrictionReason && <p className="mt-1 text-sm text-muted-foreground">Reason: {student.user.accountRestrictionReason}</p>}</div>
        <div className="flex flex-wrap gap-2">{restricted ? <><Button variant="outline" disabled={!student.user?._id} onClick={()=>setHistory(student)}>History</Button><Button disabled={!student.user?._id} onClick={()=>setAccess({ids:[student.user._id],action:'restore'})}>Restore access</Button></> : <Button onClick={()=>setDevice(student)}>Check device</Button>}</div>
      </div>)}</div>
      <MatrixPagination page={page} totalPages={list.data?.totalPages ?? 1} total={list.data?.total ?? 0} onPageChange={setPage} label="students"/>
      </>}
    </section>
    {admin && device && <ExamDeviceManagementModal student={device} onClose={()=>setDevice(null)}/>}
    {admin && history && <AccountRestrictionHistoryModal open userId={history.user._id} studentName={history.user?.fullName || history.fullName} onOpenChange={open=>{if(!open)setHistory(null);}}/>}
    {admin && access && <BulkAccountRestrictionModal open selectedUserIds={access.ids} initialAction={access.action} onOpenChange={open=>{if(!open)setAccess(null);}} onApplied={()=>{void list.refetch();}}/>}
  </div>;
}
