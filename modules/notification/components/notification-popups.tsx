'use client';

import { useState } from 'react';
import { usePathname } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { BellRing, FileDown, Loader2 } from 'lucide-react';
import { NotificationService, openNotificationAttachment } from '@/services/notification-service';
import { useSession } from '@/hooks/api/use-session';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

export function NotificationPopups() {
  const pathname = usePathname();
  const { user } = useSession();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [working, setWorking] = useState(false);
  const [openingFile, setOpeningFile] = useState<string | null>(null);
  const visible = user?.role === 'student' && pathname === '/dashboard';
  const { data: pending = [] } = useQuery({
    queryKey: ['notification-popups', user?.id],
    queryFn: NotificationService.getPendingPopups,
    enabled: visible,
    refetchOnWindowFocus: true,
    refetchInterval: 30000,
  });
  const current = visible ? pending[0] : undefined;

  const finishCurrent = async (markRead: boolean) => {
    if (!current || working) return;
    setWorking(true);
    try {
      if (markRead) await NotificationService.markAsRead(current._id);
      else await NotificationService.markPopupSeen(current._id);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['notification-popups', user?.id] }),
        queryClient.invalidateQueries({ queryKey: ['notifications', user?.id] }),
        queryClient.invalidateQueries({ queryKey: ['unread-notifications-count', user?.id] }),
      ]);
    } catch {
      toast({ title: 'Could not update notification', description: 'Please retry. Your announcement is still saved in the inbox.', variant: 'destructive' });
    } finally { setWorking(false); }
  };
  const openFile = async (id: string) => {
    setOpeningFile(id);
    try {
      await openNotificationAttachment(id);
    } catch {
      toast({ title: 'File unavailable', description: 'Please try again from your notification inbox.', variant: 'destructive' });
    } finally { setOpeningFile(null); }
  };

  return <Dialog open={!!current} onOpenChange={open => { if (!open && current) void finishCurrent(false); }}>
    {current && <DialogContent onInteractOutside={event => event.preventDefault()} className="max-h-[min(88dvh,680px)] w-[calc(100vw-1rem)] max-w-lg overflow-y-auto rounded-3xl border-border bg-card p-5 text-card-foreground shadow-2xl sm:p-7">
      <DialogHeader>
        <div className="mb-2 flex flex-wrap items-center gap-2"><span className="inline-flex items-center gap-1 rounded-full bg-brand-500/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-brand-700 dark:text-brand-400"><BellRing className="h-3.5 w-3.5"/> New notification</span><span className="text-xs text-muted-foreground">1 of {pending.length}{pending.length === 20 ? '+' : ''}</span></div>
        {current.priority && current.priority !== 'NORMAL' && <p className={`text-xs font-bold uppercase tracking-wide ${current.priority === 'URGENT' ? 'text-destructive' : 'text-brand-700 dark:text-brand-400'}`}>{current.priority} update</p>}
        <DialogTitle className="break-words text-xl leading-snug sm:text-2xl">{current.title}</DialogTitle>
        <DialogDescription className="whitespace-pre-wrap break-words pt-2 text-sm leading-6 text-foreground/80">{current.message}</DialogDescription>
      </DialogHeader>
      {!!current.attachments?.length && <div className="space-y-2 rounded-xl border border-border bg-muted/30 p-3"><p className="text-xs font-semibold text-muted-foreground">Attached files</p>{current.attachments.map(file => <Button key={file.id} type="button" variant="outline" className="w-full justify-start gap-2 text-sm" disabled={openingFile === file.id} onClick={() => void openFile(file.id)}>{openingFile === file.id ? <Loader2 className="h-4 w-4 animate-spin"/> : <FileDown className="h-4 w-4"/>}<span className="min-w-0 truncate">{file.filename}</span></Button>)}</div>}
      <div className="flex flex-col gap-2 sm:flex-row"><Button className="min-h-11 flex-1" variant="outline" disabled={working} onClick={() => void finishCurrent(true)}>Mark as read</Button><Button className="min-h-11 flex-1 bg-brand-600 text-white hover:bg-brand-700" disabled={working} onClick={() => void finishCurrent(false)}>{working ? 'Updating…' : pending.length > 1 ? 'Next notification' : 'Done'}</Button></div>
      <p className="text-center text-xs text-muted-foreground">Every new notification is shown once on your dashboard. Dismissed items remain in your inbox.</p>
    </DialogContent>}
  </Dialog>;
}
