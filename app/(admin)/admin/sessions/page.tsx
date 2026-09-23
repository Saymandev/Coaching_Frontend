'use client';

import { useActiveSessions } from '@/hooks/api/use-active-sessions';
import { 
  Users, 
  Activity, 
  ShieldAlert, 
  XCircle, 
  ArrowLeft,
  Loader2,
  Clock,
  Globe,
  User as UserIcon,
  Search,
  LayoutGrid,
  List
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { formatDistanceToNow } from 'date-fns';
import Link from 'next/link';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { MatrixFilter, FilterField } from '@/components/admin/matrix-filter';

export default function ActiveSessionsPage() {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  type DateRangePreset = 'live' | 'yesterday' | '3days';
  const [timeRange, setTimeRange] = useState<DateRangePreset>('live');

  let dateRangeParams = undefined;
  if (timeRange === 'yesterday') {
    const start = new Date();
    start.setDate(start.getDate() - 1);
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setHours(23, 59, 59, 999);
    dateRangeParams = { startDate: start, endDate: end };
  } else if (timeRange === '3days') {
    const start = new Date();
    start.setDate(start.getDate() - 3);
    dateRangeParams = { startDate: start, endDate: new Date() };
  }

  const { sessions, isLoading, terminateSession, isTerminating } = useActiveSessions(dateRangeParams);

  const handleTerminate = (userId: string, name: string) => {
    if (confirm(`Are you sure you want to LOGOUT for ${name}? They will be forced to log in again.`)) {
      terminateSession(userId, {
        onSuccess: () => {
          toast({
            title: "Session Terminated",
            description: `The communication link for ${name} has been severed.`,
          });
        }
      });
    }
  };

  const filteredSessions = sessions.filter((s: any) => 
    s.fullName.toLowerCase().includes(searchTerm.toLowerCase()) || 
    s.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.role.toLowerCase().includes(searchTerm.toLowerCase())
  );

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
                 <Activity className="h-5 w-5 text-brand-400 animate-pulse" />
              </div>
              <h1 className="text-3xl font-black uppercase italic tracking-tighter leading-none">
                Live <span className="text-brand-500">Surveillance</span>
              </h1>
           </div>
           <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/50 ml-12">Real-time Institutional Session Matrix</p>
        </div>

        <div className="w-full md:w-[600px] flex items-center gap-4">
           <div className="flex-1">
             <MatrixFilter 
              onSearch={setSearchTerm}
              onFilterChange={() => {}}
              onClear={() => setSearchTerm('')}
              filters={[]} // Simple search for now
              currentValues={{}}
              placeholder="Search active STUDENT..."
              searchValue={searchTerm}
             />
           </div>
           <div className="flex items-center gap-1 bg-muted/30 border border-border/50 rounded-xl p-1 shrink-0">
             <Button
               variant={timeRange === 'live' ? 'default' : 'ghost'}
               size="sm"
               className={`h-8 px-3 rounded-lg text-[10px] font-black tracking-widest uppercase ${timeRange === 'live' ? 'bg-brand-500 text-black' : 'text-muted-foreground hover:text-brand-500'}`}
               onClick={() => setTimeRange('live')}
             >
               Live
             </Button>
             <Button
               variant={timeRange === 'yesterday' ? 'default' : 'ghost'}
               size="sm"
               className={`h-8 px-3 rounded-lg text-[10px] font-black tracking-widest uppercase ${timeRange === 'yesterday' ? 'bg-brand-500 text-black' : 'text-muted-foreground hover:text-brand-500'}`}
               onClick={() => setTimeRange('yesterday')}
             >
               Yesterday
             </Button>
             <Button
               variant={timeRange === '3days' ? 'default' : 'ghost'}
               size="sm"
               className={`h-8 px-3 rounded-lg text-[10px] font-black tracking-widest uppercase ${timeRange === '3days' ? 'bg-brand-500 text-black' : 'text-muted-foreground hover:text-brand-500'}`}
               onClick={() => setTimeRange('3days')}
             >
               Last 3 Days
             </Button>
           </div>
           <div className="flex items-center gap-1 bg-muted/30 border border-border/50 rounded-xl p-1 shrink-0">
             <Button
               variant={viewMode === 'grid' ? 'default' : 'ghost'}
               size="icon"
               className={`h-8 w-8 rounded-lg ${viewMode === 'grid' ? 'bg-brand-500 text-black' : 'text-muted-foreground hover:text-brand-500'}`}
               onClick={() => setViewMode('grid')}
             >
               <LayoutGrid className="h-4 w-4" />
             </Button>
             <Button
               variant={viewMode === 'table' ? 'default' : 'ghost'}
               size="icon"
               className={`h-8 w-8 rounded-lg ${viewMode === 'table' ? 'bg-brand-500 text-black' : 'text-muted-foreground hover:text-brand-500'}`}
               onClick={() => setViewMode('table')}
             >
               <List className="h-4 w-4" />
             </Button>
           </div>
        </div>
      </div>

      {/* Grid of Sessions */}
      {isLoading ? (
        <div className="p-20 text-center">
          <Loader2 className="h-12 w-12 animate-spin text-brand-500 mx-auto mb-4 opacity-20" />
          <p className="text-[10px] font-black uppercase tracking-[0.4em] text-brand-500/40">Synchronizing Session Feed...</p>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSessions.map((session: any) => (
            <Card key={session._id} className="rounded-[2rem] border-border/50 bg-card overflow-hidden group hover:border-brand-500/20 transition-all duration-500">
              <CardContent className="p-8 space-y-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-muted/50 flex items-center justify-center border border-border relative">
                       {session.avatarUrl ? (
                         <img src={session.avatarUrl} alt="" className="w-full h-full object-cover rounded-2xl" />
                       ) : (
                         <UserIcon className="h-6 w-6 text-muted-foreground/20" />
                       )}
                       {session.currentSessionId && timeRange === 'live' && (
                         <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-brand-500 border-4 border-[#0a0a0a]" />
                       )}
                    </div>
                    <div className="flex flex-col">
                      <span className="text-sm font-black text-foreground">{session.fullName}</span>
                      <Badge className="w-fit mt-1 bg-brand-500/10 text-brand-500 border-brand-500/20 text-[8px] font-black uppercase tracking-widest h-5">
                        {session.role}
                      </Badge>
                    </div>
                  </div>
                  
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    onClick={() => handleTerminate(session._id, session.fullName)}
                    className="h-10 w-10 text-muted-foreground/20 hover:text-red-500 hover:bg-red-500/5 transition-all"
                  >
                    <XCircle className="h-5 w-5" />
                  </Button>
                </div>

                <div className="space-y-4 pt-4 border-t border-border/50">
                   <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest">
                      <div className="flex items-center gap-2 text-muted-foreground/40">
                         <Clock className="h-3 w-3" /> Last Activity
                      </div>
                      <span className="text-foreground">{formatDistanceToNow(new Date(session.lastActivity))} ago</span>
                   </div>
                   <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest">
                      <div className="flex items-center gap-2 text-muted-foreground/40">
                         <Globe className="h-3 w-3" /> Identity Matrix
                      </div>
                      <span className="text-foreground truncate max-w-[150px]">{session.email}</span>
                   </div>
                </div>

                <div className="pt-2">
                   <div className="h-1 w-full bg-muted/50 rounded-full overflow-hidden">
                      <div className="h-full bg-brand-500 w-full animate-pulse opacity-20" />
                   </div>
                </div>
              </CardContent>
            </Card>
          ))}

          {filteredSessions.length === 0 && (
            <div className="col-span-full p-20 text-center border border-dashed border-border/50 rounded-[3rem]">
               <ShieldAlert className="h-12 w-12 text-muted-foreground/10 mx-auto mb-4" />
               <p className="text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground/20">No active sessions detected in this BATCH.</p>
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-[2rem] border border-border/50 bg-card overflow-hidden shadow-2xl">
          <div className="overflow-x-auto scrollbar-thin scrollbar-track-transparent scrollbar-thumb-white/5">
            <Table className="min-w-[800px]">
              <TableHeader>
                <TableRow className="border-border/50 bg-muted/30">
                  <TableHead className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-muted-foreground/40">STUDENT</TableHead>
                  <TableHead className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-muted-foreground/40">Role</TableHead>
                  <TableHead className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-muted-foreground/40">Identity Matrix</TableHead>
                  <TableHead className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-muted-foreground/40">Last Activity</TableHead>
                  <TableHead className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-muted-foreground/40 text-right">Terminate</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-white/5">
                {filteredSessions.map((session: any) => (
                  <TableRow key={session._id} className="border-border/50 hover:bg-muted/30 transition-colors h-20">
                    <TableCell className="px-8 py-5">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-muted/50 flex items-center justify-center border border-border relative">
                           {session.avatarUrl ? (
                             <img src={session.avatarUrl} alt="" className="w-full h-full object-cover rounded-xl" />
                           ) : (
                             <UserIcon className="h-5 w-5 text-muted-foreground/20" />
                           )}
                           {session.currentSessionId && timeRange === 'live' && (
                             <div className="absolute -bottom-1 -right-1 w-3 h-3 rounded-full bg-brand-500 border-2 border-[#0a0a0a]" />
                           )}
                        </div>
                        <span className="text-sm font-black text-foreground">{session.fullName}</span>
                      </div>
                    </TableCell>
                    <TableCell className="px-8 py-5">
                      <Badge className="bg-brand-500/10 text-brand-500 border-brand-500/20 text-[9px] font-black uppercase tracking-widest">
                        {session.role}
                      </Badge>
                    </TableCell>
                    <TableCell className="px-8 py-5">
                      <span className="text-xs font-bold text-muted-foreground">{session.email}</span>
                    </TableCell>
                    <TableCell className="px-8 py-5">
                      <div className="flex flex-col">
                        <span className="text-[11px] font-black text-foreground">{formatDistanceToNow(new Date(session.lastActivity))} ago</span>
                        {session.currentSessionId && timeRange === 'live' && (
                          <div className="h-1 w-20 bg-muted/50 rounded-full overflow-hidden mt-2">
                             <div className="h-full bg-brand-500 w-full animate-pulse opacity-40" />
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="px-8 py-5 text-right">
                      {timeRange === 'live' && (
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => handleTerminate(session._id, session.fullName)}
                          className="h-10 w-10 text-muted-foreground/40 hover:text-red-500 hover:bg-red-500/10 transition-all rounded-xl"
                        >
                          <XCircle className="h-5 w-5" />
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
                {filteredSessions.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="p-20 text-center border-border/50">
                       <ShieldAlert className="h-12 w-12 text-muted-foreground/10 mx-auto mb-4" />
                       <p className="text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground/20">No active sessions detected.</p>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      )}
    </div>
  );
}
