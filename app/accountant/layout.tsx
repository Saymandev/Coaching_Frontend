'use client';

import { useUIStore } from '@/store/use-ui-store';
import { cn } from '@/lib/utils';
import QueryProvider from '@/components/providers/query-provider';
import { Toaster } from "@/components/ui/toaster";
import { useSession } from '@/hooks/api/use-session';
import { SocketProvider } from '@/providers/socket-provider';
import { AccountantSidebar } from '@/modules/accountant/components/accountant-sidebar';
import { NotificationHandler } from '@/components/providers/notification-handler';
import { Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AccountantLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isSidebarOpen, toggleSidebar } = useUIStore();
  
  // Enforce session security (Accountant or Admin)
  const { token, user } = useSession();

  if (!token) return null; // Prevent flicker during redirect
  if (user && user.role !== 'accountant' && user.role !== 'admin') {
     return null; // Security Interception
  }

  return (
    <QueryProvider>
      <SocketProvider>
        <NotificationHandler />
        <div className="dashboard-shell min-h-screen bg-background text-foreground selection:bg-blue-500/30 font-sans">
          <AccountantSidebar />
          
          {/* Mobile Overlay for Sidebar */}
          {isSidebarOpen && (
            <div 
              onClick={toggleSidebar}
              className="fixed inset-0 bg-background/60 backdrop-blur-sm z-40 lg:hidden animate-in fade-in duration-300" 
            />
          )}

          {/* Main Accountant Terminal */}
          <main 
            className={cn(
              "transition-all duration-500 ease-in-out min-h-screen",
              isSidebarOpen ? "lg:pl-[280px]" : "lg:pl-[80px]",
              "pl-0 print:pl-0"
            )}
          >
            {/* Header placeholder */}
            <div className="h-20 border-b border-border/50 bg-background/50 backdrop-blur-xl flex items-center px-4 md:px-8 justify-between sticky top-0 z-40 gap-4 print:hidden">
               <div className="flex items-center gap-4">
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    onClick={toggleSidebar}
                    className="h-10 w-10 rounded-xl hover:bg-muted/50 lg:hidden shrink-0"
                  >
                     <Menu className="h-5 w-5" />
                  </Button>
                  <div className="flex flex-col">
                     <span className="text-[10px] font-black uppercase tracking-widest text-blue-500/60 hidden xs:block">Fiscal Oversight</span>
                     <h2 className="text-xs md:text-sm font-black uppercase tracking-[0.2em] truncate">Financial Control Hub</h2>
                  </div>
               </div>
               
               <div className="flex items-center gap-4">
                  <div className="flex flex-col items-end">
                     <span className="text-[10px] font-black uppercase tracking-widest truncate max-w-[120px]">{user?.fullName}</span>
                     <span className="text-[8px] font-bold text-muted-foreground uppercase tracking-widest italic hidden xs:block">Institutional Accountant</span>
                  </div>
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
