'use client';

import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import api from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';

export function DeviceRecoveryPanel({ examId, studentId }: { examId: string; studentId: string }) {
  const [reason, setReason] = useState('');
  const { toast } = useToast();
  const recovery = useMutation({
    mutationFn: async () => {
      const { data } = await api.post(`/exam/${examId}/student/${studentId}/device-recovery`, { reason: reason.trim() });
      return { ...data, link: `${window.location.origin}/login#examRecovery=${data.token}` };
    },
    onError: (error: any) => toast({ title: 'Recovery link not created',
      description: error.response?.data?.message || 'Please retry.', variant: 'destructive' }),
  });
  return <section className="space-y-3 rounded-xl border border-border p-4">
    <h3 className="text-sm font-bold">Device died? Resume the same attempt</h3>
    <p className="text-xs text-muted-foreground">For an unfinished, unblocked exam only. Keeps saved answers and the original deadline.
      No extra time or SMS. A new link replaces the previous link.</p>
    <Input aria-label="Device recovery reason" placeholder="Reason, e.g. phone battery died" maxLength={300}
      value={reason} onChange={event => setReason(event.target.value)} />
    <Button type="button" variant="outline" disabled={reason.trim().length < 5 || recovery.isPending}
      onClick={() => recovery.mutate()}>{recovery.isPending ? 'Creating…' : 'Create Device Recovery Link'}</Button>
    {recovery.data && <div className="space-y-2 text-xs">
      <p>Link valid until {new Date(recovery.data.linkExpiresAt).toLocaleString()}.</p>
      <p>Exam deadline: {new Date(recovery.data.examExpiresAt).toLocaleString()}.</p>
      <p>Last server save: {new Date(recovery.data.lastSavedAt).toLocaleString()}.</p>
      <Input aria-label="Device recovery link" readOnly value={recovery.data.link} onFocus={event => event.target.select()} />
      <Button type="button" variant="outline" onClick={async () => {
        try { await navigator.clipboard.writeText(recovery.data.link); toast({ title: 'Link copied' }); }
        catch { toast({ title: 'Select and copy the link manually' }); }
      }}>Copy Link</Button>
      <p>Share privately with this student. They must sign in. The old device is revoked only when the link is accepted.</p>
    </div>}
  </section>;
}
