import type { Metadata } from 'next';
import { getStudentApkStatus, STUDENT_APK_PATH } from '@/lib/student-apk';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Download the Student App | Zahid Admission Care',
  description: 'Install the Zahid Admission Care Android student app directly from the academy website.',
};

export default async function DownloadAppPage() {
  const { release } = await getStudentApkStatus();
  return <main className="min-h-screen bg-[#030712] px-5 py-16 text-white">
    <section className="mx-auto max-w-2xl rounded-3xl border border-white/10 bg-white/[0.04] p-7 sm:p-10">
      <p className="text-sm font-bold uppercase tracking-[0.2em] text-emerald-300">Zahid Admission Care</p>
      <h1 className="mt-4 text-3xl font-black sm:text-4xl">Student App for Android</h1>
      <p className="mt-4 leading-7 text-white/70">Install the academy app directly on your Android phone. Sign in with your student account to access courses, exams, results, chat and academy updates.</p>
      {release ? <div className="mt-8 space-y-3">
        <a href={STUDENT_APK_PATH} className="inline-flex min-h-14 w-full items-center justify-center rounded-2xl bg-emerald-500 px-6 py-4 text-center font-extrabold text-slate-950 transition hover:bg-emerald-400 sm:w-auto">Download Android APK</a>
        <p className="text-sm text-white/60">{(release.size / 1048576).toFixed(1)} MB · Published {new Intl.DateTimeFormat('en-GB',{dateStyle:'medium',timeZone:'Asia/Dhaka'}).format(new Date(release.publishedAt))}</p>
      </div> : <p role="status" className="mt-8 rounded-2xl border border-amber-300/25 bg-amber-300/10 p-4 text-amber-100">The APK is currently unavailable. Please check back after the academy publishes the Android release.</p>}
      <h2 className="mt-10 text-lg font-bold">Install steps</h2>
      <ol className="mt-3 list-inside list-decimal space-y-2 text-white/70">
        <li>Download the APK on your Android phone.</li>
        <li>Open the downloaded file and allow installation from this browser if Android asks.</li>
        <li>Open Zahid Admission Care and sign in with your student account.</li>
      </ol>
      <p className="mt-7 text-sm leading-6 text-white/50">App improvements can install automatically when you reopen the app. Android permission and native feature changes may require a new APK download.</p>
    </section>
  </main>;
}
