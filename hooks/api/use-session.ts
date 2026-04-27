'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/use-auth-store';

export const useSession = (requiredRole?: string) => {
  const router = useRouter();
  const pathname = usePathname();
  const { user, token, refreshUser } = useAuthStore();

  useEffect(() => {
    // Background sync: Ensure state is fresh on mount
    if (token) {
      refreshUser();
    }
  }, []); // Only on mount

  useEffect(() => {
    // If on an admin route without a token, redirect to login
    if (pathname.startsWith('/admin') && !token) {
      router.push('/login');
    }

    // If on an auth route with a token, redirect to dashboard/admin
    if ((pathname === '/login' || pathname === '/register' || pathname === '/forgot-password') && token && user) {
      if (user.role === 'admin') {
        router.push('/admin');
      } else if (user.role === 'teacher') {
        router.push('/teacher/dashboard');
      } else {
        router.push('/dashboard');
      }
    }

    // Role-based protection for current context
    if (requiredRole && user?.role !== requiredRole) {
      if (user?.role === 'admin') router.push('/admin');
      else if (user?.role === 'teacher') router.push('/teacher/dashboard');
      else router.push('/dashboard');
    }
  }, [token, user, pathname, router, requiredRole]);

  return { user, token, isAuthenticated: !!token };
};
