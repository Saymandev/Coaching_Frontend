'use client';

import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import api from '@/lib/api-client';

type Period = { _id: string; startDateKey: string; endDateKey: string; removedAt?: string };

export function OmrProtectionSettings({ periods = [], onSaved }: {
  periods?: Period[]; onSaved: () => Promise<unknown>;
}) {
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka' }).format(new Date());
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(today);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const pending = useRef(false);
  const overlaps = periods.some(period => period._id !== editingId && !period.removedAt && period.startDateKey <= endDate && period.endDateKey >= startDate);
  const covered = periods.some(period => period._id !== editingId && !period.removedAt && period.startDateKey <= startDate && period.endDateKey >= endDate);
  async function save(periodId?: string) {
    if (pending.current || (!periodId && overlaps)) return;
    pending.current = true; setBusy(true); setMessage('');
    try {
      if (periodId) await api.delete(`/student/profile/me/omr-protection/${periodId}`);
      else if (editingId) await api.patch(`/student/profile/me/omr-protection/${editingId}`, { startDate, endDate });
      else await api.post('/student/profile/me/omr-protection', { startDate, endDate });
      await onSaved();
      setEditingId(null);
      setMessage(periodId ? 'Protection removed for exams that have not started. Earlier exam decisions are preserved.' : 'Offline OMR protection saved.');
    } catch (error: any) {
      setMessage(error.response?.data?.message || 'Could not update protection. Refresh your profile before trying again.');
    } finally { pending.current = false; setBusy(false); }
  }
  const visible = periods.filter(period => !period.removedAt && period.endDateKey >= today);
  return <section className="rounded-2xl border border-border bg-card p-5 space-y-4">
    <h3 className="font-bold">Offline OMR Protection</h3>
    <p className="text-sm text-muted-foreground">Block offline OMR use of your roll for selected dates. You can still take online exams.</p>
    {visible.map(period => <div key={period._id} className="rounded-xl border border-border p-3 space-y-2">
      <p className="text-sm">{period.startDateKey} – {period.endDateKey} (Bangladesh time)</p>
      <div className="flex gap-2">
        <Button variant="outline" disabled={busy} onClick={() => { setEditingId(period._id); setStartDate(period.startDateKey < today ? today : period.startDateKey); setEndDate(period.endDateKey); setMessage(''); }}>Edit dates</Button>
        <Button variant="outline" disabled={busy} onClick={() => void save(period._id)}>Remove protection</Button>
      </div>
    </div>)}
    {!visible.length && <p className="text-sm text-muted-foreground">No current or future protection.</p>}
    <form className="space-y-3" onSubmit={event => { event.preventDefault(); void save(); }}>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-sm space-y-1 block">Start date<Input aria-label="Protection start date" type="date" required min={today} value={startDate} disabled={busy} onChange={event => setStartDate(event.target.value)} /></label>
        <label className="text-sm space-y-1 block">End date<Input aria-label="Protection end date" type="date" required min={startDate} value={endDate} disabled={busy} onChange={event => setEndDate(event.target.value)} /></label>
      </div>
      <p className="text-xs text-muted-foreground">Both dates are included. You can edit or remove protection when no affected exam for your batch is running. Each exam keeps the decision from its start time, including sheets uploaded later.</p>
      {overlaps && <p role="status" className="text-sm text-muted-foreground">{covered ? 'Protection is already active for these dates.' : 'These dates overlap existing protection. Choose a separate range.'}</p>}
      <Button type="submit" disabled={busy || overlaps || !startDate || !endDate || startDate < today || endDate < startDate}>{busy ? 'Saving…' : covered ? 'Already protected' : editingId ? 'Save changes' : 'Activate protection'}</Button>
      {editingId && <Button type="button" variant="outline" disabled={busy} onClick={() => setEditingId(null)}>Cancel edit</Button>}
    </form>
    {message && <p role="status" className="text-sm">{message}</p>}
  </section>;
}
