'use client';

import { ShieldCheck } from 'lucide-react';
import { useSession } from '@/hooks/api/use-session';
import QueryProvider from '@/components/providers/query-provider';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Prevent flicker during redirect, but allow rendering if needed
  const { token, user } = useSession();
  
  // Only return null if we are authenticated and about to be redirected
  if (token && user) return null;

  return (
    <QueryProvider>
      <div className="min-h-screen bg-background flex flex-col justify-center items-center overflow-hidden relative selection:bg-brand-500/30 py-12">
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] rounded-full bg-brand-500/10 blur-[120px] animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50vw] h-[50vw] rounded-full bg-brand-500/5 blur-[120px] animate-pulse" style={{ animationDelay: '2s' }} />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]" />
      </div>

      <div className="mb-10 flex flex-col items-center gap-5 relative z-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="w-16 h-16 rounded-[2rem] bg-brand-500 flex items-center justify-center shadow-2xl shadow-brand-500/30">
          <ShieldCheck className="h-8 w-8 text-black" />
        </div>
        <div className="flex flex-col items-center text-center">
          <span className="text-3xl font-black tracking-tighter uppercase italic leading-none">ZAHID ADMISSION</span>
          <span className="text-[10px] font-black uppercase tracking-[0.5em] text-brand-500 mt-2">CARE</span>
        </div>
      </div>

      {/* Form Section */}
      <div className="w-full max-w-md px-6 relative z-10 animate-in fade-in slide-in-from-bottom-4 duration-1000">
         {children}
      </div>
      </div>
    </QueryProvider>
  );
}
