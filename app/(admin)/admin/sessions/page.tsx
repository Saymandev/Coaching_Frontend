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
  Search
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatDistanceToNow } from 'date-fns';
import Link from 'next/link';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { MatrixFilter, FilterField } from '@/components/admin/matrix-filter';

export default function ActiveSessionsPage() {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const { sessions, isLoading, terminateSession, isTerminating } = useActiveSessions();

  const handleTerminate = (userId: string, name: string) => {
    if (confirm(`Are you sure you want to terminate session for ${name}? They will be forced to log in again.`)) {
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
             <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-emerald-500 gap-2 p-0 h-auto mb-4 font-bold uppercase tracking-widest text-[9px]">
               <ArrowLeft className="h-3 w-3" /> Back to Security Hub
             </Button>
           </Link>
           <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                 <Activity className="h-5 w-5 text-emerald-400 animate-pulse" />
              </div>
              <h1 className="text-3xl font-black uppercase italic tracking-tighter leading-none">
                Live <span className="text-emerald-500">Surveillance</span>
              </h1>
           </div>
           <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/50 ml-12">Real-time Institutional Session Matrix</p>
        </div>

        <div className="w-full md:w-[500px]">
           <MatrixFilter 
            onSearch={setSearchTerm}
            onFilterChange={() => {}}
            onClear={() => setSearchTerm('')}
            filters={[]} // Simple search for now
            currentValues={{}}
            placeholder="Search active personnel..."
            searchValue={searchTerm}
           />
        </div>
      </div>

      {/* Grid of Sessions */}
      {isLoading ? (
        <div className="p-20 text-center">
          <Loader2 className="h-12 w-12 animate-spin text-emerald-500 mx-auto mb-4 opacity-20" />
          <p className="text-[10px] font-black uppercase tracking-[0.4em] text-emerald-500/40">Synchronizing Live Feed...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSessions.map((session: any) => (
            <Card key={session._id} className="rounded-[2rem] border-white/5 bg-[#0a0a0a] overflow-hidden group hover:border-emerald-500/20 transition-all duration-500">
              <CardContent className="p-8 space-y-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center border border-white/10 relative">
                       {session.avatarUrl ? (
                         <img src={session.avatarUrl} alt="" className="w-full h-full object-cover rounded-2xl" />
                       ) : (
                         <UserIcon className="h-6 w-6 text-muted-foreground/20" />
                       )}
                       <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-4 border-[#0a0a0a]" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-sm font-black text-white">{session.fullName}</span>
                      <Badge className="w-fit mt-1 bg-emerald-500/10 text-emerald-500 border-emerald-500/20 text-[8px] font-black uppercase tracking-widest h-5">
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

                <div className="space-y-4 pt-4 border-t border-white/5">
                   <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest">
                      <div className="flex items-center gap-2 text-muted-foreground/40">
                         <Clock className="h-3 w-3" /> Last Activity
                      </div>
                      <span className="text-white">{formatDistanceToNow(new Date(session.lastActivity))} ago</span>
                   </div>
                   <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest">
                      <div className="flex items-center gap-2 text-muted-foreground/40">
                         <Globe className="h-3 w-3" /> Identity Matrix
                      </div>
                      <span className="text-white truncate max-w-[150px]">{session.email}</span>
                   </div>
                </div>

                <div className="pt-2">
                   <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500 w-full animate-pulse opacity-20" />
                   </div>
                </div>
              </CardContent>
            </Card>
          ))}

          {filteredSessions.length === 0 && (
            <div className="col-span-full p-20 text-center border border-dashed border-white/5 rounded-[3rem]">
               <ShieldAlert className="h-12 w-12 text-muted-foreground/10 mx-auto mb-4" />
               <p className="text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground/20">No active sessions detected in this sector.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
