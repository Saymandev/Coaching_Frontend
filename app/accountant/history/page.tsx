'use client';

import { usePayments } from '@/hooks/api/use-payments';
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  History, 
  Search, 
  Terminal, 
  ShieldCheck, 
  Zap, 
  Clock, 
  Activity, 
  Database,
  ArrowRight,
  Filter,
  Download
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { format } from 'date-fns';
import { useState } from 'react';
import { cn } from '@/lib/utils';

export default function AccountantHistoryPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const { payments, isLoading } = usePayments({ search: searchQuery || undefined });

  // Synthesizing logs from payment events for audit demonstration
  const auditLogs = payments.map((p: any) => ({
    id: p._id,
    type: p.status === 'PAID' ? 'SETTLEMENT_SYNC' : 'SIGNAL_INTERCEPTED',
    message: p.status === 'PAID' 
      ? `Fiscal settlement verified for student node ${(p.student as any)?.user?.fullName || 'Personnel'}`
      : `Pending signal detected from student node ${(p.student as any)?.user?.fullName || 'Personnel'}`,
    timestamp: p.createdAt || new Date().toISOString(),
    severity: p.status === 'PAID' ? 'success' : 'warning',
    actor: 'TREASURY_OVERSIGHT_AUTO'
  }));

  const getSeverityStyles = (severity: string) => {
    switch (severity) {
      case 'success': return 'border-brand-500/20 text-brand-500 bg-brand-500/5';
      case 'warning': return 'border-amber-500/20 text-amber-500 bg-amber-500/5';
      case 'error': return 'border-red-500/20 text-red-500 bg-red-500/5';
      default: return 'border-border/50 text-muted-foreground bg-muted/50';
    }
  };

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Strategic Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-indigo-500">
             <Terminal className="h-4 w-4" />
             <span className="text-[10px] font-black uppercase tracking-[0.3em]">Institutional Operation Audit</span>
          </div>
          <h1 className="text-5xl font-black uppercase tracking-tighter italic leading-none">
            Log <span className="text-indigo-500 text-stroke">History</span>
          </h1>
          <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground/50 max-w-xl leading-relaxed">
            High-fidelity ledger of situational academy operations. Audit chronological operation nodes and verify administrative handshakes in real-time.
          </p>
        </div>

        <div className="flex items-center gap-3">
           <Button className="h-14 px-8 rounded-2xl bg-muted/50 border border-border text-foreground font-black uppercase tracking-widest hover:bg-muted transition-all gap-2">
              <Download className="h-4 w-4" /> Export Audit Log
           </Button>
        </div>
      </div>

      {/* Audit Control Bar */}
      <div className="flex flex-col md:flex-row items-center gap-3">
         <div className="relative flex-1 w-full">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/40" />
            <Input 
              placeholder="Filter by Operation ID, Message, or Personnel..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-14 pl-12 bg-muted/50 border-border rounded-2xl text-[11px] font-bold uppercase tracking-widest focus:ring-indigo-500/20 focus:border-indigo-500/50 transition-all"
            />
         </div>
         <Button className="h-14 px-8 rounded-2xl bg-muted/50 border border-border text-foreground font-black uppercase tracking-widest hover:bg-muted transition-all gap-2">
            <Filter className="h-4 w-4 text-indigo-500" /> Filter Node
         </Button>
      </div>

      {/* Chronological Ledger */}
      <div className="grid grid-cols-1 gap-4">
        {isLoading ? (
          Array(6).fill(0).map((_, i) => (
            <div key={i} className="h-20 bg-muted/50 rounded-2xl animate-pulse" />
          ))
        ) : auditLogs.length === 0 ? (
          <div className="py-40 text-center border-2 border-dashed border-border/50 rounded-[3rem] opacity-20">
             <Database className="h-16 w-16 mx-auto mb-6" />
             <p className="text-[14px] font-black uppercase tracking-widest">No operation nodes detected in the chronological ledger</p>
          </div>
        ) : (
          auditLogs.map((log: any, idx: number) => (
            <Card key={log.id} className="bg-card border-border/50 rounded-[1.5rem] p-6 hover:border-indigo-500/20 transition-all group relative overflow-hidden">
               <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="flex items-start gap-5">
                     <div className={cn(
                       "h-10 w-10 rounded-xl flex items-center justify-center border shrink-0",
                       getSeverityStyles(log.severity)
                     )}>
                        <Activity className="h-5 w-5" />
                     </div>
                     <div className="space-y-1">
                        <div className="flex items-center gap-3">
                           <span className="text-[10px] font-black uppercase tracking-widest text-indigo-500">{log.type}</span>
                           <div className="h-1 w-1 rounded-full bg-muted" />
                           <span className="text-[9px] font-bold text-muted-foreground/40">{format(new Date(log.timestamp), 'HH:mm:ss:SSS')}</span>
                        </div>
                        <p className="text-[12px] font-bold text-white/70 tracking-tight leading-relaxed">
                           {log.message}
                        </p>
                     </div>
                  </div>

                  <div className="flex items-center justify-between md:justify-end gap-6 pt-4 md:pt-0 border-t md:border-t-0 border-border/50">
                     <div className="flex flex-col items-end">
                        <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/20">System Actor</span>
                        <span className="text-[10px] font-black uppercase text-muted-foreground/50 tracking-widest">{log.actor}</span>
                     </div>
                     <Badge variant="outline" className="text-[8px] font-black uppercase tracking-widest border-border/50 bg-muted/50">
                        Audit Complete
                     </Badge>
                     <Button variant="ghost" size="icon" className="h-10 w-10 rounded-lg hover:bg-muted/50">
                        <ArrowRight className="h-4 w-4 opacity-20 group-hover:opacity-100 transition-opacity" />
                     </Button>
                  </div>
               </div>
               
               {/* Timeline Node Connector */}
               {idx !== auditLogs.length - 1 && (
                 <div className="absolute bottom-[-16px] left-[35px] w-px h-8 bg-gradient-to-b from-white/10 to-transparent z-0 hidden md:block" />
               )}
            </Card>
          ))
        )}
      </div>

      {/* Audit Stats HUD */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-10">
         {[
           { label: 'System Health', value: '99.98%', icon: Zap, color: 'emerald' },
           { label: 'Audit Integrity', value: 'Absolute', icon: ShieldCheck, color: 'blue' },
           { label: 'Retention Flux', value: '30 Days', icon: Clock, color: 'amber' }
         ].map((hud, idx) => (
           <Card key={idx} className="bg-muted/30 border-border/50 rounded-2xl p-6 flex items-center justify-between">
              <div className="space-y-1">
                 <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/40">{hud.label}</span>
                 <h4 className="text-xl font-black italic tracking-tighter text-foreground">{hud.value}</h4>
              </div>
              <hud.icon className={cn("h-8 w-8 opacity-10", `text-${hud.color}-500`)} />
           </Card>
         ))}
      </div>
    </div>
  );
}
