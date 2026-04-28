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
import { Label } from '@/components/ui/label';

import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription
} from '@/components/ui/dialog';

import { MatrixFilter, FilterField } from '@/components/admin/matrix-filter';

export default function AuditLogsPage() {
  const [filters, setFilters] = useState({
    page: 1,
    limit: 20,
    action: '',
    resource: '',
    startDate: '',
    endDate: ''
  });
  const [selectedLog, setSelectedLog] = useState<any>(null);

  const { allLogs, isAllLoading } = useAuditLogs(filters);

  const logs = allLogs?.items || [];
  const meta = {
    total: allLogs?.total || 0,
    page: allLogs?.page || 1,
    totalPages: allLogs?.totalPages || 1
  };

  const handleFilterChange = (key: string, value: any) => {
    setFilters(prev => ({ 
      ...prev, 
      [key]: value, 
      ...(key !== 'page' && { page: 1 }) 
    }));
  };

  const handleClearFilters = () => {
    setFilters({
      page: 1,
      limit: 50,
      action: '',
      resource: '',
      startDate: '',
      endDate: ''
    });
  };

  const filterConfig: FilterField[] = [
    {
      key: 'action',
      label: 'Action Type',
      type: 'select',
      options: [
        { label: 'LOGIN', value: 'LOGIN' },
        { label: 'LOGOUT', value: 'LOGOUT' },
        { label: 'CREATE', value: 'CREATE' },
        { label: 'UPDATE', value: 'UPDATE' },
        { label: 'DELETE', value: 'DELETE' },
      ]
    },
    {
      key: 'startDate',
      label: 'Temporal Start',
      type: 'date'
    },
    {
      key: 'endDate',
      label: 'Temporal End',
      type: 'date'
    }
  ];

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

        <div className="w-full md:w-[600px]">
          <MatrixFilter 
            onSearch={(val) => handleFilterChange('resource', val)}
            onFilterChange={handleFilterChange}
            onClear={handleClearFilters}
            filters={filterConfig}
            currentValues={filters}
            placeholder="Search by resource (User, Course...)"
            searchValue={filters.resource}
          />
        </div>
      </div>

      {/* Stats / Status Bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         <Card className="rounded-[2rem] border-white/5 bg-[#0a0a0a]">
           <CardContent className="p-6 flex items-center gap-4">
              <div className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-500"><Activity className="h-5 w-5" /></div>
              <div>
                 <p className="text-[10px] font-black uppercase text-muted-foreground/40">Total Records Found</p>
                 <p className="text-xl font-black text-white">{meta.total}</p>
              </div>
           </CardContent>
         </Card>
      </div>

      {/* Logs Table */}
      <Card className="rounded-[2.5rem] border-white/5 bg-[#0a0a0a] overflow-hidden shadow-2xl">
         <div className="overflow-x-auto scrollbar-thin scrollbar-track-transparent scrollbar-thumb-white/5">
            <table className="w-full text-left border-collapse min-w-[800px]">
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
                  ) : logs.map((log: any) => (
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
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 text-muted-foreground/20 hover:text-emerald-500 transition-colors"
                            onClick={() => setSelectedLog(log)}
                          >
                             <FileText className="h-4 w-4" />
                          </Button>
                       </td>
                    </tr>
                  ))}
               </tbody>
            </table>
         </div>

         {/* Pagination Controls */}
         <div className="p-6 md:p-8 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/40">
              Page {meta.page} of {meta.totalPages}
            </p>
            <div className="flex gap-2 w-full md:w-auto">
               <Button 
                variant="outline" 
                size="sm" 
                disabled={meta.page <= 1}
                onClick={() => handleFilterChange('page', meta.page - 1)}
                className="flex-1 md:flex-none h-10 px-6 rounded-xl border-white/5 bg-white/[0.02] text-[10px] font-black uppercase tracking-widest hover:bg-emerald-500 hover:text-black transition-all"
               >
                 Previous
               </Button>
               <Button 
                variant="outline" 
                size="sm" 
                disabled={meta.page >= meta.totalPages}
                onClick={() => handleFilterChange('page', meta.page + 1)}
                className="flex-1 md:flex-none h-10 px-6 rounded-xl border-white/5 bg-white/[0.02] text-[10px] font-black uppercase tracking-widest hover:bg-emerald-500 hover:text-black transition-all"
               >
                 Next
               </Button>
            </div>
         </div>

         {!isAllLoading && logs.length === 0 && (
           <div className="p-20 text-center">
             <p className="text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground/20">No matching activities found in the matrix.</p>
           </div>
         )}
      </Card>

      {/* Log Details Modal */}
      <Dialog open={!!selectedLog} onOpenChange={() => setSelectedLog(null)}>
        <DialogContent className="max-w-3xl w-[95vw] rounded-[2rem] md:rounded-[2.5rem] bg-[#0a0a0a] border-white/5 p-6 md:p-10">
          <DialogHeader className="mb-6 md:mb-8 text-left">
             <div className="flex items-center gap-4 mb-2">
                <div className="p-2 md:p-3 rounded-xl md:rounded-2xl bg-emerald-500/10 text-emerald-500 shrink-0">
                   <Activity className="h-5 w-5 md:h-6 md:w-6" />
                </div>
                <div>
                   <DialogTitle className="text-xl md:text-2xl font-black uppercase italic tracking-tighter">Activity <span className="text-emerald-500">Details</span></DialogTitle>
                   <DialogDescription className="text-[9px] md:text-[10px] font-bold uppercase tracking-widest">Deep inspection of institutional log entry</DialogDescription>
                </div>
             </div>
          </DialogHeader>

          {selectedLog && (
            <div className="space-y-6 md:space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
               <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
                  <div className="space-y-1">
                     <p className="text-[8px] md:text-[9px] font-black uppercase text-muted-foreground/40">Action</p>
                     <p className="text-[10px] md:text-xs font-black uppercase text-white truncate">{selectedLog.action}</p>
                  </div>
                  <div className="space-y-1">
                     <p className="text-[8px] md:text-[9px] font-black uppercase text-muted-foreground/40">Resource</p>
                     <p className="text-[10px] md:text-xs font-black uppercase text-white truncate">{selectedLog.resource}</p>
                  </div>
                  <div className="space-y-1">
                     <p className="text-[8px] md:text-[9px] font-black uppercase text-muted-foreground/40">Personnel</p>
                     <p className="text-[10px] md:text-xs font-black uppercase text-white truncate">{selectedLog.userId?.fullName || 'SYSTEM'}</p>
                  </div>
                  <div className="space-y-1">
                     <p className="text-[8px] md:text-[9px] font-black uppercase text-muted-foreground/40">Timestamp</p>
                     <p className="text-[10px] md:text-xs font-black uppercase text-white truncate">{format(new Date(selectedLog.createdAt), 'HH:mm:ss.SSS')}</p>
                  </div>
               </div>

               <div className="space-y-3">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-emerald-500/60">Metadata Payload</Label>
                  <div className="p-4 md:p-6 rounded-2xl md:rounded-3xl bg-black border border-white/5 font-mono text-[9px] md:text-[10px] leading-relaxed text-emerald-500/80 overflow-auto max-h-[250px] md:max-h-[350px] scrollbar-thin scrollbar-track-transparent scrollbar-thumb-emerald-500/10">
                     <pre className="whitespace-pre-wrap break-words">{JSON.stringify(selectedLog.metadata, null, 2)}</pre>
                  </div>
               </div>
               
               <div className="flex justify-end pt-2 md:pt-4">
                  <Button onClick={() => setSelectedLog(null)} className="w-full md:w-auto h-11 md:h-12 px-8 rounded-xl bg-white/5 hover:bg-white/10 text-white font-black uppercase tracking-widest transition-all">
                     Close Record
                  </Button>
               </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
