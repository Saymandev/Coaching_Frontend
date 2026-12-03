import { NextResponse } from 'next/server';
import { studentAppApiUrl } from '@/lib/student-apk';

export const dynamic = 'force-dynamic';

// Temporary redirect: never cache a specific release, and let the backend
// stream large APKs directly (including resumable Range requests).
export function GET() {
  const response = NextResponse.redirect(studentAppApiUrl('download'), 307);
  response.headers.set('Cache-Control','no-store, max-age=0');
  return response;
}
export const HEAD = GET;
