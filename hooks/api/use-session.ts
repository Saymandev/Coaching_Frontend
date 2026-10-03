'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/use-auth-store';
import { homeForRole, resolvePostAuthPath } from '@/lib/auth-redirect';

function isOnAllowedPath(pathname: string, role?: string) {
  const r = role?.toLowerCase();
  if (r === 'admin') return pathname.startsWith('/admin');
  if (r === 'teacher') return pathname.startsWith('/teacher');
  if (r === 'guardian') return pathname.startsWith('/guardian');
  if (r === 'accountant') return pathname.startsWith('/accountant');
  return pathname.startsWith('/dashboard') || pathname.startsWith('/courses');
}

export const useSession = (requiredRole?: string) => {
  const router = useRouter();
  const pathname = usePathname();
  const { user, token, refreshUser, syncCookies } = useAuthStore();
  const [hydrated, setHydrated] = useState(() =>
    typeof window !== 'undefined' ? useAuthStore.persist.hasHydrated() : false
  );

  useEffect(() => {
    const unsub = useAuthStore.persist.onFinishHydration(() => setHydrated(true));
    if (useAuthStore.persist.hasHydrated()) {
      setHydrated(true);
    }
    return unsub;
  }, []);

  useEffect(() => {
    if (!hydrated || !token) return;
    syncCookies();
    refreshUser();
  }, [hydrated, refreshUser, syncCookies, token]);

  useEffect(() => {
    if (!hydrated) return;

    if (
      (pathname === '/login' || pathname === '/register' || pathname === '/forgot-password') &&
      token &&
      user
    ) {
      if (user.mustChangePassword) {
        router.replace('/set-password');
        return;
      }
      const next =
        typeof window !== 'undefined'
          ? new URLSearchParams(window.location.search).get('next')
          : null;
      router.replace(resolvePostAuthPath(user.role, next));
      return;
    }

    if (token && user?.mustChangePassword && pathname !== '/set-password') {
      router.replace('/set-password');
      return;
    }

    if (pathname === '/set-password' && token && user && !user.mustChangePassword) {
      router.replace(homeForRole(user.role));
      return;
    }

    // Never bounce an admin off an /admin/* URL back to the dashboard home.
    if (requiredRole && user && user.role?.toLowerCase() !== requiredRole.toLowerCase()) {
      if (!isOnAllowedPath(pathname, user.role)) {
        router.replace(homeForRole(user.role));
      }
    }
  }, [hydrated, token, user, pathname, router, requiredRole]);

  return { user, token, isAuthenticated: !!token, isHydrated: hydrated };
};
