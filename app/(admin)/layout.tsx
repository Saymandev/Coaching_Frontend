'use client';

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

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isSidebarOpen, toggleSidebar } = useUIStore();
  
  // Enforce session security
  const { token, user } = useSession();
  const isAdmin = user?.role === 'admin';

  if (!token || !isAdmin) {
    return null; // Prevent flicker or unauthorized access
  }

  return (
    <QueryProvider>
      <SocketProvider>
        <NotificationHandler />
        <div className="min-h-screen bg-black text-white selection:bg-emerald-500/30">
          <Sidebar />
          
          {/* Mobile Overlay for Sidebar */}
          {isSidebarOpen && (
            <div 
              onClick={toggleSidebar}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden animate-in fade-in duration-300" 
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
            
            <div className="p-4 md:p-8 max-w-[1600px] mx-auto">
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
