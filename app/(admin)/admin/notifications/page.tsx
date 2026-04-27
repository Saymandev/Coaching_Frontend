'use client';

import { useState } from 'react';
import { useNotifications } from '@/hooks/api/use-notifications';
import { 
  Bell, 
  Send, 
  ShieldCheck,
  Zap,
  Activity,
  ChevronRight,
  MessageSquare,
  AlertCircle,
  Megaphone,
  Radio
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogTrigger 
} from '@/components/ui/dialog';

export default function NotificationsPage() {
  const { notifications, broadcast, isLoading, markAllRead } = useNotifications();
  const [isBroadcastOpen, setIsBroadcastOpen] = useState(false);
  const [broadcastData, setBroadcastData] = useState({ title: '', message: '' });

  const handleBroadcast = () => {
    if (!broadcastData.title || !broadcastData.message) return;
    broadcast.mutate(broadcastData, {
       onSuccess: () => {
         setIsBroadcastOpen(false);
         setBroadcastData({ title: '', message: '' });
       }
    });
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Sector Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b border-white/5 pb-8">
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-emerald-500">
             <ShieldCheck className="h-4 w-4" />
             <span className="text-[10px] font-black uppercase tracking-[0.3em]">Institutional Sector: Operations</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-black tracking-tighter uppercase italic leading-none">
            Broadcast <br/> <span className="text-emerald-500 not-italic">Center</span>
          </h1>
          <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground uppercase tracking-widest bg-white/5 py-1 px-3 rounded-full border border-white/5 w-fit">
            Transmission Hub <ChevronRight className="h-3 w-3" /> Personnel Alerts
          </div>
        </div>

        <div className="flex gap-4">
           <Button 
             variant="ghost" 
             onClick={() => markAllRead.mutate()}
             className="h-14 px-8 rounded-2xl bg-white/5 border border-white/10 text-[10px] font-black uppercase tracking-widest hover:border-emerald-500/40 transition-all"
           >
              Clear Local Log
           </Button>
           
           <Dialog open={isBroadcastOpen} onOpenChange={setIsBroadcastOpen}>
              <DialogTrigger asChild>
                 <Button className="h-14 px-8 rounded-2xl bg-emerald-500 text-black text-[10px] font-black uppercase tracking-widest shadow-xl shadow-emerald-500/20 gap-3">
                    <Megaphone className="h-4 w-4" /> Initialize Broadcast
                 </Button>
              </DialogTrigger>
              <DialogContent className="bg-black border-white/10 rounded-[2.5rem] p-8 max-w-lg">
                 <DialogHeader className="mb-6">
                    <DialogTitle className="text-2xl font-black uppercase italic tracking-tighter">Transmission <span className="text-emerald-500">Protocol</span></DialogTitle>
                    <DialogDescription className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mt-2">
                       Broadcast institutional announcements to all authenticated personnel handsets.
                    </DialogDescription>
                 </DialogHeader>
                 
                 <div className="space-y-6">
                    <div className="space-y-2">
                       <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/60 ml-2">Transmission Designation</span>
                       <input 
                         placeholder="e.g., Campus Lockdown / Holiday Announcement"
                         className="w-full h-14 bg-white/5 border border-white/10 rounded-2xl px-6 outline-none focus:border-emerald-500/40 transition-all text-xs font-bold uppercase tracking-widest"
                         value={broadcastData.title}
                         onChange={e => setBroadcastData(prev => ({ ...prev, title: e.target.value }))}
                       />
                    </div>
                    <div className="space-y-2">
                       <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/60 ml-2">Message Payload</span>
                       <Textarea 
                         placeholder="Specify the broadcast content..."
                         className="w-full min-h-[150px] bg-white/5 border border-white/10 rounded-2xl p-6 outline-none focus:border-emerald-500/40 transition-all text-xs font-bold uppercase tracking-widest no-scrollbar"
                         value={broadcastData.message}
                         onChange={e => setBroadcastData(prev => ({ ...prev, message: e.target.value }))}
                       />
                    </div>
                    
                    <Button 
                      onClick={handleBroadcast}
                      disabled={broadcast.isPending || !broadcastData.title || !broadcastData.message}
                      className="w-full h-14 bg-emerald-500 text-black text-[10px] font-black uppercase tracking-[0.3em] rounded-2xl shadow-xl shadow-emerald-500/20 gap-3"
                    >
                       {broadcast.isPending ? "Transmitting..." : "Execute Global Sync"}
                    </Button>
                 </div>
              </DialogContent>
           </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
         {/* Transmission Log */}
         <div className="lg:col-span-8 space-y-6">
            <div className="flex items-center justify-between px-4">
               <h3 className="text-xs font-black uppercase tracking-[0.4em] text-emerald-500">Log Terminal</h3>
               <span className="text-[10px] font-bold text-muted-foreground uppercase">{notifications.length} Alerts Synchronized</span>
            </div>

            <div className="space-y-4">
               {isLoading ? (
                  Array(5).fill(0).map((_, i) => (
                    <div key={i} className="h-24 rounded-3xl bg-white/[0.02] border border-white/5 animate-pulse" />
                  ))
               ) : (
                  notifications.map((notif) => (
                    <div 
                      key={notif._id}
                      className={cn(
                        "p-6 rounded-3xl border transition-all flex items-start gap-6 group relative overflow-hidden",
                        notif.isRead ? "bg-white/[0.01] border-white/5 opacity-60" : "bg-white/[0.03] border-emerald-500/20 shadow-lg shadow-emerald-500/5"
                      )}
                    >
                       <div className={cn(
                         "h-12 w-12 rounded-2xl flex items-center justify-center shrink-0",
                         notif.isRead ? "bg-white/5" : "bg-emerald-500/10 border border-emerald-500/20"
                       )}>
                          <Radio className={cn("h-6 w-6", notif.isRead ? "text-muted-foreground" : "text-emerald-500")} />
                       </div>

                       <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-start mb-2">
                             <h4 className="text-sm font-black uppercase tracking-widest text-white/90 truncate">{notif.title}</h4>
                             <span className="text-[9px] font-bold text-muted-foreground uppercase">{new Date(notif.createdAt).toLocaleString()}</span>
                          </div>
                          <p className="text-[11px] font-bold text-muted-foreground/60 leading-relaxed uppercase tracking-widest italic">{notif.message}</p>
                       </div>

                       {!notif.isRead && (
                          <div className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
                       )}
                    </div>
                  ))
               )}
            </div>
         </div>

         {/* Sector Overview */}
         <div className="lg:col-span-4 space-y-8">
            <div className="p-10 rounded-[3rem] bg-emerald-500 text-black flex flex-col justify-between h-[300px] relative overflow-hidden group shadow-2xl shadow-emerald-500/20">
               <div className="absolute top-0 right-0 p-32 bg-white/10 rounded-full blur-2xl group-hover:scale-110 transition-transform" />
               <div className="space-y-4 relative z-10">
                  <div className="h-12 w-12 rounded-2xl bg-black/20 flex items-center justify-center">
                     <AlertCircle className="h-6 w-6" />
                  </div>
                  <h3 className="text-2xl font-black uppercase italic tracking-tighter leading-tight">Critical <br/> Transmission Mode</h3>
                  <p className="text-[10px] font-bold uppercase tracking-widest leading-relaxed opacity-60">
                    Direct protocols for institutional lockdowns, emergency evacuations, and system-wide synchronization.
                  </p>
               </div>
               <div className="relative z-10">
                  <span className="text-[9px] font-black uppercase tracking-widest opacity-60">Handshake Status: ENCRYPTED</span>
               </div>
            </div>

            <div className="p-10 rounded-[3rem] bg-white/[0.02] border border-white/5 space-y-4">
               <div className="flex items-center gap-3">
                  <Activity className="h-4 w-4 text-emerald-500" />
                  <span className="text-[10px] font-black uppercase tracking-widest">Network Pulse</span>
               </div>
               <div className="space-y-4">
                  <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest">
                     <span className="text-muted-foreground">Latency</span>
                     <span className="text-emerald-500">0.02ms</span>
                  </div>
                  <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                     <div className="bg-emerald-500 h-full w-[95%] shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
                  </div>
               </div>
            </div>
         </div>
      </div>
    </div>
  );
}
