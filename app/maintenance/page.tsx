'use client';

import { ShieldAlert, Loader2, Globe } from 'lucide-react';
import { motion } from 'framer-motion';

export default function MaintenancePage() {
  return (
    <div className="h-screen w-full bg-background flex flex-col items-center justify-center p-6 text-center overflow-hidden relative">
      {/* Background Grid / Aura */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(239,68,68,0.1)_0%,transparent_70%)]" />
      <div className="absolute inset-0 opacity-[0.03] bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]" />

      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative z-10 space-y-8 max-w-2xl"
      >
        <div className="flex justify-center">
          <div className="h-24 w-24 rounded-3xl bg-red-500 flex items-center justify-center shadow-[0_0_50px_rgba(239,68,68,0.3)] transform -rotate-12">
            <ShieldAlert className="h-12 w-12 text-black" />
          </div>
        </div>

        <div className="space-y-4">
          <h1 className="text-5xl font-black uppercase italic tracking-tighter text-foreground">
            Institutional <span className="text-red-500">Lockdown</span>
          </h1>
          <div className="flex items-center justify-center gap-3">
             <div className="h-[2px] w-12 bg-red-500/20" />
             <p className="text-[10px] font-black uppercase tracking-[0.5em] text-red-500/60">Matrix Recalibration Active</p>
             <div className="h-[2px] w-12 bg-red-500/20" />
          </div>
        </div>

        <p className="text-sm font-bold text-muted-foreground/60 uppercase tracking-widest leading-relaxed">
          The Overseer has initiated a global system purge. All student and teacher terminals are temporarily suspended to ensure institutional integrity.
        </p>

        <div className="flex flex-col items-center gap-6 pt-10">
           <div className="flex items-center gap-3 px-6 py-3 rounded-full bg-red-500/10 border border-red-500/20">
              <Loader2 className="h-4 w-4 text-red-500 animate-spin" />
              <span className="text-[10px] font-black uppercase tracking-widest text-red-500">Re-shaping Neural Pathways...</span>
           </div>
           
           <p className="text-[9px] font-bold text-muted-foreground/30 uppercase tracking-[0.2em]">
             Access will be restored once the encryption protocols are normalized.
           </p>
        </div>
      </motion.div>

      {/* Footer Branding */}
      <div className="absolute bottom-10 left-0 right-0 flex justify-center gap-8 opacity-20">
         <div className="flex items-center gap-2">
            <Globe className="h-4 w-4" />
            <span className="text-[10px] font-black uppercase tracking-widest">Global Node: Zahid_Vai</span>
         </div>
      </div>
    </div>
  );
}
