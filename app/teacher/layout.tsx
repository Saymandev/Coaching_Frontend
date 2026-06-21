'use client';

import { useUIStore } from '@/store/use-ui-store';
import { cn } from '@/lib/utils';
import QueryProvider from '@/components/providers/query-provider';
import { Toaster } from "@/components/ui/toaster";
import { useSession } from '@/hooks/api/use-session';
import { SocketProvider } from '@/providers/socket-provider';
import { TeacherSidebar } from '@/modules/teacher/components/teacher-sidebar';
import { TeacherNavbar } from '@/modules/teacher/components/teacher-navbar';
import { NotificationHandler } from '@/components/providers/notification-handler';

export default function TeacherLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isSidebarOpen, toggleSidebar } = useUIStore();
  
  // Enforce session security (Teacher or Admin)
  const { token, user } = useSession();

  if (!token) return null; // Prevent flicker during redirect
  if (user && user.role !== 'teacher' && user.role !== 'admin') {
     return null; // Security Interception
  }

  return (
    <QueryProvider>
      <SocketProvider>
        <NotificationHandler />
        <div className="min-h-screen bg-background text-foreground selection:bg-brand-500/30 font-sans">
          <TeacherSidebar />
          
          {/* Mobile Overlay for Sidebar */}
          {isSidebarOpen && (
            <div 
              onClick={toggleSidebar}
              className="fixed inset-0 bg-background/60 backdrop-blur-sm z-40 lg:hidden animate-in fade-in duration-300" 
            />
          )}

          {/* Main Mentor Terminal */}
          <main 
            className={cn(
              "transition-all duration-500 ease-in-out min-h-screen",
              isSidebarOpen ? "lg:pl-[280px]" : "lg:pl-[80px]",
              "pl-0"
            )}
          >
            <TeacherNavbar />
            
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
