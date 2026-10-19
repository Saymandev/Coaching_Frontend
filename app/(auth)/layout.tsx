'use client';

import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useSession } from '@/hooks/api/use-session';
import QueryProvider from '@/components/providers/query-provider';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { token, user } = useSession();
  const isSetPassword = pathname === '/set-password';

  if (token && user && !user.mustChangePassword && !isSetPassword) {
    return null;
  }

  return (
    <QueryProvider>
      <div className="min-h-screen bg-background flex flex-col justify-center items-center overflow-hidden relative selection:bg-brand-500/30 py-12">
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] rounded-full bg-brand-500/10 blur-[120px] animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50vw] h-[50vw] rounded-full bg-brand-500/5 blur-[120px] animate-pulse" style={{ animationDelay: '2s' }} />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]" />
      </div>

      {!isSetPassword && (
        <Link
          href="/"
          className="absolute left-4 top-4 z-20 inline-flex items-center gap-2 rounded-full border border-border/70 bg-background/60 px-4 py-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground backdrop-blur-xl transition-colors hover:border-brand-500/40 hover:text-brand-500 sm:left-6 sm:top-6"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to home
        </Link>
      )}

      <div className="mb-10 flex flex-col items-center gap-5 relative z-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="w-20 h-20 rounded-[2rem] border border-brand-500/30 bg-background/80 p-2 shadow-2xl shadow-brand-500/20">
          <img src="/logo.png?v=20261019" alt="Zahid Admission Care" className="h-full w-full object-contain" />
        </div>
        <div className="flex flex-col items-center text-center">
          <span className="text-3xl font-black tracking-tighter uppercase italic leading-none">ZAHID ADMISSION</span>
          <span className="text-[10px] font-black uppercase tracking-[0.5em] text-brand-500 mt-2">CARE</span>
        </div>
      </div>

      <div className="w-full px-4 sm:px-6 relative z-10 animate-in fade-in slide-in-from-bottom-4 duration-1000">
         {children}
      </div>
      </div>
    </QueryProvider>
  );
}
