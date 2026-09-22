'use client';

import { useUIStore } from '@/store/use-ui-store';
import { cn } from '@/lib/utils';
import QueryProvider from '@/components/providers/query-provider';
import { Toaster } from "@/components/ui/toaster";
import { useSession } from '@/hooks/api/use-session';
import { SocketProvider } from '@/providers/socket-provider';
import { GuardianSidebar } from '@/modules/guardian/components/guardian-sidebar';
import { NotificationHandler } from '@/components/providers/notification-handler';
import { NotificationPanel } from '@/modules/notification/components/notification-panel';
import { Menu, ChevronDown, User, LogOut, Key } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/theme-toggle';
import { useAuthStore } from '@/store/use-auth-store';
import Link from 'next/link';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function GuardianLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isSidebarOpen, toggleSidebar } = useUIStore();
  const { logout } = useAuthStore();
  
  // Enforce session security (Guardian or Admin)
  const { token, user } = useSession();

  if (!token) return null; // Prevent flicker during redirect
  if (user && user.role !== 'guardian' && user.role !== 'admin') {
     return null; // Security Interception
  }

  return (
    <QueryProvider>
      <SocketProvider>
        <NotificationHandler />
        <div className="min-h-screen bg-background text-foreground selection:bg-amber-500/30 font-sans">
          <GuardianSidebar />
          
          {/* Mobile Overlay for Sidebar */}
          {isSidebarOpen && (
            <div 
              onClick={toggleSidebar}
              className="fixed inset-0 bg-background/60 backdrop-blur-sm z-40 lg:hidden animate-in fade-in duration-300" 
            />
          )}

          {/* Main Guardian Terminal */}
          <main 
            className={cn(
              "transition-all duration-500 ease-in-out min-h-screen",
              isSidebarOpen ? "lg:pl-[280px]" : "lg:pl-[80px]",
              "pl-0"
            )}
          >
            {/* Header placeholder - can add a specific GuardianNavbar later */}
            <div className="h-20 border-b border-border/50 bg-background/50 backdrop-blur-xl flex items-center px-4 md:px-8 justify-between sticky top-0 z-40 gap-4">
               <div className="flex items-center gap-4">
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    onClick={toggleSidebar}
                    className="h-10 w-10 rounded-xl hover:bg-muted/50 lg:hidden shrink-0"
                  >
                     <Menu className="h-5 w-5" />
                  </Button>
                  {/* Title removed per user request */}
               </div>
               
               <div className="flex items-center gap-4">
                  <ThemeToggle />
                  <NotificationPanel />
                  <div className="h-8 w-[1px] bg-muted mx-2 hidden sm:block" />
                  
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="h-10 border border-border/50 bg-muted/50 hover:bg-muted/50 rounded-xl px-3 gap-3">
                        <div className="w-6 h-6 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center overflow-hidden">
                          <User className="h-3 w-3 text-amber-500" />
                        </div>
                        <div className="flex flex-col items-start px-1 hidden sm:flex">
                          <span className="text-[10px] font-black uppercase tracking-widest truncate max-w-[100px]">{user?.fullName || 'Guardian'}</span>
                        </div>
                        <ChevronDown className="h-3 w-3 text-muted-foreground" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56 bg-background border-border rounded-xl">
                      <DropdownMenuLabel className="text-[10px] uppercase font-black text-muted-foreground p-3 tracking-widest">Account Details</DropdownMenuLabel>
                      <DropdownMenuSeparator className="bg-muted/50" />
                      
                      <DropdownMenuItem asChild className="p-0 border-none">
                        <Link href="/profile" className="flex items-center gap-3 p-3 text-xs font-bold focus:bg-muted/50 cursor-pointer w-full">
                          <Key className="h-4 w-4 text-amber-500" /> Change Password
                        </Link>
                      </DropdownMenuItem>
                      
                      <DropdownMenuSeparator className="bg-muted/50" />
                      
                      <DropdownMenuItem onClick={logout} className="p-3 gap-3 text-xs font-bold text-red-500 focus:bg-red-500/10 cursor-pointer">
                        <LogOut className="h-4 w-4" /> Logout
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
               </div>
            </div>
            
            <div className="p-4 lg:p-8 max-w-[1700px] mx-auto">
              {children}
            </div>
          </main>
          
          <Toaster />
        </div>
      </SocketProvider>
    </QueryProvider>
  );
}
