'use client';

import { useState } from 'react';
import { useEnrollments } from '@/hooks/api/use-enrollments';
import { Enrollment, EnrollmentFormData } from '@/types/enrollment';
import { EnrollmentTable } from '@/modules/enrollment/components/enrollment-table';
import { EnrollmentForm } from '@/modules/enrollment/components/enrollment-form';
import { EnrollmentStats } from '@/modules/enrollment/components/enrollment-stats';
import { Button } from '@/components/ui/button';
import { Zap, Target, ArrowUpRight } from 'lucide-react';

export default function AccountantEnrollmentsPage() {
  const { 
    enrollments, 
    isLoading, 
    createEnrollment, 
    updateEnrollment, 
    deleteEnrollment,
    transferBatch
  } = useEnrollments();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedEnrollment, setSelectedEnrollment] = useState<Enrollment | null>(null);
  const [isDeletingId, setIsDeletingId] = useState<string | undefined>();

  const handleOpenCreate = () => {
    setSelectedEnrollment(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (enrollment: Enrollment) => {
    setSelectedEnrollment(enrollment);
    setIsFormOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to expunge this enrollment node?')) {
        setIsDeletingId(id);
        await deleteEnrollment.mutateAsync(id);
        setIsDeletingId(undefined);
    }
  };

  const handleSubmit = async (data: EnrollmentFormData) => {
    try {
      if (selectedEnrollment) {
        await updateEnrollment.mutateAsync({ id: selectedEnrollment._id, data });
      } else {
        await createEnrollment.mutateAsync(data);
      }
      setIsFormOpen(false);
    } catch (error) {
      // Handled in via toast hook
    }
  };

  const handleTransfer = async (enrollmentId: string, targetBatchId: string) => {
    await transferBatch.mutateAsync({ id: enrollmentId, targetBatchId });
  };

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header Matrix */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-blue-500">
             <Target className="h-4 w-4" />
             <span className="text-[10px] font-black uppercase tracking-[0.3em]">Institutional Admissions Nexus</span>
          </div>
          <h1 className="text-5xl font-black uppercase tracking-tighter italic leading-none">
            Strategic <span className="text-blue-500 text-stroke">Admissions</span>
          </h1>
          <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground/50 max-w-xl leading-relaxed">
            High-fidelity terminal for student-cohort synthesis. Deploy enrollment protocols and verify fiscal bonds in real-time.
          </p>
        </div>

        <Button 
          onClick={handleOpenCreate}
          className="h-14 px-8 rounded-2xl bg-blue-500 hover:bg-blue-600 text-black text-[11px] font-black uppercase tracking-[0.3em] transition-all shadow-2xl shadow-blue-500/20 active:scale-95 group"
        >
          <Zap className="mr-3 h-5 w-5 transition-transform group-hover:rotate-12" /> Deploy Protocol
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-8">
        <EnrollmentStats enrollments={enrollments} />

        <EnrollmentTable 
          enrollments={enrollments} 
          isLoading={isLoading} 
          onEdit={handleOpenEdit} 
          onDelete={handleDelete}
          isDeletingId={isDeletingId}
          onTransfer={handleTransfer}
          isTransferring={transferBatch.isPending}
        />
      </div>

      <EnrollmentForm 
        open={isFormOpen} 
        onOpenChange={setIsFormOpen} 
        onSubmit={handleSubmit}
        initialData={selectedEnrollment}
        isLoading={createEnrollment.isPending || updateEnrollment.isPending}
      />
    </div>
  );
}
