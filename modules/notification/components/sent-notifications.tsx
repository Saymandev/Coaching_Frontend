'use client';

import { useInfiniteQuery } from '@tanstack/react-query';
import { Bell, CheckCheck, Clock3, RefreshCcw, Send, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSession } from '@/hooks/api/use-session';
import { notificationTime } from '@/lib/notification-ui';
import { NotificationService, type SentNotification } from '@/services/notification-service';
import { NotificationAttachments } from './notification-attachments';

const audienceLabels: Record<string, string> = {
  all: 'All active students', batches: 'Selected batches', students: 'Selected students',
};

function SentItem({ item }: { item: SentNotification }) {
  const priority = item.priority ?? 'NORMAL';
  return <li className="min-w-0 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5">
    <div className="flex min-w-0 flex-wrap items-start justify-between gap-3">
      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300"><CheckCheck className="h-3.5 w-3.5"/> Sent</span>
          {priority !== 'NORMAL' && <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${priority === 'URGENT' ? 'bg-destructive/10 text-destructive' : 'bg-amber-500/10 text-amber-700 dark:text-amber-300'}`}>{priority}</span>}
        </div>
        <h3 className="break-words text-base font-semibold leading-snug sm:text-lg">{item.title}</h3>
      </div>
      <time dateTime={item.createdAt} className="inline-flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground"><Clock3 className="h-3.5 w-3.5"/>{notificationTime(item.createdAt)}</time>
    </div>
    <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-relaxed text-muted-foreground [overflow-wrap:anywhere]">{item.message}</p>
    <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border pt-3 text-xs text-muted-foreground">
      <span className="inline-flex items-center gap-1.5"><Users className="h-4 w-4 text-primary"/><strong className="text-foreground">{item.recipientCount}</strong> recipients</span>
      <span className="inline-flex items-center gap-1.5"><CheckCheck className="h-4 w-4"/>{item.readCount} read</span>
      <span>{audienceLabels[item.target ?? ''] ?? 'Student recipients'}</span>
    </div>
    {!!item.attachments?.length && <div className="mt-4 space-y-2"><p className="text-xs font-semibold text-muted-foreground">Shared files</p><NotificationAttachments attachments={item.attachments}/></div>}
  </li>;
}

export function SentNotifications() {
  const { user } = useSession();
  const query = useInfiniteQuery({
    queryKey: ['sent-notifications', user?.id],
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam }) => NotificationService.getSentNotifications(pageParam),
    getNextPageParam: page => page.length === 20 ? page[page.length - 1].id : undefined,
    enabled: !!user?.id,
  });
  const items = query.data?.pages.flat() ?? [];

  return <section aria-label="Sent notification history" className="space-y-4 text-foreground">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><h2 className="text-lg font-semibold">Sent notifications</h2><p className="mt-1 text-xs text-muted-foreground">One entry per announcement, including recipient count and shared files.</p></div>
      <Button type="button" variant="outline" size="sm" disabled={query.isFetching} onClick={() => void query.refetch()}><RefreshCcw className={`mr-2 h-4 w-4 ${query.isFetching ? 'animate-spin' : ''}`}/>Refresh</Button>
    </div>
    {query.isLoading ? <div role="status" className="space-y-3">{[1, 2].map(index => <div key={index} className="h-32 animate-pulse rounded-2xl bg-muted/70"/>)}</div>
      : query.isError ? <div role="alert" className="rounded-xl border border-destructive/20 bg-destructive/5 p-5"><p className="text-sm font-medium">Could not load sent notifications.</p><p className="mt-1 text-xs text-muted-foreground">Check that the latest Backend version is deployed.</p><Button size="sm" variant="outline" className="mt-3" onClick={() => void query.refetch()}>Try again</Button></div>
      : !items.length ? <div className="rounded-2xl border border-dashed border-border px-5 py-12 text-center"><Bell className="mx-auto mb-3 h-7 w-7 text-muted-foreground"/><h3 className="font-semibold">No sent announcements yet</h3><p className="mt-1 text-sm text-muted-foreground">Notifications you send to students will appear here.</p></div>
      : <ul className="space-y-3">{items.map(item => <SentItem key={item.id} item={item}/>)}</ul>}
    {query.hasNextPage && <Button className="w-full" variant="outline" disabled={query.isFetchingNextPage} onClick={() => void query.fetchNextPage()}><Send className="mr-2 h-4 w-4"/>{query.isFetchingNextPage ? 'Loading…' : 'Load older announcements'}</Button>}
  </section>;
}
