'use client';

import { useEffect, useState } from 'react';
import { LiveClassService } from '@/services/live-class-service';
import { LiveClassAttendance } from '@/types/live-class';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogDescription
} from '@/components/ui/dialog';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Loader2, UserCheck, UserX, Activity } from 'lucide-react';

interface LiveClassAttendanceProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  liveClassId: string | null;
}

export function LiveAttendanceReport({ open, onOpenChange, liveClassId }: LiveClassAttendanceProps) {
  const [attendance, setAttendance] = useState<LiveClassAttendance[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (open && liveClassId) {
      const fetchReport = async () => {
        setIsLoading(true);
        try {
          const data = await LiveClassService.getAttendanceReport(liveClassId);
          setAttendance(data);
        } catch (error) {
          console.error("Failed to fetch attendance report", error);
        } finally {
          setIsLoading(false);
        }
      };
      fetchReport();
    }
  }, [open, liveClassId]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-4xl border-white/5 bg-[#0a0a0a] shadow-2xl p-0 overflow-hidden rounded-[2rem]">
        <DialogHeader className="p-8 pb-4">
          <DialogTitle className="text-3xl font-black uppercase italic tracking-tighter flex items-center gap-3">
             <Activity className="h-6 w-6 text-emerald-500" />
             Academy <span className="text-emerald-500">Theater Attendance</span>
          </DialogTitle>
          <DialogDescription className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60">
             Analyzing residency minutes and engagement metrics for this specific broadcast session.
          </DialogDescription>
        </DialogHeader>

        <div className="px-8 pb-8 max-h-[70vh] overflow-y-auto no-scrollbar">
           {isLoading ? (
             <div className="h-64 flex items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-emerald-500/20" />
             </div>
           ) : attendance.length === 0 ? (
             <div className="h-64 flex flex-col items-center justify-center text-muted-foreground/40 gap-4">
                <UserX className="h-12 w-12" />
                <span className="text-[10px] font-black uppercase tracking-[0.3em]">No telemetry data available for this node.</span>
             </div>
           ) : (
             <Table>
               <TableHeader className="bg-white/[0.02]">
                 <TableRow className="border-white/5 hover:bg-transparent">
                   <TableHead className="text-[10px] font-black uppercase tracking-widest text-muted-foreground h-12">Personnel Candidate</TableHead>
                   <TableHead className="text-[10px] font-black uppercase tracking-widest text-muted-foreground h-12 text-center">Status</TableHead>
                   <TableHead className="text-[10px] font-black uppercase tracking-widest text-muted-foreground h-12 text-center">Residency (Min)</TableHead>
                   <TableHead className="text-[10px] font-black uppercase tracking-widest text-muted-foreground h-12 text-right">Engagement Points</TableHead>
                 </TableRow>
               </TableHeader>
               <TableBody>
                  {attendance.map((record) => (
                    <TableRow key={record._id} className="border-white/5 hover:bg-white/[0.02] transition-colors">
                      <TableCell>
                        <div className="flex flex-col">
                           <span className="font-black text-xs uppercase tracking-tight">{record.student?.user?.fullName}</span>
                           <span className="text-[9px] text-muted-foreground uppercase tracking-widest">{record.student?.user?.email}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                         {record.status === 'present' ? (
                           <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20">
                              <UserCheck className="mr-1 h-3 w-3" /> PRESENT
                           </Badge>
                         ) : (
                           <Badge className="bg-red-500/10 text-red-500 border-red-500/20">
                              <UserX className="mr-1 h-3 w-3" /> ABSENT
                           </Badge>
                         )}
                      </TableCell>
                      <TableCell className="text-center font-mono text-xs">
                         {record.residencyMinutes}
                      </TableCell>
                      <TableCell className="text-right">
                         <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">
                            <Activity className="h-3 w-3" />
                            <span className="font-black text-[10px]">{record.engagementPoints} XP</span>
                         </div>
                      </TableCell>
                    </TableRow>
                  ))}
               </TableBody>
             </Table>
           )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
