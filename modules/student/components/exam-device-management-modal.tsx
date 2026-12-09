'use client';

import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Loader2, RefreshCw, Smartphone, Unlock } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import api from '@/lib/api-client';
import { DeviceRecoveryPanel } from '@/modules/exam/components/device-recovery-panel';
import type { Student } from '@/types/student';

type Attempt = {
  attemptId: string; examId: string | null; title: string; expiresAt: string | null;
  lastSavedAt: string | null; status: string; canRecover: boolean;
};
type DeviceStatus = {
  state: 'UNLOCKED' | 'STALE' | 'PROTECTED'; locked: boolean; canRelease: boolean;
  activeAttempts: Attempt[]; recentAttempts: Attempt[]; hasMoreActive: boolean;
};
const date = (value: string | null) => value ? new Date(value).toLocaleString('en-GB', { timeZone: 'Asia/Dhaka' }) : 'Unavailable';
const message = (e: any) => typeof e?.response?.data?.message === 'string' ? e.response.data.message : 'Please refresh and try again.';

function AttemptRow({ attempt }: { attempt: Attempt }) {
  return <div className="rounded-lg border border-border p-3 space-y-1.5">
    <div className="flex items-start justify-between gap-2">
      <p className="text-sm font-semibold break-words min-w-0">{attempt.title}</p>
      <Badge variant="outline" className="shrink-0">{attempt.status}</Badge>
    </div>
    <div className="text-xs text-muted-foreground space-y-1">
      <p>Deadline: {date(attempt.expiresAt)}</p>
      <p>Last saved: {date(attempt.lastSavedAt)}</p>
    </div>
  </div>;
}

export function ExamDeviceManagementModal({ student, onClose }: { student: Student; onClose: () => void }) {
  const [reason, setReason] = useState('');
  const [selectedAttempt, setSelectedAttempt] = useState<string | null>(null);
  const { toast } = useToast();
  const path = '/exam/student/' + encodeURIComponent(student._id);
  const status = useQuery({
    queryKey: ['student-exam-device', student._id],
    queryFn: async () => (await api.get<DeviceStatus>(path + '/device-status')).data,
    staleTime: 0, gcTime: 0, refetchOnMount: 'always', retry: false,
  });
  const release = useMutation({
    mutationFn: async () => (await api.post<{released: boolean; message: string}>(path + '/release-expired-lock', { reason: reason.trim() })).data,
    onSuccess: (data) => {
      toast({ title: data.released ? 'Exam device lock released' : 'Already unlocked', description: data.message });
      setReason(''); setSelectedAttempt(null); void status.refetch();
    },
    onError: (error) => {
      toast({ title: 'Lock was not released', description: message(error), variant: 'destructive' });
      void status.refetch();
    },
  });
  const data = status.data;
  const eligible = data?.activeAttempts.find(a => a.attemptId === selectedAttempt && a.canRecover);
  return <Dialog open onOpenChange={open => { if (!open && !release.isPending) onClose(); }}>
    <DialogContent className="w-[calc(100%-2rem)] max-w-xl max-h-[90dvh] overflow-y-auto rounded-xl p-4 sm:p-6">
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2 text-lg"><Smartphone className="h-5 w-5" /> Exam Device Management</DialogTitle>
        <DialogDescription>{student.user?.fullName || student.fullName} · Roll: {student.studentId || 'N/A'}</DialogDescription>
      </DialogHeader>
      <div className="flex justify-end">
        <Button type="button" size="sm" variant="outline" disabled={status.isFetching || release.isPending}
          onClick={() => { setSelectedAttempt(null); void status.refetch(); }}>
          <RefreshCw className={'mr-2 h-4 w-4 ' + (status.isFetching ? 'animate-spin' : '')} /> Refresh
        </Button>
      </div>
      {status.isPending ? <div role="status" className="flex items-center gap-2 py-5 text-sm text-muted-foreground"><Loader2 className="animate-spin h-4 w-4" /> Checking exam sessions…</div> :
        status.isError ? <p role="alert" className="rounded-lg border border-destructive/30 p-3 text-sm text-destructive">{message(status.error)}</p> :
        data && <div className="space-y-4">
          <div className="rounded-xl border border-border bg-muted/40 p-3 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-medium">Device lock status</span>
              <Badge variant="outline">{data.state === 'STALE' ? 'Expired lock' : data.state === 'PROTECTED' ? 'Protected' : 'Unlocked'}</Badge>
            </div>
            <p className="text-sm text-muted-foreground">{data.state === 'STALE' ? 'No unfinished exam with time remaining or an unknown deadline. Safe to release this lock.' : data.state === 'PROTECTED' ? 'A potentially active attempt exists. Direct unlock is prohibited. Use recovery for eligible exams.' : 'No exam device lock is present.'}</p>
          </div>
          {data.canRelease && <section className="rounded-lg border border-border p-3 space-y-3">
            <h3 className="text-sm font-semibold">Release expired device lock</h3>
            <p className="text-xs text-muted-foreground">Signs out previous devices. Does not submit, reopen or change answers, marks or exam time.</p>
            <label htmlFor="exam-lock-release-reason" className="text-sm font-medium">Reason</label>
            <Input id="exam-lock-release-reason" value={reason} onChange={e => setReason(e.target.value)} maxLength={300} placeholder="e.g. Student's phone stopped working" />
            <Button type="button" className="w-full sm:w-auto" disabled={reason.trim().length < 5 || release.isPending || status.isFetching}
              onClick={() => release.mutate()}>
              {release.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Unlock className="mr-2 h-4 w-4" />} Release Expired Device Lock
            </Button>
          </section>}
          <section className="space-y-2">
            <h3 className="text-sm font-semibold">Protected / unfinished exams</h3>
            {data.activeAttempts.length === 0 && <p className="text-sm text-muted-foreground">No active or unknown-deadline attempts.</p>}
            {data.activeAttempts.map(attempt => <div key={attempt.attemptId} className="space-y-2">
              <AttemptRow attempt={attempt} />
              {attempt.canRecover && attempt.examId && <Button type="button" size="sm" variant="outline" onClick={() => setSelectedAttempt(attempt.attemptId)}>Device recovery</Button>}
            </div>)}
            {data.hasMoreActive && <p className="text-xs text-muted-foreground">Showing the first 20 protected attempts. All attempts are checked before release.</p>}
            {eligible?.examId && <DeviceRecoveryPanel key={eligible.attemptId} examId={eligible.examId} studentId={student._id} />}
          </section>
          <section className="space-y-2">
            <h3 className="text-sm font-semibold">Recent exams</h3>
            {data.recentAttempts.length === 0 && <p className="text-sm text-muted-foreground">No recent exam attempts.</p>}
            {data.recentAttempts.map(attempt => <AttemptRow key={attempt.attemptId} attempt={attempt} />)}
          </section>
        </div>}
    </DialogContent>
  </Dialog>;
}
