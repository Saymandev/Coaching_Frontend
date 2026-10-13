'use client';
import { NotificationInbox } from '@/modules/notification/components/notification-inbox';
export default function NotificationsPage() {
  return <section className="mx-auto w-full max-w-3xl space-y-6 py-4"><h1 className="text-2xl font-semibold text-foreground">Notifications</h1><NotificationInbox /></section>;
}
