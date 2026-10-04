'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

import { Sidebar } from '@/components/admin/sidebar';
import { Navbar } from '@/components/admin/navbar';
import { useUIStore } from '@/store/use-ui-store';
import { cn } from '@/lib/utils';
import QueryProvider from '@/components/providers/query-provider';
import { Toaster } from "@/components/ui/toaster";
import { useSession } from '@/hooks/api/use-session';
import { SocketProvider } from '@/providers/socket-provider';
import { CommandMenu } from '@/modules/search/components/command-menu';
import { NotificationHandler } from '@/components/providers/notification-handler';
import { ShieldCheck } from 'lucide-react';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [mounted, setMounted] = useState(false);
  const { isSidebarOpen, toggleSidebar } = useUIStore();
  const router = useRouter();
  
  // Enforce session security
  // Middleware checks for a session cookie; this client check verifies the
  // actual role after the fresh identity request completes.
  const { token, user, isHydrated } = useSession('admin');
  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && isHydrated && !token) {
      router.replace('/login?error=signed_out');
    }
  }, [mounted, isHydrated, token, router]);

  // Wait for persisted session restore. Treating a missing token as logged-out
  // before hydration sends /login, and middleware then bounces admins to /admin.
  if (!mounted || !isHydrated) {
    return null;
  }

  useEffect(() => {
    if (mounted && isHydrated && !token) {
      router.replace('/login?error=signed_out');
    }
  }, [mounted, isHydrated, token, router]);

  if (!token) {
    return null;
  }

  // If we have a token but user data hasn't loaded yet, show a clean loader
  // We check 'mounted' to ensure we don't show this during a hydration shift
  if (token && !user && mounted) {
    return (
      <div className="h-screen w-screen bg-background flex flex-col items-center justify-center gap-6">
        <div className="relative">
          <div className="h-20 w-20 rounded-full border-2 border-brand-500/20 border-t-brand-500 animate-spin" />
          <ShieldCheck className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-8 w-8 text-brand-500" />
        </div>
        <div className="text-center space-y-2">
           <h2 className="text-sm font-black uppercase tracking-[0.3em] text-brand-500">Loading</h2>
           <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/40">Please wait...</p>
        </div>
      </div>
    );
  }

  if (!isAdmin && mounted) {
    return null; // Should be handled by useSession redirect, but safe guard
  }

  return (
    <QueryProvider>
      <SocketProvider>
        <NotificationHandler />
        <div className="admin-shell dashboard-shell min-h-screen bg-background text-foreground selection:bg-brand-500/30">
          <Sidebar />
          
          {/* Mobile Overlay for Sidebar */}
          {isSidebarOpen && (
            <div 
              onClick={toggleSidebar}
              className="fixed inset-0 bg-background/60 backdrop-blur-sm z-40 lg:hidden animate-in fade-in duration-300" 
            />
          )}

          <main 
            className={cn(
              "transition-all duration-300 ease-in-out min-h-screen",
              isSidebarOpen ? "lg:pl-[280px]" : "lg:pl-[80px]",
              "pl-0"
            )}
          >
            <Navbar />
            
            <div className="w-full min-w-0 p-3 sm:p-4 md:p-8 max-w-[1600px] mx-auto">
              {children}
            </div>
          </main>
          
          <Toaster />
          <CommandMenu />
        </div>
      </SocketProvider>
    </QueryProvider>
  );
}
