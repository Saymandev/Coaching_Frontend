export function homeForRole(role?: string | null) {
  const r = role?.toLowerCase();
  if (r === 'admin') return '/admin';
  if (r === 'teacher') return '/teacher/dashboard';
  if (r === 'guardian') return '/guardian/dashboard';
  if (r === 'accountant') return '/accountant/dashboard';
  return '/dashboard';
}

export function isSafeReturnPath(next: string | null | undefined, role?: string | null) {
  if (!next || !next.startsWith('/') || next.startsWith('//')) return false;
  if (next.startsWith('/login') || next.startsWith('/register') || next.startsWith('/set-password')) return false;

  const path = next.split('?')[0];
  const r = role?.toLowerCase();
  if (r === 'admin') return path.startsWith('/admin');
  if (r === 'teacher') return path.startsWith('/teacher');
  if (r === 'guardian') return path.startsWith('/guardian');
  if (r === 'accountant') return path.startsWith('/accountant');
  if (r === 'student') return path.startsWith('/dashboard') || path.startsWith('/courses');

  return (
    path.startsWith('/admin') ||
    path.startsWith('/teacher') ||
    path.startsWith('/guardian') ||
    path.startsWith('/accountant') ||
    path.startsWith('/dashboard') ||
    path.startsWith('/courses')
  );
}

export function resolvePostAuthPath(role?: string | null, next?: string | null) {
  if (isSafeReturnPath(next, role)) return next as string;
  return homeForRole(role);
}
