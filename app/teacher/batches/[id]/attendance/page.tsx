'use client';

import { useParams } from 'next/navigation';
import { 
  Clock, 
  Search, 
  CheckCircle2, 
  XCircle, 
  ChevronRight,
  ShieldCheck,
  Calendar,
  Filter,
  Save,
  ArrowLeft
} from 'lucide-react';
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api-client';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useState } from 'react';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';

export default function BatchAttendancePage() {
  const { id } = useParams();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [searchTerm, setSearchTerm] = useState('');
  const [attendanceRecords, setAttendanceRecords] = useState<Record<string, 'present' | 'absent'>>({});

  // Fetch Batch Details
  const { data: batch, isLoading: isBatchLoading } = useQuery({
    queryKey: ['batch', id],
    queryFn: async () => {
      const { data } = await api.get(`/batch/${id}`);
      return data;
    },
    enabled: !!id
  });

  // Fetch Students for this batch
  const { data: students = [], isLoading: isStudentsLoading } = useQuery({
    queryKey: ['batch-students', id],
    queryFn: async () => {
      const { data } = await api.get('/student', { params: { batchId: id } });
      // Handle both paginated { data: [...] } and plain array responses
      return Array.isArray(data) ? data : (data?.data || []);
    },
    enabled: !!id
  });

  // Fetch existing attendance for this date
  const { data: existingAttendance = [], isLoading: isAttendanceLoading } = useQuery({
    queryKey: ['batch-attendance', id, format(selectedDate, 'yyyy-MM-dd')],
    queryFn: async () => {
      const { data } = await api.get(`/attendance/batch/${id}`, { 
        params: { date: format(selectedDate, 'yyyy-MM-dd') } 
      });
      return data;
    },
    enabled: !!id,
  });

  // Sync existing attendance to local state
  useState(() => {
    if (existingAttendance.length > 0) {
      const records: any = {};
      existingAttendance.forEach((rec: any) => {
        records[rec.student._id] = rec.status;
      });
      setAttendanceRecords(records);
    }
  });

  const markAttendance = useMutation({
    mutationFn: async () => {
      const records = students.map((s: any) => ({
        student: s._id,
        batch: id,
        date: format(selectedDate, 'yyyy-MM-dd'),
        status: attendanceRecords[s._id] || 'absent'
      }));
      return api.post('/attendance/bulk', { records });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['batch-attendance'] });
      toast({
        title: "Participation Logged",
        description: "Attendance matrix has been synchronized for this session.",
      });
    }
  });

  const toggleAttendance = (studentId: string) => {
    setAttendanceRecords(prev => ({
      ...prev,
      [studentId]: prev[studentId] === 'present' ? 'absent' : 'present'
    }));
  };

  const filteredStudents = students.filter((s: any) => {
    const name = s.fullName || s.user?.fullName || '';
    return name.toLowerCase().includes(searchTerm.toLowerCase());
  });

  const isLoading = isBatchLoading || isStudentsLoading || isAttendanceLoading;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header HUD */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-emerald-500">
             <Clock className="h-4 w-4" />
             <span className="text-[10px] font-black uppercase tracking-[0.3em]">Institutional Log: Participation Matrix</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-black tracking-tighter uppercase italic leading-none">
            Attendance <br/> <span className="text-emerald-500 not-italic">Sync Terminal</span>
          </h1>
          <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground uppercase tracking-widest bg-white/5 py-1 px-3 rounded-full border border-white/5 w-fit">
            Cohort: {batch?.name || 'Loading...'} <ChevronRight className="h-3 w-3" /> {format(selectedDate, 'MMMM dd, yyyy')}
          </div>
        </div>

        <div className="flex flex-col gap-3 w-full md:w-auto">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-emerald-500 transition-colors" />
            <input 
              placeholder="SEARCH PERSONNEL..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full md:w-[300px] bg-white/5 border border-white/10 focus:border-emerald-500/40 rounded-2xl h-14 pl-12 pr-6 outline-none transition-all text-[9px] font-black tracking-widest placeholder:text-muted-foreground/30 uppercase"
            />
          </div>
          <Button 
            onClick={() => markAttendance.mutate()}
            disabled={markAttendance.isPending || students.length === 0}
            className="h-14 px-8 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-black text-[10px] font-black uppercase tracking-[0.3em] transition-all gap-3 shadow-xl shadow-emerald-500/20"
          >
            {markAttendance.isPending ? "Synchronizing..." : "Synchronize Attendance"} <Save className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <Card className="bg-[#0a0a0a] border-white/5 rounded-[2.5rem] overflow-hidden shadow-2xl">
         <div className="p-8 border-b border-white/5 bg-white/[0.02] flex items-center justify-between">
            <div className="flex items-center gap-4">
               <Calendar className="h-5 w-5 text-emerald-500" />
               <span className="text-[10px] font-black uppercase tracking-[0.2em]">Session Roster - {filteredStudents.length} personnel</span>
            </div>
            <div className="flex items-center gap-2">
               <Badge className="bg-emerald-500/10 text-emerald-500 border-none text-[8px] font-black uppercase">Present: {Object.values(attendanceRecords).filter(v => v === 'present').length}</Badge>
               <Badge className="bg-red-500/10 text-red-500 border-none text-[8px] font-black uppercase">Absent: {students.length - Object.values(attendanceRecords).filter(v => v === 'present').length}</Badge>
            </div>
         </div>

         <div className="p-0">
            {isLoading ? (
               <div className="p-8 space-y-4">
                  {Array(5).fill(0).map((_, i) => <Skeleton key={i} className="h-16 rounded-2xl bg-white/5" />)}
               </div>
            ) : filteredStudents.length === 0 ? (
               <div className="p-20 text-center">
                  <p className="text-xs font-black uppercase tracking-widest text-muted-foreground/40">No personnel signatures detected</p>
               </div>
            ) : (
               <div className="divide-y divide-white/5">
                  {filteredStudents.map((student: any) => {
                     const isPresent = attendanceRecords[student._id] === 'present';
                     return (
                        <div key={student._id} className="flex items-center justify-between p-6 hover:bg-white/[0.01] transition-all group">
                           <div className="flex items-center gap-4">
                              <Avatar className="h-12 w-12 border border-white/10">
                                 <AvatarImage src={student.user?.avatarUrl} />
                                 <AvatarFallback className="bg-white/5 text-xs font-black text-white/20">
                                   {(student.fullName || student.user?.fullName || '?')[0]}
                                 </AvatarFallback>
                              </Avatar>
                              <div>
                                 <h4 className="text-[11px] font-black uppercase italic group-hover:text-emerald-500 transition-colors">
                                   {student.fullName || student.user?.fullName || 'Personnel Node'}
                                 </h4>
                                 <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">{student.user?.email}</p>
                              </div>
                           </div>
                           
                           <Button
                              onClick={() => toggleAttendance(student._id)}
                              className={cn(
                                 "h-12 px-6 rounded-xl border transition-all text-[9px] font-black uppercase tracking-widest gap-2",
                                 isPresent 
                                    ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-500" 
                                    : "bg-white/5 border-white/10 text-muted-foreground hover:bg-red-500/10 hover:border-red-500/20 hover:text-red-500"
                              )}
                           >
                              {isPresent ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                              {isPresent ? "Present" : "Absent"}
                           </Button>
                        </div>
                     );
                  })}
               </div>
            )}
         </div>
      </Card>
    </div>
  );
}

// Helper function for CN since it's not imported
function cn(...classes: any[]) {
  return classes.filter(Boolean).join(' ');
}
