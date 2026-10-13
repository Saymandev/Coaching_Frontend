'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Bell } from 'lucide-react';
import { useNotifications } from '@/hooks/api/use-notifications';
import { useSession } from '@/hooks/api/use-session';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { NotificationInbox } from './notification-inbox';

export function NotificationPanel() {
  const [open, setOpen] = useState(false);
  const { user } = useSession();
  const { unreadCount, enableBrowserAlerts, isEnablingPush } = useNotifications();
  const inbox = user?.role && ['admin', 'teacher', 'guardian', 'accountant'].includes(user.role) ? '/' + user.role + '/notifications' : '/notifications';
  return <Popover open={open} onOpenChange={setOpen}>
    <PopoverTrigger asChild><Button type="button" variant="ghost" size="icon" aria-label={'Notifications' + (unreadCount ? ', ' + unreadCount + ' unread' : '')} className="relative h-11 w-11 shrink-0 rounded-xl border border-border/50 text-foreground hover:bg-muted">
      <Bell className="h-4 w-4" />{unreadCount > 0 && <span aria-hidden="true" className="absolute right-1 top-1 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-background bg-primary px-1 text-[10px] font-semibold text-primary-foreground">{unreadCount > 99 ? '99+' : unreadCount}</span>}
    </Button></PopoverTrigger>
    <PopoverContent align="end" collisionPadding={8} className="w-[min(24rem,calc(100vw-1rem))] rounded-2xl border-border bg-popover p-0 text-popover-foreground shadow-xl">
      <h2 className="border-b border-border px-4 py-3 text-base font-semibold">Notifications</h2>
      <div className="max-h-[min(60dvh,28rem)] overflow-y-auto p-3"><NotificationInbox compact onOpen={() => setOpen(false)} /></div>
      <div className="space-y-2 border-t border-border p-3">
        <Button variant="outline" className="w-full" disabled={isEnablingPush} onClick={enableBrowserAlerts}>{isEnablingPush ? 'Enabling alerts…' : 'Enable browser alerts'}</Button>
        <Button asChild variant="ghost" className="w-full"><Link href={inbox} onClick={() => setOpen(false)}>View all notifications</Link></Button>
      </div>
    </PopoverContent>
  </Popover>;
}
