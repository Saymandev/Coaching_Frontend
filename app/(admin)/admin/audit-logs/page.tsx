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
  FileText,
  Trash2,
  ChevronDown
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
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

  const { allLogs, isAllLoading, deleteLogs, isDeleting } = useAuditLogs(filters);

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
             <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-brand-500 gap-2 p-0 h-auto mb-4 font-bold uppercase tracking-widest text-[9px]">
               <ArrowLeft className="h-3 w-3" /> Back to Security Hub
             </Button>
           </Link>
           <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-brand-500/10 border border-brand-500/20">
                 <ShieldAlert className="h-5 w-5 text-brand-400" />
              </div>
              <h1 className="text-3xl font-black uppercase italic tracking-tighter leading-none">
                Audit <span className="text-brand-500">Matrix</span>
              </h1>
           </div>
           <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/50 ml-12">Full Institutional Activity Registry</p>
        </div>

        <div className="w-full md:w-[600px] flex items-center gap-4">
          <div className="flex-1">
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
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="destructive" className="h-10 px-4 rounded-xl font-bold tracking-widest uppercase text-[10px] gap-2 shadow-lg hover:shadow-red-500/20 transition-all border border-red-500/50" disabled={isDeleting}>
                {isDeleting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                Purge Logs
                <ChevronDown className="h-3.5 w-3.5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48 bg-card border-border/50 rounded-xl shadow-2xl p-1">
              <DropdownMenuItem 
                onClick={() => deleteLogs('7days')}
                className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground hover:text-red-500 hover:bg-red-500/10 cursor-pointer rounded-lg p-2.5"
              >
                Older than 7 Days
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={() => deleteLogs('30days')}
                className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground hover:text-red-500 hover:bg-red-500/10 cursor-pointer rounded-lg p-2.5"
              >
                Older than 30 Days
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={() => deleteLogs('all')}
                className="text-[10px] font-black uppercase tracking-widest text-red-500 hover:bg-red-500 hover:text-white cursor-pointer rounded-lg p-2.5 mt-1"
              >
                Purge All Logs
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Stats / Status Bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         <Card className="rounded-[2rem] border-border/50 bg-card">
           <CardContent className="p-6 flex items-center gap-4">
              <div className="p-3 rounded-2xl bg-brand-500/10 text-brand-500"><Activity className="h-5 w-5" /></div>
              <div>
                 <p className="text-[10px] font-black uppercase text-muted-foreground/40">Total Records Found</p>
                 <p className="text-xl font-black text-foreground">{meta.total}</p>
              </div>
           </CardContent>
         </Card>
      </div>

      {/* Logs Table */}
      <Card className="rounded-[2.5rem] border-border/50 bg-card overflow-hidden shadow-2xl">
         <div className="overflow-x-auto scrollbar-thin scrollbar-track-transparent scrollbar-thumb-white/5">
            <table className="w-full text-left border-collapse min-w-[800px]">
               <thead>
                  <tr className="border-b border-border/50 bg-muted/30">
                     <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-muted-foreground/40">Timestamp</th>
                     <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-muted-foreground/40">STUDENT</th>
                     <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-muted-foreground/40">Action Matrix</th>
                     <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-muted-foreground/40">Status</th>
                     <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-muted-foreground/40 text-right">Reference</th>
                  </tr>
               </thead>
               <tbody className="divide-y divide-white/5">
                  {isAllLoading ? (
                    <tr>
                      <td colSpan={5} className="p-20 text-center">
                        <Loader2 className="h-8 w-8 animate-spin text-brand-500 mx-auto mb-4" />
                        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-brand-500/40">Accessing Historical Records...</p>
                      </td>
                    </tr>
                  ) : logs.map((log: any) => (
                    <tr key={log._id} className="group hover:bg-muted/30 transition-colors">
                       <td className="px-8 py-5 whitespace-nowrap">
                          <div className="flex flex-col">
                             <span className="text-[11px] font-black text-foreground">{format(new Date(log.createdAt), 'MMM dd, yyyy')}</span>
                             <span className="text-[9px] font-bold text-muted-foreground/40">{format(new Date(log.createdAt), 'HH:mm:ss.SSS')}</span>
                          </div>
                       </td>
                       <td className="px-8 py-5">
                          <div className="flex items-center gap-3">
                             <div className="w-8 h-8 rounded-lg bg-muted/50 flex items-center justify-center border border-border">
                                <User className="h-4 w-4 text-muted-foreground/40" />
                             </div>
                             <div className="flex flex-col min-w-0">
                                <span className="text-[11px] font-black text-foreground truncate">{log.userId?.fullName || 'SYSTEM'}</span>
                                <span className="text-[9px] font-bold text-muted-foreground/30 uppercase truncate">{log.userId?.role || 'CORE'}</span>
                             </div>
                          </div>
                       </td>
                       <td className="px-8 py-5">
                          <div className="flex flex-col">
                             <div className="flex items-center gap-2">
                                <Badge className="bg-brand-500/10 text-brand-500 border-brand-500/20 text-[9px] font-black uppercase">{log.action}</Badge>
                                <span className="text-[10px] font-bold text-muted-foreground/60 uppercase">{log.resource}</span>
                             </div>
                             {log.status === 'FAILURE' && typeof log.metadata?.error === 'string' && <p className="mt-1 max-w-[28rem] break-words text-xs text-red-600 dark:text-red-400">{log.metadata.statusCode ? String(log.metadata.statusCode) + ' · ' : ''}{log.metadata.error}</p>}
                             {log.resourceId && <span className="text-[8px] font-mono text-muted-foreground/20 mt-1 uppercase">ID: {log.resourceId}</span>}
                          </div>
                       </td>
                       <td className="px-8 py-5">
                          <Badge variant={log.status === 'SUCCESS' ? 'default' : 'destructive'} className={`text-[8px] font-black uppercase h-5 ${log.status === 'SUCCESS' ? 'bg-brand-500 text-black' : ''}`}>
                             {log.status}
                          </Badge>
                       </td>
                       <td className="px-8 py-5 text-right">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 text-muted-foreground/20 hover:text-brand-500 transition-colors"
                            aria-label="View audit log details"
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
         <div className="p-6 md:p-8 border-t border-border/50 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/40">
              Page {meta.page} of {meta.totalPages}
            </p>
            <div className="flex gap-2 w-full md:w-auto">
               <Button 
                variant="outline" 
                size="sm" 
                disabled={meta.page <= 1}
                onClick={() => handleFilterChange('page', meta.page - 1)}
                className="flex-1 md:flex-none h-10 px-6 rounded-xl border-border/50 bg-muted/50 text-[10px] font-black uppercase tracking-widest hover:bg-brand-500 hover:text-black transition-all"
               >
                 Previous
               </Button>
               <Button 
                variant="outline" 
                size="sm" 
                disabled={meta.page >= meta.totalPages}
                onClick={() => handleFilterChange('page', meta.page + 1)}
                className="flex-1 md:flex-none h-10 px-6 rounded-xl border-border/50 bg-muted/50 text-[10px] font-black uppercase tracking-widest hover:bg-brand-500 hover:text-black transition-all"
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
        <DialogContent className="max-w-3xl w-[95vw] rounded-[2rem] md:rounded-[2.5rem] bg-card border-border/50 p-6 md:p-10">
          <DialogHeader className="mb-6 md:mb-8 text-left">
             <div className="flex items-center gap-4 mb-2">
                <div className="p-2 md:p-3 rounded-xl md:rounded-2xl bg-brand-500/10 text-brand-500 shrink-0">
                   <Activity className="h-5 w-5 md:h-6 md:w-6" />
                </div>
                <div>
                   <DialogTitle className="text-xl md:text-2xl font-black uppercase italic tracking-tighter">Activity <span className="text-brand-500">Details</span></DialogTitle>
                   <DialogDescription className="text-[9px] md:text-[10px] font-bold uppercase tracking-widest">Deep inspection of institutional log entry</DialogDescription>
                </div>
             </div>
          </DialogHeader>

          {selectedLog && (
            <div className="space-y-6 md:space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
               <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
                  <div className="space-y-1">
                     <p className="text-[8px] md:text-[9px] font-black uppercase text-muted-foreground/40">Action</p>
                     <p className="text-[10px] md:text-xs font-black uppercase text-foreground truncate">{selectedLog.action}</p>
                  </div>
                  <div className="space-y-1">
                     <p className="text-[8px] md:text-[9px] font-black uppercase text-muted-foreground/40">Resource</p>
                     <p className="text-[10px] md:text-xs font-black uppercase text-foreground truncate">{selectedLog.resource}</p>
                  </div>
                  <div className="space-y-1">
                     <p className="text-[8px] md:text-[9px] font-black uppercase text-muted-foreground/40">STUDENT</p>
                     <p className="text-[10px] md:text-xs font-black uppercase text-foreground truncate">{selectedLog.userId?.fullName || 'SYSTEM'}</p>
                  </div>
                  <div className="space-y-1">
                     <p className="text-[8px] md:text-[9px] font-black uppercase text-muted-foreground/40">Timestamp</p>
                     <p className="text-[10px] md:text-xs font-black uppercase text-foreground truncate">{format(new Date(selectedLog.createdAt), 'HH:mm:ss.SSS')}</p>
                  </div>
               </div>

               {selectedLog.status === 'FAILURE' && <div role="alert" className="rounded-xl border border-destructive/30 bg-destructive/5 p-3 space-y-1"><p className="text-sm font-semibold">Failure reason {selectedLog.metadata?.statusCode ? '· HTTP '+String(selectedLog.metadata.statusCode) : ''}</p><p className="break-words text-sm">{typeof selectedLog.metadata?.error === 'string' ? selectedLog.metadata.error : 'No error message was recorded for this entry.'}</p>{selectedLog.metadata?.errorCode&&<p className="text-xs text-muted-foreground">Code: {String(selectedLog.metadata.errorCode)}</p>}{selectedLog.metadata?.path&&<p className="break-all text-xs text-muted-foreground">{String(selectedLog.metadata.path)}</p>}</div>}
               <div className="space-y-3">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-brand-500/60">Metadata Payload</Label>
                  <div className="p-4 md:p-6 rounded-2xl md:rounded-3xl bg-background border border-border/50 font-mono text-[9px] md:text-[10px] leading-relaxed text-brand-500/80 overflow-auto max-h-[250px] md:max-h-[350px] scrollbar-thin scrollbar-track-transparent scrollbar-thumb-brand-500/10">
                     <pre className="whitespace-pre-wrap break-words">{JSON.stringify(selectedLog.metadata, null, 2)}</pre>
                  </div>
               </div>
               
               <div className="flex justify-end pt-2 md:pt-4">
                  <Button onClick={() => setSelectedLog(null)} className="w-full md:w-auto h-11 md:h-12 px-8 rounded-xl bg-muted/50 hover:bg-muted text-foreground font-black uppercase tracking-widest transition-all">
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
