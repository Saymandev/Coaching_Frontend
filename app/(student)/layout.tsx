'use client';

import { useUIStore } from '@/store/use-ui-store';
import { cn } from '@/lib/utils';
import QueryProvider from '@/components/providers/query-provider';
import { Toaster } from "@/components/ui/toaster";
import { useSession } from '@/hooks/api/use-session';
import { SocketProvider } from '@/providers/socket-provider';
import { StudentSidebar } from '@/modules/student/components/student-sidebar';
import { StudentNavbar } from '@/modules/student/components/student-navbar';
import { StudentBottomNav } from '@/modules/student/components/student-bottom-nav';
import { usePathname } from 'next/navigation';
import { NotificationHandler } from '@/components/providers/notification-handler';

export default function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isSidebarOpen, toggleSidebar, forceHideSidebar } = useUIStore();
  const pathname = usePathname();
  
  // Immersive Matrix: Detect routes that require zero navigational noise (Watching videos or Taking Exams)
  const isImmersive = pathname.includes('/courses/watch/') || 
                      (pathname.includes('/courses/exams/') && !pathname.includes('/routine')) || 
                      forceHideSidebar;
  
  // Enforce session security
  const { token } = useSession();

  if (!token) return null; // Prevent flicker during redirect

  return (
    <QueryProvider>
      <SocketProvider>
        <NotificationHandler />
        <div className="dashboard-shell min-h-screen bg-background text-foreground selection:bg-brand-500/30 font-sans">
          {!isImmersive && <StudentSidebar />}
          
          {/* Mobile Overlay for Sidebar */}
          {!isImmersive && isSidebarOpen && (
            <div 
              onClick={toggleSidebar}
              className="fixed inset-0 bg-background/60 backdrop-blur-sm z-40 lg:hidden animate-in fade-in duration-300" 
            />
          )}

          {/* Main Learner Terminal */}
          <main 
            className={cn(
              "transition-all duration-500 ease-in-out min-h-screen",
              isImmersive ? "pl-0" : (isSidebarOpen ? "lg:pl-[280px]" : "lg:pl-[80px]"),
              !isImmersive && "pl-0"
            )}
          >
            {!isImmersive && <StudentNavbar />}
            
            <div className={cn(
              "mx-auto",
              isImmersive ? "max-w-none p-0" : "w-full min-w-0 p-3 pb-[calc(7rem+env(safe-area-inset-bottom))] sm:p-4 sm:pb-[calc(7rem+env(safe-area-inset-bottom))] lg:p-8 lg:pb-8 max-w-[1700px]"
            )}>
              {children}
            </div>
          </main>
          
          {!isImmersive && <StudentBottomNav />}
          
          <Toaster />
        </div>
      </SocketProvider>
    </QueryProvider>
  );
}
