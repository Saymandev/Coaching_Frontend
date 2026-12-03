export interface StudentApkRelease {
  sha256: string;
  size: number;
  publishedAt: string;
}
export interface StudentApkStatus {
  configured: boolean;
  release: StudentApkRelease | null;
}

export const STUDENT_APK_PATH = '/downloads/student.apk';
export const MAX_STUDENT_APK_BYTES = 500 * 1024 * 1024;

export function studentAppApiUrl(endpoint: 'status' | 'download'): string {
  return (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1').replace(/\/+$/, '') + '/student-app/' + endpoint;
}

export function parseApkStatus(input: unknown): StudentApkStatus {
  const unavailable = { configured: false, release: null };
  if (!input || typeof input !== 'object') return unavailable;
  const value = input as Partial<StudentApkStatus>;
  if (value.configured !== true) return unavailable;
  const release = value.release;
  if (!release || typeof release.sha256 !== 'string' || !/^[a-f0-9]{64}$/.test(release.sha256)
    || !Number.isSafeInteger(release.size) || release.size <= 0 || release.size > MAX_STUDENT_APK_BYTES
    || typeof release.publishedAt !== 'string' || !Number.isFinite(Date.parse(release.publishedAt))) {
    return { configured: true, release: null };
  }
  return { configured: true, release };
}

export async function getStudentApkStatus(): Promise<StudentApkStatus> {
  try {
    const response = await fetch(studentAppApiUrl('status'), { cache: 'no-store', signal: AbortSignal.timeout(5000) });
    if (response.ok) return parseApkStatus(await response.json());
  } catch { /* The download page should remain usable when the API is down. */ }
  return { configured: false, release: null };
}
