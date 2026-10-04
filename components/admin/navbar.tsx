'use client';

import { useAuthStore } from '@/store/use-auth-store';
import { useAuth } from '@/hooks/api/use-auth';
import { useUIStore } from '@/store/use-ui-store';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { 
  Bell, 
  Search, 
  Menu,
  ChevronDown,
  User,
  Settings,
  ShieldAlert
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { NotificationPanel } from '@/modules/notification/components/notification-panel';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ThemeToggle } from '@/components/theme-toggle';

export const Navbar = () => {
  const { user } = useAuthStore();
  const { logout, isLoggingOut } = useAuth();
  const { setSearchOpen, toggleSidebar } = useUIStore();

  return (
    <header className="h-16 sm:h-20 border-b border-border/50 bg-background/50 backdrop-blur-xl sticky top-0 z-40 px-3 sm:px-4 md:px-8 flex items-center justify-between gap-2">
      <div className="flex min-w-0 items-center gap-2 sm:gap-4 md:gap-6">
         {/* Mobile Trigger */}
         <Button 
           variant="ghost" 
           size="icon" 
           onClick={toggleSidebar}
           className="h-10 w-10 rounded-xl hover:bg-muted/50 lg:hidden"
         >
           <Menu className="h-5 w-5" />
         </Button>

         <Button
           variant="ghost"
           size="icon"
           onClick={() => setSearchOpen(true)}
           aria-label="Open global search"
           className="h-10 w-10 rounded-xl hover:bg-muted/50 md:hidden"
         >
           <Search className="h-4 w-4" />
         </Button>

         {/* Identification Pulse */}
         <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-brand-500 animate-pulse" />
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground hidden xs:block">Admin Network Active</span>
         </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2 md:gap-4">
        {/* Global Intelligence Search Trigger */}
        <div 
          onClick={() => setSearchOpen(true)}
          className="relative group hidden md:block cursor-pointer"
        >
           <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-hover:text-brand-500 transition-colors" />
           <div className="bg-muted/50 border border-border rounded-xl h-10 pl-10 pr-4 text-[10px] font-bold uppercase tracking-wider w-64 hover:w-80 group-hover:border-brand-500/50 transition-all flex items-center text-muted-foreground/60">
             SEARCH (CMD+K)
           </div>
        </div>

        <ThemeToggle />
        <NotificationPanel />

        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" aria-label="Open account menu" className="h-10 sm:h-12 border border-border/50 bg-muted/50 hover:bg-muted/50 rounded-xl px-2 sm:px-3 gap-2 sm:gap-3">
              <div className="w-8 h-8 rounded-lg bg-brand-500/10 border border-brand-500/20 flex items-center justify-center overflow-hidden">
                {user?.avatarUrl ? (
                  <img src={user.avatarUrl} alt="" className="w-full h-full object-cover" />
                ) : (
                  <User className="h-4 w-4 text-brand-500" />
                )}
              </div>
              <div className="flex flex-col items-start px-1 hidden sm:flex">
                <span className="text-[10px] font-black uppercase tracking-widest">{user?.fullName || 'Institutional Admin'}</span>
                <span className="text-[8px] font-bold text-muted-foreground uppercase">{user?.role || 'Overseer'}</span>
              </div>
              <ChevronDown className="hidden sm:block h-3 w-3 text-muted-foreground" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            side="bottom"
            align="end"
            sideOffset={8}
            collisionPadding={12}
            className="w-[calc(100vw-1.5rem)] max-w-56 bg-background border-border rounded-xl"
          >
            <DropdownMenuLabel className="text-[10px] uppercase font-black text-muted-foreground p-3 tracking-widest">Account Matrix</DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-muted/50" />
            <DropdownMenuItem asChild className="p-0 border-none">
              <Link href="/admin/settings?tab=profile" className="flex items-center gap-3 p-3 text-xs font-bold focus:bg-muted/50 cursor-pointer w-full">
                <User className="h-4 w-4 text-brand-500" /> Identity Profile
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild className="p-0 border-none">
              <Link href="/admin/settings?tab=devices" className="flex items-center gap-3 p-3 text-xs font-bold focus:bg-muted/50 cursor-pointer w-full">
                <Settings className="h-4 w-4 text-brand-500" /> System Params
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild className="p-0 border-none">
              <Link href="/admin/settings?tab=security" className="flex items-center gap-3 p-3 text-xs font-bold focus:bg-muted/50 cursor-pointer w-full">
                <ShieldAlert className="h-4 w-4 text-brand-500" /> Security HUB
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator className="bg-muted/50" />
            <DropdownMenuItem
              onClick={() => logout()}
              disabled={isLoggingOut}
              className="p-3 gap-3 text-xs font-bold text-red-500 focus:bg-red-500/10 cursor-pointer"
            >
              {isLoggingOut ? 'Terminating...' : 'Decommission Identity'}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
};
