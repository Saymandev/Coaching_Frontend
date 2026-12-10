'use client';

import { CalendarClock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export function bdToday() {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone:'Asia/Dhaka', year:'numeric', month:'2-digit', day:'2-digit' }).formatToParts(new Date());
  const get = (kind: string) => parts.find(part => part.type === kind)?.value;
  return [get('year'), get('month'), get('day')].join('-');
}
export function deadlineFromPreset(preset: '7' | '15' | 'month', today = bdToday()) {
  const day = new Date(today + 'T00:00:00Z');
  if (preset === 'month') {
    const date = day.getUTCDate();
    day.setUTCDate(1);
    day.setUTCMonth(day.getUTCMonth() + 1);
    const last = new Date(Date.UTC(day.getUTCFullYear(), day.getUTCMonth()+1, 0)).getUTCDate();
    day.setUTCDate(Math.min(date,last));
  } else day.setUTCDate(day.getUTCDate() + Number(preset));
  return day.toISOString().slice(0,10);
}
export function PaymentDeadlineField({ due, date, enabled, onDate, onEnabled, existing = false }: {
  due: number; date: string; enabled: boolean; onDate:(date:string)=>void; onEnabled:(enabled:boolean)=>void; existing?:boolean;
}) {
  if (!Number.isFinite(due) || due <= 0) return null;
  const today = bdToday();
  return <section className="space-y-3 rounded-xl border border-border bg-background p-3 sm:p-4" aria-label="Payment deadline">
    <div className="flex items-start gap-2"><CalendarClock className="mt-0.5 h-5 w-5 text-brand-500"/><div><h3 className="text-sm font-semibold">Payment deadline</h3><p className="text-xs text-muted-foreground">Remaining due: ৳{due.toLocaleString('en-BD')}</p></div></div>
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {(['7','15','month'] as const).map(preset => <Button key={preset} type="button" size="sm" variant={date === deadlineFromPreset(preset,today) ? 'default' : 'outline'} onClick={()=>onDate(deadlineFromPreset(preset,today))}>{preset === 'month' ? '1 month' : preset + ' days'}</Button>)}
      <Button type="button" size="sm" variant="outline" onClick={()=>onDate('')}>Custom date</Button>
    </div>
    <label className="block space-y-1 text-xs font-semibold"><span>Payment due date</span><Input type="date" value={date} min={existing && date && date < today ? date : today} onChange={e=>onDate(e.target.value)} /></label>
    <label className="flex items-start gap-2 text-sm"><input className="mt-1 h-4 w-4 accent-emerald-600" type="checkbox" checked={enabled} onChange={e=>onEnabled(e.target.checked)}/><span>Automatically restrict enrollment access after deadline</span></label>
    <p className="text-xs text-muted-foreground">{enabled ? 'Unpaid active enrollments are restricted after the selected day (Bangladesh time). Full payment or an extended deadline restores payment-restricted access.' : 'Record a deadline without automatic access restriction.'}</p>
  </section>;
}
