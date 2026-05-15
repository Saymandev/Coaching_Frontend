'use client';

import { 
  Bell, 
  Search, 
  ShieldAlert, 
  Zap,
  LayoutGrid,
  Settings,
  ChevronDown,
  User,
  ShieldCheck,
  Menu
} from 'lucide-react';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useSession } from '@/hooks/api/use-session';
import { useAuthStore } from '@/store/use-auth-store';
import { useUIStore } from '@/store/use-ui-store';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { NotificationPanel } from '@/modules/notification/components/notification-panel';
import { Button } from '@/components/ui/button';

export function TeacherNavbar() {
  const { user } = useSession();
  const { logout } = useAuthStore();
  const { toggleSidebar } = useUIStore();

  return (
    <nav className="h-20 border-b border-white/5 bg-black/40 backdrop-blur-3xl sticky top-0 z-40 px-4 md:px-8 flex items-center justify-between">
      {/* Context Branding */}
      <div className="flex items-center gap-4 md:gap-6">
         {/* Mobile Trigger */}
         <Button 
           variant="ghost" 
           size="icon" 
           onClick={toggleSidebar}
           className="h-10 w-10 rounded-xl hover:bg-white/5 lg:hidden shrink-0"
         >
            <Menu className="h-5 w-5" />
         </Button>

         <div className="flex flex-col">
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-500 mb-0.5">Tactical Command</span>
            <h2 className="text-sm font-black uppercase italic tracking-tighter">Mentor <span className="text-muted-foreground opacity-50">Dashboard</span></h2>
         </div>
         
         <div className="h-8 w-px bg-white/5 mx-2 hidden md:block" />
         
         {/* Internal Search Hub */}
         <div className="relative group hidden lg:block">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground group-focus-within:text-emerald-500 transition-colors" />
            <input 
              placeholder="SEARCH ACADEMY NODES..."
              className="bg-white/5 border border-white/10 rounded-xl h-10 pl-12 pr-6 w-[300px] text-[9px] font-black tracking-widest placeholder:text-muted-foreground/30 focus:border-emerald-500/40 outline-none transition-all"
            />
         </div>
      </div>

      {/* Action Suite */}
      <div className="flex items-center gap-4">
        {/* Intelligence XP Badge */}
        <div className="hidden sm:flex items-center gap-3 bg-emerald-500/5 border border-emerald-500/10 px-4 py-2 rounded-xl">
           <Zap className="h-3.5 w-3.5 text-emerald-500 fill-emerald-500" />
           <div className="flex flex-col">
              <span className="text-[8px] font-black text-muted-foreground uppercase tracking-widest leading-none mb-1">Mentor Level</span>
              <span className="text-[10px] font-black uppercase tracking-tight">Expert Tier</span>
           </div>
        </div>

        <NotificationPanel />

        {/* Identity Terminal */}
        <DropdownMenu>
          <DropdownMenuTrigger className="flex items-center gap-3 p-1.5 pr-3 rounded-2xl hover:bg-white/5 border border-transparent hover:border-white/5 transition-all outline-none group">
            <Avatar className="h-9 w-9 border border-white/10 ring-2 ring-emerald-500/20 group-hover:ring-emerald-500/40 transition-all">
              <AvatarImage src={user?.avatarUrl} />
              <AvatarFallback className="bg-emerald-500/10 text-emerald-500 font-black uppercase text-xs">
                {user?.fullName?.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <div className="hidden md:flex flex-col items-start">
              <span className="text-[10px] font-black uppercase tracking-tight leading-none mb-1">{user?.fullName}</span>
              <Badge className="bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/10 border-none text-[7px] font-black px-1 py-0 h-3.5 tracking-tighter uppercase italic">Faculty</Badge>
            </div>
            <ChevronDown className="h-3 w-3 text-muted-foreground" />
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56 bg-[#0a0a0a] border-white/10 rounded-2xl p-2" align="end">
            <Link href="/teacher/profile">
              <DropdownMenuItem className="p-3 rounded-xl focus:bg-white/5 cursor-pointer">
                 <User className="mr-3 h-4 w-4" />
                 <span className="text-[10px] font-black uppercase tracking-widest">My Profile</span>
              </DropdownMenuItem>
            </Link>
            <DropdownMenuItem className="p-3 rounded-xl focus:bg-white/5 cursor-pointer">
               <Settings className="mr-3 h-4 w-4" />
               <span className="text-[10px] font-black uppercase tracking-widest">Settings</span>
            </DropdownMenuItem>
            
            {user?.role === 'admin' && (
              <>
                <DropdownMenuSeparator className="bg-white/5" />
                <Link href="/admin">
                  <DropdownMenuItem className="p-3 rounded-xl focus:bg-emerald-500/10 text-emerald-500 cursor-pointer">
                     <ShieldCheck className="mr-3 h-4 w-4" />
                     <span className="text-[10px] font-black uppercase tracking-widest">Admin Nexus</span>
                  </DropdownMenuItem>
                </Link>
              </>
            )}
            
            <DropdownMenuSeparator className="bg-white/5" />
            <DropdownMenuItem 
              onClick={logout}
              className="p-3 rounded-xl focus:bg-red-500/10 text-red-500 cursor-pointer"
            >
               <ShieldAlert className="mr-3 h-4 w-4" />
               <span className="text-[10px] font-black uppercase tracking-widest">Log Out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </nav>
  );
}
