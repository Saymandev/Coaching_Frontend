'use client';
import { Bell, CheckCheck, AlertTriangle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useNotifications } from '@/hooks/api/use-notifications';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { notificationPath, notificationTime } from '@/lib/notification-ui';
import { openNotificationAttachment } from '@/services/notification-service';
import { FileDown } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export function NotificationInbox({ compact = false, onOpen }: { compact?: boolean; onOpen?: () => void }) {
  const { notifications, unreadCount, isLoading, isError, retry, markRead, markAllRead, hasMore, loadMore, isLoadingMore } = useNotifications();
  const router = useRouter();
  const { toast } = useToast();
  return <section aria-label="Notification inbox" className="min-w-0 space-y-4 text-foreground">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <p className="text-sm text-muted-foreground" aria-live="polite">{unreadCount} unread</p>
      <Button size="sm" variant="outline" disabled={!unreadCount || markAllRead.isPending} onClick={() => markAllRead.mutate()}>
        <CheckCheck className="mr-2 h-4 w-4" />{markAllRead.isPending ? 'Updating…' : 'Mark all as read'}
      </Button>
    </div>
    {isLoading ? <p role="status" className="p-6 text-sm text-muted-foreground">Loading notifications…</p> : isError ? <div role="alert" className="space-y-3 rounded-xl border border-border bg-muted/40 p-4"><p>Notifications could not be loaded.</p><Button variant="outline" size="sm" onClick={() => void retry()}>Try again</Button></div> : notifications.length === 0 ? <div className="rounded-xl border border-dashed border-border p-8 text-center"><Bell className="mx-auto mb-3 h-6 w-6 text-muted-foreground" /><p className="font-medium">No notifications yet</p><p className="mt-1 text-sm text-muted-foreground">New updates will appear here.</p></div> : <ul className="space-y-2">
      {(compact ? notifications.slice(0, 8) : notifications).map(notification => <li key={notification._id} className="space-y-2">
        <button type="button" disabled={markRead.isPending} aria-label={notification.title + (notification.isRead ? ', read' : ', unread')} onClick={async () => {
          if (!notification.isRead) { try { await markRead.mutateAsync(notification._id); } catch { return; } }
          const path = notificationPath(notification.actionUrl);
          if (path) { onOpen?.(); router.push(path); }
        }} className={cn('w-full rounded-xl border p-4 text-left transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60', notification.isRead ? 'border-border bg-card' : 'border-primary/30 bg-primary/5')}>
          <div className="flex items-start gap-3"><span className="mt-0.5 shrink-0 text-primary">{notification.type === 'alert' ? <AlertTriangle className="h-4 w-4" /> : <Bell className="h-4 w-4" />}</span><div className="min-w-0 flex-1"><div className="flex items-start gap-2"><h3 className="break-words text-sm font-semibold">{notification.title}</h3>{!notification.isRead && <span aria-hidden="true" className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary" />}</div><p className="mt-1 whitespace-pre-wrap break-words text-sm text-muted-foreground [overflow-wrap:anywhere]">{notification.message}</p><time dateTime={notification.createdAt} className="mt-2 block text-xs text-muted-foreground">{notificationTime(notification.createdAt)}</time></div></div>
        </button>
        {!!notification.attachments?.length && <div className="flex flex-wrap gap-2 px-2">{notification.attachments.map(file => <Button key={file.id} type="button" size="sm" variant="outline" onClick={() => { void openNotificationAttachment(file.id).catch(() => toast({ title: 'Could not open attachment', description: 'Please check your browser popup settings and try again.', variant: 'destructive' })); }}><FileDown className="mr-2 h-4 w-4"/>{file.filename}</Button>)}</div>}
      </li>)}
    </ul>}
    {!compact && hasMore && <Button variant="outline" className="w-full" disabled={isLoadingMore} onClick={() => void loadMore()}>{isLoadingMore ? 'Loading…' : 'Load older notifications'}</Button>}
  </section>;
}
