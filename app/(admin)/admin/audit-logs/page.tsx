'use client';

import { useAuditLogs } from '@/hooks/api/use-audit-logs';
import { 
  ShieldAlert, 
  Search, 
  Calendar, 
  User, 
  Activity,
  ArrowLeft,
  Loader2,
  FileText
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import Link from 'next/link';
import { useState } from 'react';

export default function AuditLogsPage() {
  const { allLogs, isAllLoading } = useAuditLogs();
  const [searchTerm, setSearchTerm] = useState('');

  const filteredLogs = allLogs.filter((log: any) => 
    log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
    log.resource.toLowerCase().includes(searchTerm.toLowerCase()) ||
    log.userId?.fullName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-4 md:p-10 space-y-8 animate-in fade-in duration-700">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
           <Link href="/admin/settings?tab=security">
             <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-emerald-500 gap-2 p-0 h-auto mb-4 font-bold uppercase tracking-widest text-[9px]">
               <ArrowLeft className="h-3 w-3" /> Back to Security Hub
             </Button>
           </Link>
           <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                 <ShieldAlert className="h-5 w-5 text-emerald-400" />
              </div>
              <h1 className="text-3xl font-black uppercase italic tracking-tighter leading-none">
                Audit <span className="text-emerald-500">Matrix</span>
              </h1>
           </div>
           <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/50 ml-12">Full Institutional Activity Registry</p>
        </div>

        <div className="relative w-full md:w-96 group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/40 group-focus-within:text-emerald-500 transition-colors" />
          <Input 
            placeholder="Search action, resource, or personnel..." 
            className="pl-12 h-12 bg-white/[0.02] border-white/5 rounded-xl text-xs font-bold tracking-wider focus:bg-white/[0.04]"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Stats / Status Bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         <Card className="rounded-[2rem] border-white/5 bg-[#0a0a0a]">
           <CardContent className="p-6 flex items-center gap-4">
              <div className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-500"><Activity className="h-5 w-5" /></div>
              <div>
                 <p className="text-[10px] font-black uppercase text-muted-foreground/40">Total Records</p>
                 <p className="text-xl font-black text-white">{allLogs.length}</p>
              </div>
           </CardContent>
         </Card>
         {/* More stats can go here */}
      </div>

      {/* Logs Table */}
      <Card className="rounded-[2.5rem] border-white/5 bg-[#0a0a0a] overflow-hidden shadow-2xl">
         <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
               <thead>
                  <tr className="border-b border-white/5 bg-white/[0.01]">
                     <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-muted-foreground/40">Timestamp</th>
                     <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-muted-foreground/40">Personnel</th>
                     <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-muted-foreground/40">Action Matrix</th>
                     <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-muted-foreground/40">Status</th>
                     <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-muted-foreground/40 text-right">Reference</th>
                  </tr>
               </thead>
               <tbody className="divide-y divide-white/5">
                  {isAllLoading ? (
                    <tr>
                      <td colSpan={5} className="p-20 text-center">
                        <Loader2 className="h-8 w-8 animate-spin text-emerald-500 mx-auto mb-4" />
                        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-emerald-500/40">Accessing Historical Records...</p>
                      </td>
                    </tr>
                  ) : filteredLogs.map((log: any) => (
                    <tr key={log._id} className="group hover:bg-white/[0.01] transition-colors">
                       <td className="px-8 py-5 whitespace-nowrap">
                          <div className="flex flex-col">
                             <span className="text-[11px] font-black text-white">{format(new Date(log.createdAt), 'MMM dd, yyyy')}</span>
                             <span className="text-[9px] font-bold text-muted-foreground/40">{format(new Date(log.createdAt), 'HH:mm:ss.SSS')}</span>
                          </div>
                       </td>
                       <td className="px-8 py-5">
                          <div className="flex items-center gap-3">
                             <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center border border-white/10">
                                <User className="h-4 w-4 text-muted-foreground/40" />
                             </div>
                             <div className="flex flex-col min-w-0">
                                <span className="text-[11px] font-black text-white truncate">{log.userId?.fullName || 'SYSTEM'}</span>
                                <span className="text-[9px] font-bold text-muted-foreground/30 uppercase truncate">{log.userId?.role || 'CORE'}</span>
                             </div>
                          </div>
                       </td>
                       <td className="px-8 py-5">
                          <div className="flex flex-col">
                             <div className="flex items-center gap-2">
                                <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 text-[9px] font-black uppercase">{log.action}</Badge>
                                <span className="text-[10px] font-bold text-muted-foreground/60 uppercase">{log.resource}</span>
                             </div>
                             {log.resourceId && <span className="text-[8px] font-mono text-muted-foreground/20 mt-1 uppercase">ID: {log.resourceId}</span>}
                          </div>
                       </td>
                       <td className="px-8 py-5">
                          <Badge variant={log.status === 'SUCCESS' ? 'default' : 'destructive'} className={`text-[8px] font-black uppercase h-5 ${log.status === 'SUCCESS' ? 'bg-emerald-500 text-black' : ''}`}>
                             {log.status}
                          </Badge>
                       </td>
                       <td className="px-8 py-5 text-right">
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground/20 hover:text-emerald-500">
                             <FileText className="h-4 w-4" />
                          </Button>
                       </td>
                    </tr>
                  ))}
               </tbody>
            </table>
         </div>
         {!isAllLoading && filteredLogs.length === 0 && (
           <div className="p-20 text-center border-t border-white/5">
             <p className="text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground/20">No matching activities found in the matrix.</p>
           </div>
         )}
      </Card>
    </div>
  );
}
