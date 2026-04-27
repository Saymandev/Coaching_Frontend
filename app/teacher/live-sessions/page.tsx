'use client';

import { useState } from 'react';
import { 
  Video, 
  Plus, 
  ChevronRight, 
  ShieldCheck,
  Calendar,
  Zap,
  Target
} from 'lucide-react';
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { LiveClassService } from '@/services/live-class-service';
import { useTeacherProfile } from '@/hooks/api/use-teacher';
import { useBatches } from '@/hooks/api/use-batches';
import { LiveClassManagement } from '@/modules/live-class/components/live-class-management';
import { LiveClassForm } from '@/modules/live-class/components/live-class-form';
import { LiveAttendanceReport } from '@/modules/live-class/components/live-attendance-report';
import { LiveClass } from '@/types/live-class';
import { useToast } from '@/hooks/use-toast';

export default function TeacherLiveSessionsPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingSession, setEditingSession] = useState<LiveClass | undefined>(undefined);
  const [reportSessionId, setReportSessionId] = useState<string | null>(null);

  // Fetch teacher profile to get internal teacher ID
  const { data: profile } = useTeacherProfile();

  // Fetch teacher's batches for the form selector
  const { batches = [] } = useBatches({ 
    teacher: profile?._id 
  });

  // Fetch live sessions for this teacher
  const { data: sessions = [], isLoading } = useQuery({
    queryKey: ['teacher-live-sessions', profile?._id],
    queryFn: () => LiveClassService.getAll({ teacher: profile?._id }),
    enabled: !!profile?._id
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => LiveClassService.create({ ...data, teacher: profile?._id }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacher-live-sessions'] });
      setIsFormOpen(false);
      toast({ title: "Session Scheduled", description: "Operational node has been successfully injected into the temporal matrix." });
    }
  });

  const updateMutation = useMutation({
    mutationFn: (data: any) => LiveClassService.update(editingSession!._id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacher-live-sessions'] });
      setIsFormOpen(false);
      setEditingSession(undefined);
      toast({ title: "Protocol Updated", description: "Temporal parameters have been recalibrated for the selected session." });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => LiveClassService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacher-live-sessions'] });
      toast({ title: "Node Decommissioned", description: "The selected operational node has been purged from the matrix." });
    }
  });

  const handleEdit = (session: LiveClass) => {
    setEditingSession(session);
    setIsFormOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm("Confirm node decommission? This action is irreversible.")) {
      deleteMutation.mutate(id);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header HUD */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-emerald-500">
             <Video className="h-4 w-4" />
             <span className="text-[10px] font-black uppercase tracking-[0.3em]">Institutional Broadcast: Live Operations</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-black tracking-tighter uppercase italic leading-none">
            Temporal <br/> <span className="text-emerald-500 not-italic">Session Matrix</span>
          </h1>
          <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground uppercase tracking-widest bg-white/5 py-1 px-3 rounded-full border border-white/5 w-fit">
            Command Center <ChevronRight className="h-3 w-3" /> Synchronous Instruction
          </div>
        </div>

        <Button 
          onClick={() => {
            setEditingSession(undefined);
            setIsFormOpen(true);
          }}
          className="h-14 px-8 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-black text-[10px] font-black uppercase tracking-[0.3em] transition-all gap-3 shadow-xl shadow-emerald-500/20"
        >
           Schedule Live Node <Plus className="h-4 w-4" />
        </Button>
      </div>

      {/* Analytics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         <Card className="bg-[#0a0a0a] border-white/5 rounded-[2rem] p-8 space-y-4 group hover:border-emerald-500/30 transition-all duration-500">
            <div className="flex items-center justify-between">
               <div className="h-12 w-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
                  <Zap className="h-6 w-6 text-emerald-500" />
               </div>
               <Badge className="bg-emerald-500 text-black text-[8px] font-black uppercase">Active</Badge>
            </div>
            <div className="space-y-1">
               <span className="text-[8px] font-black text-muted-foreground uppercase tracking-widest">Active Transmissions</span>
               <h3 className="text-3xl font-black italic tracking-tighter">
                  {sessions.filter((s: any) => s.status === 'live').length}
               </h3>
            </div>
         </Card>

         <Card className="bg-[#0a0a0a] border-white/5 rounded-[2rem] p-8 space-y-4 group hover:border-emerald-500/30 transition-all duration-500">
            <div className="flex items-center justify-between">
               <div className="h-12 w-12 rounded-2xl bg-blue-500/10 flex items-center justify-center border border-blue-500/20">
                  <Calendar className="h-6 w-6 text-blue-500" />
               </div>
               <Badge className="bg-blue-500 text-white text-[8px] font-black uppercase">Queued</Badge>
            </div>
            <div className="space-y-1">
               <span className="text-[8px] font-black text-muted-foreground uppercase tracking-widest">Upcoming Protocols</span>
               <h3 className="text-3xl font-black italic tracking-tighter">
                  {sessions.filter((s: any) => s.status === 'scheduled').length}
               </h3>
            </div>
         </Card>

         <Card className="bg-[#0a0a0a] border-white/5 rounded-[2rem] p-8 space-y-4 group hover:border-emerald-500/30 transition-all duration-500">
            <div className="flex items-center justify-between">
               <div className="h-12 w-12 rounded-2xl bg-amber-500/10 flex items-center justify-center border border-amber-500/20">
                  <Target className="h-6 w-6 text-amber-500" />
               </div>
               <Badge className="bg-amber-500 text-black text-[8px] font-black uppercase">Verified</Badge>
            </div>
            <div className="space-y-1">
               <span className="text-[8px] font-black text-muted-foreground uppercase tracking-widest">Completed Sessions</span>
               <h3 className="text-3xl font-black italic tracking-tighter">
                  {sessions.filter((s: any) => s.status === 'completed').length}
               </h3>
            </div>
         </Card>
      </div>

      {/* Sessions Management */}
      <div className="animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-300">
        <LiveClassManagement 
          sessions={sessions}
          isLoading={isLoading}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onViewAttendance={(id) => setReportSessionId(id)}
        />
      </div>

      {/* Modals */}
      <LiveClassForm 
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        onSubmit={(data) => editingSession ? updateMutation.mutate(data) : createMutation.mutate(data)}
        batches={batches}
        initialData={editingSession}
        isLoading={createMutation.isPending || updateMutation.isPending}
      />

      <LiveAttendanceReport 
        open={!!reportSessionId}
        onOpenChange={(open) => !open && setReportSessionId(null)}
        liveClassId={reportSessionId}
      />
    </div>
  );
}
