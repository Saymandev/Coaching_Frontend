'use client';

import { useNotifications } from '@/hooks/api/use-notifications';
import { 
  Bell, 
  CheckCheck, 
  Info, 
  AlertTriangle, 
  Zap, 
  Trash2,
  Clock
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';

function formatRelativeTime(date: Date) {
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  
  if (diffInSeconds < 60) return 'Just now';
  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) return `${diffInHours}h ago`;
  const diffInDays = Math.floor(diffInHours / 24);
  return `${diffInDays}d ago`;
}

export function NotificationPanel() {
  const { notifications, unreadCount, markAllRead, markRead, enableBrowserAlerts, isEnablingPush } = useNotifications();
  const router = useRouter();

  const openNotification = (notification: any) => {
    if (!notification.isRead) markRead.mutate(notification._id);
    // Notifications only navigate inside this portal; never trust an external URL.
    if (notification.actionUrl?.startsWith('/')) router.push(notification.actionUrl);
  };

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl hover:bg-muted/50 relative group">
          <Bell className={cn(
            "h-4 w-4 transition-transform group-hover:rotate-12",
            unreadCount > 0 && "text-brand-500"
          )} />
          {unreadCount > 0 && (
            <span className="absolute top-2 right-2 w-4 h-4 bg-brand-500 text-[8px] font-black text-black rounded-full flex items-center justify-center border-2 border-black animate-in zoom-in duration-300">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80 bg-background/95 border-border rounded-2xl backdrop-blur-xl p-0 overflow-hidden shadow-2xl">
        <div className="p-4 flex items-center justify-between bg-muted/50 border-b border-border/50">
          <div>
            <DropdownMenuLabel className="text-[10px] uppercase font-black tracking-[0.2em] p-0">Institutional Intelligence</DropdownMenuLabel>
            <p className="text-[8px] font-bold text-muted-foreground uppercase tracking-widest mt-1">Real-time Situational Awareness</p>
          </div>
          {unreadCount > 0 && (
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => markAllRead.mutate()}
              className="h-7 px-2 text-[8px] font-black uppercase tracking-widest text-brand-500 hover:text-brand-400 hover:bg-brand-500/10 gap-1.5"
            >
              <CheckCheck className="h-3 w-3" /> Mark All Read
            </Button>
          )}
        </div>

        <div className="max-h-[400px] overflow-y-auto custom-scrollbar">
          {notifications.length === 0 ? (
            <div className="p-12 flex flex-col items-center justify-center text-center space-y-4">
              <div className="h-12 w-12 rounded-2xl bg-muted/50 flex items-center justify-center">
                <Bell className="h-6 w-6 text-muted-foreground/40" />
              </div>
              <div>
                <span className="text-[10px] font-black uppercase tracking-widest opacity-40">Matrix Silent</span>
                <p className="text-[9px] font-bold text-muted-foreground uppercase leading-relaxed tracking-widest mt-1">No transmissions detected.</p>
              </div>
            </div>
          ) : (
            notifications.map((notif: any) => (
              <DropdownMenuItem 
                key={notif._id} 
                onSelect={(event) => {
                  event.preventDefault();
                  openNotification(notif);
                }}
                className={cn(
                  "p-4 flex flex-col items-start gap-2 border-b border-border/50 last:border-0 focus:bg-muted/50 cursor-pointer relative group",
                  !notif.isRead && "bg-brand-500/[0.02]"
                )}
              >
                {!notif.isRead && (
                  <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-brand-500" />
                )}
                
                <div className="flex items-center gap-2 w-full">
                  <div className={cn(
                    "h-6 w-6 rounded-lg flex items-center justify-center",
                    notif.type === 'ALARM' ? "bg-red-500/10" : "bg-brand-500/10"
                  )}>
                    {notif.type === 'ALARM' ? (
                      <AlertTriangle className="h-3.5 w-3.5 text-red-500" />
                    ) : (
                      <Info className="h-3.5 w-3.5 text-brand-500" />
                    )}
                  </div>
                  <span className={cn(
                    "text-[9px] font-black uppercase tracking-widest",
                    !notif.isRead ? "text-brand-500" : "text-muted-foreground"
                  )}>{notif.title}</span>
                  <span className="text-[8px] font-bold text-muted-foreground ml-auto flex items-center gap-1 opacity-40 group-hover:opacity-100 transition-opacity">
                    <Clock className="h-2.5 w-2.5" />
                    {formatRelativeTime(new Date(notif.createdAt))}
                  </span>
                </div>
                
                <p className={cn(
                  "text-[10px] font-bold leading-relaxed tracking-wide transition-colors",
                  !notif.isRead ? "text-foreground" : "text-muted-foreground/60"
                )}>
                  {notif.message}
                </p>
              </DropdownMenuItem>
            ))
          )}
        </div>

        <DropdownMenuSeparator className="bg-muted/50" />
        <Button
          variant="ghost"
          onClick={enableBrowserAlerts}
          disabled={isEnablingPush}
          className="w-full h-10 text-[9px] font-black uppercase tracking-widest text-blue-500 hover:text-blue-400 hover:bg-blue-500/5 rounded-none"
        >
          {isEnablingPush ? 'Enabling browser alerts...' : 'Enable browser call alerts'}
        </Button>
        <Button 
          variant="ghost" 
          className="w-full h-10 text-[9px] font-black uppercase tracking-widest text-muted-foreground hover:text-foreground hover:bg-muted/50 rounded-none"
        >
          View Full Archive
        </Button>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
