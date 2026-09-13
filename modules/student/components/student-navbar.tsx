'use client';

import Link from 'next/link';

import { useStudents } from '@/hooks/api/use-students';
import { useNotifications } from '@/hooks/api/use-notifications';
import { useUIStore } from '@/store/use-ui-store';
import { useAuthStore } from '@/store/use-auth-store';
import { useGamification } from '@/hooks/api/use-gamification';
import { 
  Bell, 
  Search, 
  Menu, 
  User, 
  Settings, 
  LogOut,
  Zap,
  Cpu
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { ThemeToggle } from '@/components/theme-toggle';

export const StudentNavbar = () => {
  const { studentMe, isMeLoading } = useStudents();
  const { syndicate, isLoading: isGamificationLoading } = useGamification();
  const { notifications, unreadCount, markAllRead } = useNotifications();
  const { isSidebarOpen, toggleSidebar } = useUIStore();

  return (
    <header className={cn(
      "sticky top-0 z-40 w-full h-20 bg-background/50 backdrop-blur-xl border-b border-border/50 px-4 md:px-8 transition-opacity duration-300",
      isSidebarOpen && "opacity-0 pointer-events-none lg:opacity-100 lg:pointer-events-auto"
    )}>
      <div className="flex h-full items-center justify-between gap-4 md:gap-8">
        
        {/* Left: Mobile Toggle & Search */}
        <div className="flex items-center gap-4 md:gap-6 flex-1 max-w-xl">
          <Button variant="ghost" size="icon" onClick={toggleSidebar} className="lg:hidden">
            <Menu className="h-5 w-5" />
          </Button>
          
          <div className="relative w-full max-w-md hidden sm:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search curriculum, lessons, or intelligence..." 
              className="pl-10 h-11 bg-muted/30 border-border/50 rounded-xl text-xs focus:bg-muted transition-all"
            />
          </div>
        </div>

        {/* Right: Intel Stats & Profile */}
        <div className="flex items-center gap-4">
          
          {/* Intelligence Badge */}
          {!isMeLoading && studentMe && (
            <div className="hidden lg:flex items-center gap-3 px-4 py-2 rounded-xl bg-brand-500/5 border border-brand-500/10 hover:bg-brand-500/10 transition-all cursor-default">
               <div className="flex flex-col items-end">
                  <span className="text-[8px] font-black uppercase tracking-widest text-brand-500/50">Cognitive Level</span>
                  <span className="text-xs font-black tracking-tighter text-brand-400">Lv. {syndicate?.level || 1}</span>
               </div>
               <div className="w-8 h-8 rounded-lg bg-brand-500/20 flex items-center justify-center">
                  <Cpu className="h-4 w-4 text-brand-400" />
               </div>
            </div>
          )}

          {/* Theme Toggle */}
          <ThemeToggle />

          {/* Notifications Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-11 w-11 rounded-xl bg-muted/30 border border-border/50 hover:border-border relative group">
                 <Bell className={cn("h-5 w-5 text-muted-foreground/70 group-hover:text-brand-400 transition-colors", unreadCount > 0 && "animate-pulse")} />
                 {unreadCount > 0 && (
                   <span className="absolute top-2.5 right-2.5 h-2 w-2 rounded-full bg-brand-500 shadow-[0_0_10px_rgba(16,185,129,0.5)] border border-black" />
                 )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80 bg-card/90 backdrop-blur-2xl border-border rounded-[2rem] p-2 mt-2 shadow-2xl overflow-hidden">
               <div className="px-4 py-4 border-b border-border/50 flex items-center justify-between">
                  <div className="flex flex-col">
                     <span className="text-[10px] font-black uppercase tracking-[0.2em] text-brand-500">Transmission Center</span>
                     <span className="text-[9px] font-bold text-muted-foreground uppercase opacity-40">Intelligence Feeds</span>
                  </div>
                  {unreadCount > 0 && (
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => markAllRead.mutate()}
                      className="h-7 px-3 text-[8px] font-black uppercase tracking-widest hover:bg-brand-500/10 hover:text-brand-500 rounded-lg"
                    >
                      Sync All
                    </Button>
                  )}
               </div>

               <div className="max-h-[350px] overflow-y-auto py-2 custom-scrollbar-emerald">
                  {notifications.length === 0 ? (
                    <div className="py-12 px-8 text-center">
                       <Zap className="h-8 w-8 text-muted-foreground/10 mx-auto mb-4" />
                       <p className="text-[10px] font-bold text-muted-foreground/40 uppercase tracking-widest leading-relaxed">
                         The intelligence grid is quiet. No incoming transmissions detected.
                       </p>
                    </div>
                  ) : (
                    notifications.slice(0, 5).map((notif: any) => (
                      <DropdownMenuItem key={notif._id} className="flex flex-col items-start gap-1 p-4 rounded-2xl focus:bg-muted/50 cursor-pointer mb-1 border border-transparent focus:border-border/50 transition-all">
                         <div className="flex items-center gap-2 w-full">
                            <div className={cn(
                              "h-1.5 w-1.5 rounded-full",
                              notif.isRead ? "bg-muted" : "bg-brand-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.4)]"
                            )} />
                            <span className="text-[10px] font-black uppercase tracking-widest leading-none flex-1 truncate">{notif.title}</span>
                            <span className="text-[8px] font-bold text-muted-foreground/30 uppercase italic">
                               {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                         </div>
                         <p className="text-[10px] font-bold text-muted-foreground/60 leading-relaxed mt-1 line-clamp-2 italic">
                           {notif.message}
                         </p>
                      </DropdownMenuItem>
                    ))
                  )}
               </div>

               <DropdownMenuSeparator className="bg-muted/50" />
               <DropdownMenuItem className="p-0">
                  <Button variant="ghost" className="w-full h-12 text-[9px] font-black uppercase tracking-widest hover:bg-muted/50 rounded-none border-t border-border/50">
                     Access Archives Matrix
                  </Button>
               </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="p-1 h-auto rounded-xl hover:bg-muted/50 transition-all">
                <div className="flex items-center gap-3 pr-2">
                   <Avatar className="h-9 w-9 rounded-lg border border-border">
                      <AvatarImage src={(studentMe?.user as any)?.avatarUrl} />
                      <AvatarFallback className="bg-brand-500/10 text-brand-500 font-bold uppercase text-xs rounded-lg">
                         {(studentMe?.user as any)?.fullName?.charAt(0) || 'S'}
                      </AvatarFallback>
                   </Avatar>
                   <div className="hidden md:flex flex-col items-start text-left">
                      <span className="text-[11px] font-black uppercase tracking-widest leading-none">
                         {(studentMe?.user as any)?.fullName?.split(' ')[0] || 'Learner'}
                      </span>
                      <span className="text-[9px] font-bold text-muted-foreground/40 uppercase tracking-widest mt-1">
                         Academic Nexus
                      </span>
                   </div>
                </div>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 bg-card border-border rounded-2xl overflow-hidden p-2">
              <DropdownMenuLabel className="px-4 py-3">
                 <div className="flex flex-col">
                    <span className="text-xs font-black uppercase tracking-widest">Digital Identity</span>
                    <span className="text-[10px] text-muted-foreground truncate">{(studentMe?.user as any)?.email}</span>
                 </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-muted/50" />
              
              <Link href="/profile">
                <DropdownMenuItem className="flex items-center gap-3 px-4 py-3 rounded-xl focus:bg-muted/50 cursor-pointer">
                  <User className="h-4 w-4 text-brand-500" />
                  <span className="text-[10px] font-black uppercase tracking-widest">Profile Matrix</span>
                </DropdownMenuItem>
              </Link>
              
              <DropdownMenuItem className="flex items-center gap-3 px-4 py-3 rounded-xl focus:bg-muted/50 cursor-pointer">
                <Settings className="h-4 w-4 text-blue-500" />
                <span className="text-[10px] font-black uppercase tracking-widest">Preferences</span>
              </DropdownMenuItem>

              <DropdownMenuSeparator className="bg-muted/50" />
              
              <DropdownMenuItem 
                className="flex items-center gap-3 px-4 py-3 rounded-xl focus:bg-red-500/10 text-red-500/80 cursor-pointer"
                onClick={() => {
                  useAuthStore.getState().logout();
                  window.location.href = '/login';
                }}
              >
                <LogOut className="h-4 w-4" />
                <span className="text-[10px] font-black uppercase tracking-widest">Logout System</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
};
