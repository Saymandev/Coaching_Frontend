'use client';

import React from 'react';

import { useUIStore } from '@/store/use-ui-store';
import { cn } from '@/lib/utils';

import QueryProvider from '@/components/providers/query-provider';
import { Toaster } from '@/components/ui/toaster';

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
  const {
    isSidebarOpen,
    toggleSidebar,
    forceHideSidebar,
  } = useUIStore();

  const pathname = usePathname();

  /* ============================================================
     IMMERSIVE MODE
     ============================================================ */

  const isImmersive =
    pathname.includes('/courses/watch/') ||
    (
      pathname.includes('/courses/exams/') &&
      !pathname.includes('/courses/exams/routine') &&
      !pathname.includes('/routine')
    ) ||
    forceHideSidebar;

  /* ============================================================
     SESSION SECURITY
     ============================================================ */

  const { token } = useSession();

  /*
   * Prevent content flicker while authentication state
   * is being resolved.
   */
  if (!token) {
    return null;
  }

  return (
    <QueryProvider>
      <SocketProvider>
        <NotificationHandler />

        <div
          className="
            dashboard-shell
            min-h-dvh
            w-full
            overflow-x-hidden
            bg-background
            font-sans
            text-foreground
            selection:bg-brand-500/30
          "
        >
          {/* ======================================================
              DESKTOP / MOBILE SIDEBAR
          ====================================================== */}

          {!isImmersive && (
            <StudentSidebar />
          )}

          {/* ======================================================
              MOBILE SIDEBAR OVERLAY
          ====================================================== */}

          {!isImmersive &&
            isSidebarOpen && (
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={toggleSidebar}
                className="
                  fixed
                  inset-0
                  z-40
                  block
                  cursor-default
                  border-0
                  bg-background/60
                  p-0
                  backdrop-blur-sm
                  animate-in
                  fade-in
                  duration-300
                  lg:hidden
                "
              />
            )}

          {/* ======================================================
              MAIN APPLICATION AREA
          ====================================================== */}

          <main
            className={cn(
              `
                min-h-dvh
                min-w-0
                w-full
                transition-[padding]
                duration-500
                ease-in-out
              `,

              /*
               * Immersive pages have no sidebar/navbar.
               */
              isImmersive
                ? 'pl-0'
                : `
                    pl-0
                    lg:${
                      isSidebarOpen
                        ? 'pl-[280px]'
                        : 'pl-[80px]'
                    }
                  `,
            )}
          >
            {/* ====================================================
                NAVBAR
            ==================================================== */}

            {!isImmersive && (
              <StudentNavbar />
            )}

            {/* ====================================================
                PAGE CONTENT
            ==================================================== */}

            <div
              className={cn(
                `
                  mx-auto
                  w-full
                  min-w-0
                `,

                isImmersive
                  ? `
                      max-w-none
                      p-0
                    `
                  : `
                      max-w-[1700px]
                      px-3
                      pb-[calc(6rem+env(safe-area-inset-bottom))]
                      pt-4
                      sm:px-4
                      sm:pt-5
                      md:px-5
                      md:pt-6
                      lg:px-8
                      lg:pb-8
                      lg:pt-8
                      xl:px-10
                    `,
              )}
            >
              {children}
            </div>
          </main>

          {/* ======================================================
              MOBILE BOTTOM NAVIGATION
          ====================================================== */}

          {!isImmersive && (
            <StudentBottomNav />
          )}

          {/* ======================================================
              TOASTS
          ====================================================== */}

          <Toaster />
        </div>
      </SocketProvider>
    </QueryProvider>
  );
}