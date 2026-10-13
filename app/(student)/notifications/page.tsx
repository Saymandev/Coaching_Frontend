'use client';
import { NotificationInbox } from '@/modules/notification/components/notification-inbox';
export default function StudentNotificationsPage() {
  return <main className="mx-auto w-full max-w-3xl space-y-6 px-2 py-4 sm:px-4 sm:py-6"><header><h1 className="text-2xl font-semibold text-foreground sm:text-3xl">Notifications</h1><p className="mt-2 text-sm text-muted-foreground">Your course updates, announcements and account alerts.</p></header><NotificationInbox /></main>;
}
