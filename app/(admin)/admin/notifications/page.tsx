
'use client';
import { useState } from 'react';
import { Megaphone } from 'lucide-react';
import { NotificationInbox } from '@/modules/notification/components/notification-inbox';
import { NotificationComposer } from '@/modules/notification/components/notification-composer';
import { SentNotifications } from '@/modules/notification/components/sent-notifications';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function NotificationsPage() {
  const [open, setOpen] = useState(false);
  return <main className="mx-auto w-full max-w-6xl space-y-6 px-2 py-4 sm:px-4 sm:py-6">
    <header className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-start sm:justify-between">
      <div><h1 className="text-2xl font-semibold text-foreground sm:text-3xl">Notifications</h1><p className="mt-2 max-w-xl text-sm text-muted-foreground">Send batch announcements, individual updates and secure documents from one place.</p></div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild><Button className="w-full shrink-0 sm:w-auto"><Megaphone className="mr-2 h-4 w-4"/>New announcement</Button></DialogTrigger>
        <DialogContent className="max-h-[94dvh] w-[calc(100vw-1rem)] max-w-5xl overflow-y-auto rounded-2xl border-border bg-background p-4 text-foreground sm:p-6">
          <DialogHeader><DialogTitle>Create notification</DialogTitle><DialogDescription>Choose recipients, attach files and preview before sending. All new notifications will appear in the student dashboard.</DialogDescription></DialogHeader>
          <NotificationComposer onSent={() => setOpen(false)}/>
        </DialogContent>
      </Dialog>
    </header>
    <Tabs defaultValue="sent" className="min-w-0 space-y-3">
      <TabsList className="h-auto w-full justify-start rounded-xl p-1 sm:w-auto">
        <TabsTrigger className="min-h-10 flex-1 sm:flex-none" value="sent">Sent announcements</TabsTrigger>
        <TabsTrigger className="min-h-10 flex-1 sm:flex-none" value="inbox">My inbox</TabsTrigger>
      </TabsList>
      <TabsContent value="sent" className="rounded-2xl border border-border bg-card/40 p-3 sm:p-5"><SentNotifications/></TabsContent>
      <TabsContent value="inbox" className="rounded-2xl border border-border bg-card p-4 text-card-foreground sm:p-6"><h2 className="mb-4 text-lg font-semibold">Your inbox</h2><NotificationInbox/></TabsContent>
    </Tabs>
    <p className="text-xs leading-relaxed text-muted-foreground">Sent announcements are saved for students individually. Dashboard popups and optional device alerts are separate from the sender's inbox.</p>
  </main>;
}
