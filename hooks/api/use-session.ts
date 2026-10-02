'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/use-auth-store';

function homeForRole(role?: string) {
  const r = role?.toLowerCase();
  if (r === 'admin') return '/admin';
  if (r === 'teacher') return '/teacher/dashboard';
  if (r === 'guardian') return '/guardian/dashboard';
  if (r === 'accountant') return '/accountant/dashboard';
  return '/dashboard';
}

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
  const { user, token, refreshUser } = useAuthStore();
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
    if (!hydrated) return;

    if (typeof window !== 'undefined' && token) {
      const hasCookie = document.cookie.split(';').some((c) => c.trim().startsWith('auth_token='));
      if (!hasCookie) {
        // Cookie expired but localStorage token remains. Clear stale state to prevent loops.
        useAuthStore.getState().logout();
        return;
      }
      refreshUser();
    }
  }, [hydrated, refreshUser, token]);

  useEffect(() => {
    if (!hydrated) return;

    // If on an admin route without a token, redirect to login
    if (pathname.startsWith('/admin') && !token) {
      router.replace('/login');
      return;
    }

    // If on an auth route with a token, redirect to dashboard/admin
    if ((pathname === '/login' || pathname === '/register' || pathname === '/forgot-password') && token && user) {
      const hasCookie =
        typeof window !== 'undefined' &&
        document.cookie.split(';').some((c) => c.trim().startsWith('auth_token='));
      if (!hasCookie) {
        // Prevent infinite redirect loop: token is in localStorage but cookie expired
        useAuthStore.getState().logout();
        return;
      }

      router.replace(homeForRole(user.role));
      return;
    }

    // Wait until identity is known. Redirecting while `user` is still null
    // (persist / /user/me in flight) sends admins to /dashboard, and
    // middleware then bounces them to /admin.
    if (!requiredRole || !user) return;

    if (user.role?.toLowerCase() !== requiredRole.toLowerCase()) {
      if (!isOnAllowedPath(pathname, user.role)) {
        router.replace(homeForRole(user.role));
      }
    }
  }, [hydrated, token, user, pathname, router, requiredRole]);

  return { user, token, isAuthenticated: !!token, isHydrated: hydrated };
};
