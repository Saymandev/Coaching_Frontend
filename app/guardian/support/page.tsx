'use client';

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

import { 
  MessageSquare, 
  Phone, 
  Mail, 
  ShieldCheck, 
  ExternalLink,
  MessageCircle,
  Zap,
  HelpCircle
} from 'lucide-react';
import { cn } from "@/lib/utils";
import { useState, useEffect } from "react";
import api from "@/lib/api-client";

export default function SupportLinkPage() {
  const [contactInfo, setContactInfo] = useState<any>(null);
  const [isSyncing, setIsSyncing] = useState(true);

  useEffect(() => {
    const syncContact = async () => {
      try {
        const { data } = await api.get('/auth/institutional-contact');
        setContactInfo(data);
      } catch (error) {
        console.error('Contact Sync Failure:', error);
      } finally {
        setIsSyncing(false);
      }
    };
    syncContact();
  }, []);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-amber-500">
           <MessageSquare className="h-4 w-4" />
           <span className="text-[10px] font-black uppercase tracking-[0.3em]">Institutional Support Nexus</span>
        </div>
        <h1 className="text-4xl md:text-6xl font-black tracking-tighter uppercase italic leading-none">
          Support <span className="text-amber-500 not-italic">Link</span>
        </h1>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
         {/* Communication Channels Matrix */}
         <Card className="xl:col-span-2 bg-[#0a0a0a] border-white/5 rounded-[2.5rem] p-10 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-40 -m-20 bg-amber-500/5 blur-[100px] rounded-full" />
            
            <div className="relative z-10 space-y-10">
               <div className="flex flex-col">
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] text-amber-500">Institutional Handshake</span>
                  <h3 className="text-2xl font-black uppercase italic tracking-tighter">Communication Channels</h3>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <SupportChannelCard 
                    title="Registrar Hotline" 
                    value={isSyncing ? "Syncing..." : (contactInfo?.phone || "+880 1XXX-XXXXXX")} 
                    icon={Phone} 
                    label="Voice Connectivity"
                    color="amber"
                  />
                  <SupportChannelCard 
                    title="Institutional Email" 
                    value={isSyncing ? "Syncing..." : (contactInfo?.email || "nexus@zahidvaicoaching.com")} 
                    icon={Mail} 
                    label="Digital Correspondence"
                    color="emerald"
                  />
                  <SupportChannelCard 
                    title="WhatsApp Liaison" 
                    value={isSyncing ? "Syncing..." : "Open Liaison"} 
                    icon={MessageCircle} 
                    label="Real-time Assistant"
                    color="blue"
                    onClick={() => {
                       if (contactInfo?.whatsapp) {
                          window.open(`https://wa.me/${contactInfo.whatsapp.replace(/\D/g, '')}`, '_blank');
                       }
                    }}
                  />
                  <SupportChannelCard 
                    title="Help Documentation" 
                    value="Nexus Vault" 
                    icon={HelpCircle} 
                    label="Instructional Protocol"
                    color="purple"
                  />
               </div>

               <div className="p-8 rounded-[2rem] bg-white/[0.02] border border-white/5 space-y-4">
                  <h4 className="text-sm font-black uppercase italic tracking-tighter flex items-center gap-2">
                     <ShieldCheck className="h-4 w-4 text-amber-500" />
                     Institutional Emergency Handshake
                  </h4>
                  <p className="text-[10px] font-medium text-muted-foreground leading-relaxed">
                     In the event of a situational identity breach or fiscal discrepancy, please initiate the situational emergency handshake PROFESSIONALLY. Our institutional security nodes are active 24/7.
                  </p>
                  <Button className="h-12 px-8 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-500 text-[9px] font-black uppercase tracking-widest border border-red-500/20 transition-all">
                     Initiate Emergency Link
                  </Button>
               </div>
            </div>
         </Card>

         {/* Meta Support Matrix */}
         <div className="space-y-6">
            <Card className="bg-gradient-to-br from-amber-500 to-amber-600 rounded-[2.5rem] p-8 text-black shadow-2xl shadow-amber-500/10">
               <div className="space-y-6">
                  <div className="flex items-center gap-3">
                     <Zap className="h-6 w-6" />
                     <h4 className="text-lg font-black uppercase italic tracking-tighter">Instant Query</h4>
                  </div>
                  <p className="text-[10px] font-bold uppercase tracking-widest opacity-60 leading-relaxed">
                     Synthesize a direct situational message to the institutional registrar for immediate oversight.
                  </p>
                  <Button 
                    onClick={() => {
                       if (contactInfo?.whatsapp) {
                          window.open(`https://wa.me/${contactInfo.whatsapp.replace(/\D/g, '')}`, '_blank');
                       }
                    }}
                    className="w-full h-14 rounded-2xl bg-black text-amber-500 font-black uppercase tracking-widest hover:bg-black/90 transition-all flex items-center justify-center gap-2"
                  >
                     Open Live Link <ExternalLink className="h-4 w-4" />
                  </Button>
               </div>
            </Card>

            <Card className="bg-[#0a0a0a] border-white/5 rounded-[2.5rem] p-8 relative overflow-hidden group">
               <div className="relative z-10 space-y-4">
                  <span className="text-[9px] font-black uppercase tracking-widest text-amber-500">System Integrity</span>
                  <div className="flex items-center justify-between border-b border-white/5 pb-3">
                     <span className="text-[10px] font-bold text-muted-foreground/40 uppercase tracking-widest">Support Latency</span>
                     <span className="text-[10px] font-black text-emerald-500 tracking-tighter">&lt; 15 Min</span>
                  </div>
                  <div className="flex items-center justify-between">
                     <span className="text-[10px] font-bold text-muted-foreground/40 uppercase tracking-widest">Global Status</span>
                     <span className="text-[10px] font-black text-amber-500 tracking-tighter uppercase">Operational</span>
                  </div>
               </div>
            </Card>
         </div>
      </div>
    </div>
  );
}

function SupportChannelCard({ title, value, icon: Icon, label, color, onClick }: any) {
  return (
    <div 
      onClick={onClick}
      className={cn(
        "p-6 rounded-3xl bg-white/[0.02] border border-white/5 hover:border-amber-500/30 transition-all group/item flex items-center gap-5",
        onClick && "cursor-pointer active:scale-95"
      )}
    >
       <div className={cn(
         "h-12 w-12 rounded-2xl flex items-center justify-center border transition-all",
         color === 'amber' && "bg-amber-500/10 border-amber-500/20 text-amber-500",
         color === 'emerald' && "bg-emerald-500/10 border-emerald-500/20 text-emerald-500",
         color === 'blue' && "bg-blue-500/10 border-blue-500/20 text-blue-500",
         color === 'purple' && "bg-purple-500/10 border-purple-500/20 text-purple-500",
       )}>
          <Icon className="h-6 w-6" />
       </div>
       <div className="flex flex-col">
          <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/40 mb-1">{title}</span>
          <span className="text-sm font-black uppercase tracking-tight group-hover/item:text-amber-500 transition-colors">{value}</span>
          <span className="text-[8px] font-bold uppercase tracking-[0.2em] opacity-40 mt-1 italic">{label}</span>
       </div>
    </div>
  );
}
