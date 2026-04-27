'use client';

import { useState } from 'react';
import { useLiveClasses } from '@/hooks/api/use-live-classes';
import { LiveClass, LiveClassFormData } from '@/types/live-class';
import { LiveClassManagement } from '@/modules/live-class/components/live-class-management';
import { LiveClassForm } from '@/modules/live-class/components/live-class-form';
import { LiveAttendanceReport } from '@/modules/live-class/components/live-attendance-report';
import { Button } from '@/components/ui/button';
import { Video, ShieldAlert, Plus } from 'lucide-react';

export default function AdminLiveClassesPage() {
  const { 
    liveClasses, 
    isLoading, 
    createLiveClass, 
    updateLiveClass, 
    deleteLiveClass 
  } = useLiveClasses();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isAttendanceOpen, setIsAttendanceOpen] = useState(false);
  const [selectedSession, setSelectedSession] = useState<LiveClass | null>(null);
  const [selectedAttendanceId, setSelectedAttendanceId] = useState<string | null>(null);

  const handleOpenCreate = () => {
    setSelectedSession(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (session: LiveClass) => {
    setSelectedSession(session);
    setIsFormOpen(true);
  };

  const handleOpenAttendance = (id: string) => {
    setSelectedAttendanceId(id);
    setIsAttendanceOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to expunge this session record?")) {
      await deleteLiveClass.mutateAsync(id);
    }
  };

  const handleSubmit = async (data: LiveClassFormData) => {
    try {
      if (selectedSession) {
        await updateLiveClass.mutateAsync({ id: selectedSession._id, data });
      } else {
        await createLiveClass.mutateAsync(data);
      }
      setIsFormOpen(false);
    } catch (error) {
      // Error handled in hook toast
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-4xl font-black uppercase tracking-tighter italic flex items-center gap-4">
            Academy <span className="text-emerald-500 underline decoration-emerald-500/30">Theater</span>
          </h1>
          <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60 mt-1">
            Deploy and manage real-time academic broadcasts across cohorts.
          </p>
        </div>
        <Button 
          onClick={handleOpenCreate}
          className="h-12 px-8 rounded-[2rem] bg-emerald-500 hover:bg-emerald-600 text-black text-[11px] font-black uppercase tracking-[0.3em] transition-all shadow-xl shadow-emerald-500/20 group"
        >
          <Plus className="mr-2 h-4 w-4 group-hover:rotate-90 transition-transform" /> Deploy Session
        </Button>
      </div>

      <div className="flex items-center gap-4 p-4 rounded-[2rem] border border-blue-500/10 bg-blue-500/5 backdrop-blur-sm">
         <ShieldAlert className="h-5 w-5 text-blue-400" />
         <span className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-300">
            Ensure broadcast protocols (Zoom/Meet) are synchronized with the academy schedule for optimal latency.
         </span>
      </div>

      <LiveClassManagement 
        sessions={liveClasses} 
        isLoading={isLoading} 
        onEdit={handleOpenEdit} 
        onDelete={handleDelete}
        onViewAttendance={handleOpenAttendance}
      />

      <LiveClassForm 
        open={isFormOpen} 
        onOpenChange={setIsFormOpen} 
        onSubmit={handleSubmit}
        initialData={selectedSession}
        isLoading={createLiveClass.isPending || updateLiveClass.isPending}
      />

      <LiveAttendanceReport 
        open={isAttendanceOpen}
        onOpenChange={setIsAttendanceOpen}
        liveClassId={selectedAttendanceId}
      />
    </div>
  );
}
