'use client';

import { useState } from 'react';
import { LiveClass } from '@/types/live-class';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Edit2, 
  Search, 
  Trash2, 
  Video, 
  CheckCircle, 
  Clock, 
  XSquare,
  ExternalLink,
  Users
} from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';

interface LiveClassManagementProps {
  sessions: LiveClass[];
  isLoading: boolean;
  onEdit: (session: LiveClass) => void;
  onDelete?: (id: string) => void;
  onViewAttendance: (id: string) => void;
}

export function LiveClassManagement({ 
  sessions, 
  isLoading, 
  onEdit, 
  onDelete,
  onViewAttendance
}: LiveClassManagementProps) {
  const [searchTerm, setSearchTerm] = useState('');

  const filtered = sessions.filter((s) => 
    s.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.batch?.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'live':
        return <Badge className="bg-red-500/10 text-red-500 border-red-500/20 animate-pulse">LIVE NOW</Badge>;
      case 'completed':
        return <Badge className="bg-brand-500/10 text-brand-500 border-brand-500/20">COMPLETED</Badge>;
      case 'cancelled':
        return <Badge className="bg-muted/50 text-muted-foreground border-border">CANCELLED</Badge>;
      default:
        return <Badge className="bg-blue-500/10 text-blue-500 border-blue-500/20">SCHEDULED</Badge>;
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 max-w-sm">
        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search sessions or cohorts..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 h-11 bg-background rounded-xl border-border focus-visible:border-brand-500/50"
          />
        </div>
      </div>

      <div className="rounded-[2rem] border border-border/50 bg-card overflow-hidden shadow-2xl">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow className="border-border/50 hover:bg-transparent">
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-brand-500 h-12">Session Identifier</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-brand-500 h-12">Temporal Metrics</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-brand-500 h-12">Status Sync</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-brand-500 h-12 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i} className="border-border/50">
                  <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-20" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-16 ml-auto" /></TableCell>
                </TableRow>
              ))
            ) : filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="h-32 text-center text-xs font-black uppercase tracking-widest text-muted-foreground/50">
                   No sessions found in the academy theater.
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((s) => (
                <TableRow key={s._id} className="border-border/50 hover:bg-muted/50 transition-colors">
                  <TableCell>
                    <div className="flex items-center gap-3">
                       <div className="w-10 h-10 rounded-xl bg-muted/50 flex items-center justify-center">
                          <Video className="h-5 w-5 text-brand-500" />
                       </div>
                       <div className="flex flex-col">
                          <span className="font-bold text-sm tracking-tight">{s.title}</span>
                          <span className="text-[10px] text-muted-foreground uppercase tracking-widest">{s.batch?.name} // {s.teacher?.user?.fullName}</span>
                       </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                       <span className="text-xs font-mono">{format(new Date(s.scheduledAt), 'MMM dd, HH:mm')}</span>
                       <span className="text-[9px] text-muted-foreground uppercase">{s.durationMinutes} Minutes Expected</span>
                    </div>
                  </TableCell>
                  <TableCell>
                     {getStatusBadge(s.status)}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                       {s.joinUrl && (
                         <Button 
                           variant="ghost" 
                           size="icon" 
                           className="h-8 w-8 hover:bg-blue-500/10 hover:text-blue-500"
                           asChild
                         >
                            <a href={s.joinUrl} target="_blank" rel="noopener noreferrer">
                               <ExternalLink className="h-4 w-4" />
                            </a>
                         </Button>
                       )}
                       <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => onViewAttendance(s._id)}
                        className="h-8 w-8 hover:bg-blue-500/10 hover:text-blue-500"
                        title="View Attendance Report"
                      >
                        <Users className="h-4 w-4" />
                      </Button>
                       <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => onEdit(s)}
                        className="h-8 w-8 hover:bg-brand-500/10 hover:text-brand-500"
                        title="Calibrate Session"
                      >
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      {onDelete && <Button
                        variant="ghost" 
                        size="icon" 
                        aria-label={`Delete ${s.title}`}
                        onClick={() => { if (window.confirm(`Delete "${s.title}"?`)) onDelete(s._id); }}
                        className="h-8 w-8 hover:bg-red-500/10 hover:text-red-500"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>}
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
