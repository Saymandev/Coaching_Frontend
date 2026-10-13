import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { resolvePostAuthPath } from '@/lib/auth-redirect';

function hasSession(request: NextRequest) {
  return Boolean(
    request.cookies.get('auth_token')?.value || request.cookies.get('auth_ok')?.value,
  );
}

function redirectToLogin(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const loginUrl = new URL('/login', request.url);
  if (pathname !== '/login' && pathname !== '/register') {
    loginUrl.searchParams.set('next', `${pathname}${search}`);
  }
  return NextResponse.redirect(loginUrl);
}

function redirectAfterAuth(request: NextRequest, role?: string) {
  if (request.cookies.get('must_change_password')?.value === '1') {
    return NextResponse.redirect(new URL('/set-password', request.url));
  }
  const next = request.nextUrl.searchParams.get('next');
  return NextResponse.redirect(new URL(resolvePostAuthPath(role, next), request.url));
}

export function middleware(request: NextRequest) {
  const signedIn = hasSession(request);
  const role = request.cookies.get('user_role')?.value?.toLowerCase();
  const { pathname } = request.nextUrl;
  const mustChangePassword = request.cookies.get('must_change_password')?.value === '1';

  // Always allow the login page to render. A stale auth cookie must never
  // trap a student away from a fresh login attempt.
  if (pathname === '/login') {
    return NextResponse.next();
  }

  if (signedIn && mustChangePassword && pathname !== '/set-password') {
    return NextResponse.redirect(new URL('/set-password', request.url));
  }

  if (pathname === '/set-password') {
    if (!signedIn) return redirectToLogin(request);
    return NextResponse.next();
  }

  if (pathname.startsWith('/admin')) {
    if (!signedIn) return redirectToLogin(request);
    if (role !== 'admin') return redirectToLogin(request);
  }

  if (pathname.startsWith('/teacher')) {
    if (!signedIn) return redirectToLogin(request);
    if (role !== 'teacher' && role !== 'admin') return redirectToLogin(request);
  }

  if (pathname.startsWith('/guardian')) {
    if (!signedIn) return redirectToLogin(request);
    if (role !== 'guardian' && role !== 'admin') return redirectToLogin(request);
  }

  if (pathname.startsWith('/accountant')) {
    if (!signedIn) return redirectToLogin(request);
    if (role !== 'accountant' && role !== 'admin') return redirectToLogin(request);
  }

  if (pathname.startsWith('/courses') || pathname.startsWith('/dashboard') || pathname === '/notifications') {
    if (!signedIn) return redirectToLogin(request);

    if (pathname === '/dashboard') {
      if (role === 'admin') {
        return NextResponse.redirect(new URL('/admin', request.url));
      }
      if (role === 'teacher') {
        return NextResponse.redirect(new URL('/teacher/dashboard', request.url));
      }
      if (role === 'guardian') {
        return NextResponse.redirect(new URL('/guardian/dashboard', request.url));
      }
      if (role === 'accountant') {
        return NextResponse.redirect(new URL('/accountant/dashboard', request.url));
      }
    }
  }

  if (signedIn && pathname === '/register') {
    return redirectAfterAuth(request, role);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/admin/:path*',
    '/teacher/:path*',
    '/guardian/:path*',
    '/accountant/:path*',
    '/set-password',
    '/login',
    '/register',
    '/courses/:path*',
    '/dashboard/:path*',
    '/notifications',
  ],
};
