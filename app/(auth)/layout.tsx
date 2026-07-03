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
      {/* Background Decorations */}
      <div className="absolute inset-0 z-0 pointer-events-none opacity-20">
        <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-brand-500/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-brand-500/5 rounded-full blur-[120px]" />
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10" />
      </div>

      <div className="mb-8 flex items-center gap-3 relative z-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl md:rounded-2xl bg-brand-500 flex items-center justify-center shadow-lg shadow-brand-500/20">
          <ShieldCheck className="h-5 w-5 md:h-6 md:w-6 text-black" />
        </div>
        <div className="flex flex-col">
          <span className="text-xl md:text-2xl font-black tracking-tighter uppercase italic leading-none">ZAHID ADMISSION</span>
          <span className="text-[8px] md:text-[10px] font-black uppercase tracking-[0.4em] text-brand-500 mt-0.5 md:mt-1">CARE</span>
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
