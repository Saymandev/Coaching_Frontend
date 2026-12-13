'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { BellRing, Inbox } from 'lucide-react';
import { NotificationService, type PopupSummary } from '@/services/notification-service';
import { NotificationAttachments } from './notification-attachments';
import { useSession } from '@/hooks/api/use-session';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { notificationTime } from '@/lib/notification-ui';

export function NotificationPopups() {
  const pathname = usePathname();
  const { user } = useSession();
  if (user?.role !== 'student' || !user.id || pathname !== '/dashboard') return null;
  return <GroupedPopups key={user.id} userId={user.id}/>;
}

function GroupedPopups({ userId }: { userId: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [snapshot, setSnapshot] = useState<PopupSummary | null>(null);
  const [working, setWorking] = useState(false);
  const busy = useRef(false);
  const dismissed = useRef('');
  const { data: summary } = useQuery({
    queryKey: ['notification-popup-summary', userId],
    queryFn: NotificationService.getPopupSummary,
    refetchOnWindowFocus: true,
    refetchInterval: 30000,
  });

  useEffect(() => {
    // Freeze the preview and cutoff while the dialog is open. Ordinary items
    // stay in the inbox; only important/urgent items trigger an interruption.
    if (!snapshot && summary?.previews.length && summary.cutoff > dismissed.current) {
      setSnapshot(summary);
    }
  }, [summary, snapshot]);

  async function finish(openInbox = false) {
    if (!snapshot || busy.current) return;
    busy.current = true; setWorking(true);
    try {
      await NotificationService.dismissPopupSummary(snapshot.cutoff);
      dismissed.current = snapshot.cutoff;
      await queryClient.cancelQueries({ queryKey: ['notification-popup-summary', userId] });
      queryClient.setQueryData<PopupSummary>(['notification-popup-summary', userId], { total: 0, cutoff: snapshot.cutoff, previews: [] });
      setSnapshot(null);
      void queryClient.invalidateQueries({ queryKey: ['notification-popup-summary', userId] });
      void queryClient.invalidateQueries({ queryKey: ['notification-popups', userId] });
      if (openInbox) router.push('/notifications');
    } catch {
      toast({ title: 'Could not dismiss notifications', description: 'Please retry. Your announcements remain unread in the inbox.', variant: 'destructive' });
    } finally { busy.current = false; setWorking(false); }
  }

  return <Dialog open={!!snapshot} onOpenChange={open => { if (!open) void finish(); }}>
    {snapshot && <DialogContent className="flex max-h-[min(88dvh,720px)] w-[calc(100vw-1rem)] max-w-xl flex-col gap-4 overflow-hidden rounded-2xl border-border bg-card p-4 text-card-foreground sm:p-6">
      <DialogHeader className="shrink-0">
        <div className="mb-1 flex items-center gap-2 text-sm font-semibold text-brand-700 dark:text-brand-400"><BellRing className="h-5 w-5"/> Important updates</div>
        <DialogTitle className="text-xl">You have {snapshot.total} new notification{snapshot.total === 1 ? '' : 's'}</DialogTitle>
        <DialogDescription>Review the highlights or continue to your dashboard. Your unread notifications will remain in your inbox.</DialogDescription>
      </DialogHeader>
      <div className="min-h-0 space-y-3 overflow-y-auto overscroll-contain pr-1">
        {snapshot.previews.map(item => <article key={item._id} className="space-y-2 rounded-xl border border-border p-3">
          <div className="flex flex-wrap items-center justify-between gap-2"><span className={item.priority === 'URGENT' ? 'text-xs font-semibold text-destructive' : 'text-xs font-semibold text-brand-700 dark:text-brand-400'}>{item.priority === 'URGENT' ? 'Urgent' : 'Important'}</span><span className="text-xs text-muted-foreground">{notificationTime(item.createdAt)}</span></div>
          <h3 className="break-words text-sm font-semibold">{item.title}</h3>
          <p className="whitespace-pre-wrap break-words text-sm text-muted-foreground">{item.message}</p>
          {!!item.attachments?.length && <NotificationAttachments attachments={item.attachments}/>}
        </article>)}
        {snapshot.total > snapshot.previews.length && <p className="text-center text-xs text-muted-foreground">{snapshot.total - snapshot.previews.length} more notifications in your inbox.</p>}
      </div>
      <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
        <Button variant="outline" className="min-h-11 flex-1" disabled={working} onClick={() => void finish(true)}><Inbox className="mr-2 h-4 w-4"/> View notifications</Button>
        <Button className="min-h-11 flex-1 bg-brand-600 text-white hover:bg-brand-700" disabled={working} onClick={() => void finish()}>{working ? 'Updating…' : 'Continue to dashboard'}</Button>
      </div>
    </DialogContent>}
  </Dialog>;
}
