import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const token = request.cookies.get('auth_token')?.value;
  // Normalize cookie values to avoid a formatting/case difference causing a
  // valid session to be treated as the wrong account type on refresh.
  const role = request.cookies.get('user_role')?.value?.toLowerCase();
  const { pathname } = request.nextUrl;

  // 1. Protect Admin Routes
  if (pathname.startsWith('/admin')) {
    if (!token) {
      return NextResponse.redirect(new URL('/login', request.url));
    }
    if (role !== 'admin') {
      return NextResponse.redirect(new URL('/login', request.url));
    }
  }

  // 2. Protect Teacher Routes
  if (pathname.startsWith('/teacher')) {
    if (!token) {
      return NextResponse.redirect(new URL('/login', request.url));
    }
    if (role !== 'teacher' && role !== 'admin') {
      return NextResponse.redirect(new URL('/login', request.url));
    }
  }

  // 3. Protect Guardian Routes
  if (pathname.startsWith('/guardian')) {
    if (!token) {
      return NextResponse.redirect(new URL('/login', request.url));
    }
    if (role !== 'guardian' && role !== 'admin') {
      return NextResponse.redirect(new URL('/login', request.url));
    }
  }

  // 4. Protect Accountant Routes
  if (pathname.startsWith('/accountant')) {
    if (!token) {
      return NextResponse.redirect(new URL('/login', request.url));
    }
    if (role !== 'accountant' && role !== 'admin') {
      return NextResponse.redirect(new URL('/login', request.url));
    }
  }

  // 5. Protect Student Routes
  if (pathname.startsWith('/courses') || pathname.startsWith('/dashboard')) {
    if (!token) {
      return NextResponse.redirect(new URL('/login', request.url));
    }
    
    // Only redirect if accessing the main student dashboard
    // Admins/Teachers should be allowed to view /courses for oversight
    if (pathname === '/dashboard') {
      if (role === 'admin') {
        return NextResponse.redirect(new URL('/admin', request.url));
      } else if (role === 'teacher') {
        return NextResponse.redirect(new URL('/teacher/dashboard', request.url));
      } else if (role === 'guardian') {
        return NextResponse.redirect(new URL('/guardian/dashboard', request.url));
      } else if (role === 'accountant') {
        return NextResponse.redirect(new URL('/accountant/dashboard', request.url));
      }
    }
    // Students continue...
  }

  // 6. Protect Auth Routes (Login/Register)
  if (token && (pathname === '/login' || pathname === '/register')) {
    if (role === 'admin') {
      return NextResponse.redirect(new URL('/admin', request.url));
    } else if (role === 'teacher') {
      return NextResponse.redirect(new URL('/teacher/dashboard', request.url));
    } else if (role === 'guardian') {
      return NextResponse.redirect(new URL('/guardian/dashboard', request.url));
    } else if (role === 'accountant') {
      return NextResponse.redirect(new URL('/accountant/dashboard', request.url));
    } else {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/admin/:path*',
    '/teacher/:path*',
    '/guardian/:path*',
    '/accountant/:path*',
    '/login',
    '/register',
    '/courses/:path*',
    '/dashboard/:path*'
  ],
};
