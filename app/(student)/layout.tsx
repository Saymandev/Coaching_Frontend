'use client';

import { useEffect, useRef, useState } from 'react';
import { useUIStore } from '@/store/use-ui-store';
import { cn } from '@/lib/utils';
import QueryProvider from '@/components/providers/query-provider';
import { useSession } from '@/hooks/api/use-session';
import { SocketProvider } from '@/providers/socket-provider';
import { StudentSidebar } from '@/modules/student/components/student-sidebar';
import { StudentNavbar } from '@/modules/student/components/student-navbar';
import { StudentBottomNav } from '@/modules/student/components/student-bottom-nav';
import { usePathname } from 'next/navigation';
import { NotificationHandler } from '@/components/providers/notification-handler';
import { NotificationPopups } from '@/modules/notification/components/notification-popups';
import { useAuthStore } from '@/store/use-auth-store';
import api from '@/lib/api-client';
import { PaymentAccessGate } from '@/modules/student/components/payment-access-gate';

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
  const { token, user } = useSession();
  const refreshUser = useAuthStore((state) => state.refreshUser);
  const [checkingAccount, setCheckingAccount] = useState(false);
  const checkingRef = useRef(false);
  useEffect(() => {
    if (!token || !user?.isAccountRestricted) return;
    let disposed = false;
    const check = async () => {
      if (document.visibilityState !== 'visible' || checkingRef.current) return;
      checkingRef.current = true;
      setCheckingAccount(true);
      try { await refreshUser(); }
      finally {
        checkingRef.current = false;
        if (!disposed) setCheckingAccount(false);
      }
    };
    void check();
    const interval = window.setInterval(() => void check(), 15000);
    window.addEventListener('focus', check);
    document.addEventListener('visibilitychange', check);
    return () => {
      disposed = true;
      setCheckingAccount(false);
      window.clearInterval(interval);
      window.removeEventListener('focus', check);
      document.removeEventListener('visibilitychange', check);
    };
  }, [token, user?.id, user?.isAccountRestricted, refreshUser]);
  const signOutRestrictedStudent = async () => {
    try { await api.post('/auth/logout'); } catch { /* Local sign-out must still work if the network is unavailable. */ }
    useAuthStore.getState().logout();
  };

  if (!token || !user?.id) return null; // Prevent flicker during redirect

  if (user?.isAccountRestricted) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-background p-5 text-foreground">
        <section role="alert" className="w-full max-w-md rounded-2xl border border-border bg-card p-6 text-center shadow-lg">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-destructive/10 text-destructive text-2xl" aria-hidden="true">!</div>
          <h1 className="text-xl font-bold">Account restricted</h1>
          <p className="mt-2 text-muted-foreground">Your account is restricted. Contact our office.</p>
          <button className="mt-6 min-h-11 w-full rounded-xl border border-border px-4 font-semibold" disabled={checkingAccount} onClick={() => { void refreshUser(); }}>
            {checkingAccount ? 'Checking account status…' : 'Check account status'}
          </button>
          <button className="mt-6 min-h-11 w-full rounded-xl bg-brand-600 px-4 font-semibold text-white" onClick={() => { void signOutRestrictedStudent(); }}>
            Sign out
          </button>
        </section>
      </main>
    );
  }

  return (
    <QueryProvider>
      <PaymentAccessGate key={user.id} userId={user.id} signOut={signOutRestrictedStudent} paymentHistory={children}>
      <SocketProvider>
        <NotificationHandler />
        <NotificationPopups />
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
              "min-w-0 transition-all duration-500 ease-in-out min-h-screen",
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
          
        </div>
      </SocketProvider>
      </PaymentAccessGate>
    </QueryProvider>
  );
}
