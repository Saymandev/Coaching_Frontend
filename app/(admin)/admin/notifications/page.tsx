'use client';
import { useState } from 'react';
import { Megaphone } from 'lucide-react';
import { useNotifications } from '@/hooks/api/use-notifications';
import { NotificationInbox } from '@/modules/notification/components/notification-inbox';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from '@/components/ui/dialog';

export default function NotificationsPage() {
  const { broadcast } = useNotifications();
  const [open, setOpen] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [form, setForm] = useState({ title: '', message: '', audience: 'students' as 'students' | 'all' });
  const audienceLabel = form.audience === 'students' ? 'all active students' : 'all active users, including staff and guardians';
  return <main className="mx-auto w-full max-w-5xl space-y-6 px-2 py-4 sm:px-4 sm:py-6">
    <header className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-start sm:justify-between">
      <div><h1 className="text-2xl font-semibold text-foreground sm:text-3xl">Notifications</h1><p className="mt-2 max-w-xl text-sm text-muted-foreground">Read your updates and send announcements to your selected audience.</p></div>
      <Dialog open={open} onOpenChange={value => { if (!broadcast.isPending) { setOpen(value); setConfirmed(false); } }}>
        <DialogTrigger asChild><Button className="w-full shrink-0 sm:w-auto"><Megaphone className="mr-2 h-4 w-4" />New announcement</Button></DialogTrigger>
        <DialogContent className="max-h-[90dvh] w-[calc(100vw-1rem)] max-w-lg overflow-y-auto rounded-2xl border-border bg-background p-4 text-foreground sm:p-6">
          <DialogHeader><DialogTitle>Send an announcement</DialogTitle><DialogDescription>This adds a notification to each recipient's inbox. It does not send an SMS.</DialogDescription></DialogHeader>
          <form className="space-y-4" onSubmit={event => { event.preventDefault(); if (!confirmed || broadcast.isPending || !form.title.trim() || !form.message.trim()) return; broadcast.mutate({ ...form, title: form.title.trim(), message: form.message.trim(), category: 'GENERAL' }, { onSuccess: () => { setOpen(false); setConfirmed(false); setForm({ title: '', message: '', audience: 'students' }); } }); }}>
            <div className="space-y-2"><label htmlFor="announcement-audience" className="text-sm font-medium">Audience</label><select id="announcement-audience" value={form.audience} disabled={broadcast.isPending} onChange={event => { setForm(previous => ({ ...previous, audience: event.target.value as 'students' | 'all' })); setConfirmed(false); }} className="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm"><option value="students">All active students</option><option value="all">All active users</option></select></div>
            <div className="space-y-2"><label htmlFor="announcement-title" className="text-sm font-medium">Title</label><input id="announcement-title" maxLength={120} required disabled={broadcast.isPending} value={form.title} onChange={event => { setForm(previous => ({ ...previous, title: event.target.value })); setConfirmed(false); }} placeholder="For example, Tomorrow's class schedule" className="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" /><p className="text-xs text-muted-foreground">{form.title.length}/120 characters</p></div>
            <div className="space-y-2"><label htmlFor="announcement-message" className="text-sm font-medium">Message</label><Textarea id="announcement-message" maxLength={2000} required disabled={broadcast.isPending} value={form.message} onChange={event => { setForm(previous => ({ ...previous, message: event.target.value })); setConfirmed(false); }} placeholder="Write your announcement…" className="min-h-36 resize-y" /><p className="text-xs text-muted-foreground">{form.message.length}/2000 characters</p></div>
            <div className="rounded-xl border border-border bg-muted/40 p-4"><p className="text-sm font-medium">Review before sending</p><p className="mt-1 break-words text-sm text-muted-foreground">Recipients: {audienceLabel}.</p><label className="mt-3 flex items-start gap-3 text-sm"><input type="checkbox" checked={confirmed} disabled={broadcast.isPending} onChange={event => setConfirmed(event.target.checked)} className="mt-1 h-4 w-4" />I have checked the message and selected the correct audience.</label></div>
            <Button type="submit" disabled={!confirmed || broadcast.isPending || !form.title.trim() || !form.message.trim()} className="w-full">{broadcast.isPending ? 'Sending…' : 'Send announcement'}</Button>
          </form>
        </DialogContent>
      </Dialog>
    </header>
    <section className="rounded-2xl border border-border bg-card p-4 text-card-foreground sm:p-6"><h2 className="mb-4 text-lg font-semibold">Your inbox</h2><NotificationInbox /></section>
    <p className="text-xs leading-relaxed text-muted-foreground">Marking notifications as read does not delete them. Browser alerts depend on each recipient's permission and device support.</p>
  </main>;
}
