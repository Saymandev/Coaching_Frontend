'use client';

import { ShieldCheck } from 'lucide-react';
import { useSession } from '@/hooks/api/use-session';
import QueryProvider from '@/components/providers/query-provider';
import { BrandingSlider } from '@/components/auth/branding-slider';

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
      <div className="min-h-screen bg-black flex flex-col md:flex-row overflow-hidden relative selection:bg-emerald-500/30">
      {/* HUD Background Decorations */}
      <div className="absolute inset-0 z-0 pointer-events-none opacity-20">
        <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-emerald-500/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-emerald-500/5 rounded-full blur-[120px]" />
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10" />
      </div>

      {/* Strategic Branding Section */}
      <div className="w-full md:w-1/2 lg:w-2/5 p-6 md:p-12 flex flex-col justify-between bg-white/[0.02] border-b md:border-b-0 md:border-r border-white/5 relative z-10">
        <div className="space-y-6 md:space-y-8">
           <div className="flex items-center gap-3">
              <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl md:rounded-2xl bg-emerald-500 flex items-center justify-center shadow-lg shadow-emerald-500/20">
                <ShieldCheck className="h-5 w-5 md:h-6 md:w-6 text-black" />
              </div>
              <div className="flex flex-col">
                <span className="text-xl md:text-2xl font-black tracking-tighter uppercase italic leading-none">Institutional</span>
                <span className="text-[8px] md:text-[10px] font-black uppercase tracking-[0.4em] text-emerald-500 mt-0.5 md:mt-1">Academy Nexus</span>
              </div>
           </div>

           <div className="space-y-3 md:space-y-4">
              <h2 className="text-3xl md:text-5xl font-black uppercase italic leading-none tracking-tighter">
                Accelerate <br className="hidden md:block" /> <span className="text-emerald-500 not-italic">Academic Mastery</span>
              </h2>
              <p className="max-w-md text-muted-foreground font-bold text-[10px] md:text-sm leading-relaxed uppercase tracking-wider">
                Access the academy terminal to oversee institutional growth, monitor curriculum progress, and synchronize with mentor intelligence.
              </p>
           </div>

           {/* Cinematic Branding Slider */}
           <div className="pt-4 md:pt-8">
              <BrandingSlider />
           </div>
        </div>

        <div className="mt-8 md:mt-0 space-y-6 hidden md:block">
           <p className="text-[9px] font-black uppercase tracking-[0.5em] text-muted-foreground/40">
              Protocol v2.4.0 // Zahid Admission Care
           </p>
        </div>
      </div>

      {/* Identity Sector (Form) */}
      <div className="flex-1 flex items-center justify-center p-8 relative z-10">
        <div className="w-full max-w-md animate-in fade-in slide-in-from-bottom-4 duration-1000">
           {children}
        </div>
      </div>
      </div>
    </QueryProvider>
  );
}
