'use client';

import { useState } from 'react';
import { useEnrollments } from '@/hooks/api/use-enrollments';
import { Enrollment, EnrollmentFormData } from '@/types/enrollment';
import { EnrollmentTable } from '@/modules/enrollment/components/enrollment-table';
import { EnrollmentForm } from '@/modules/enrollment/components/enrollment-form';
import { EnrollmentStats } from '@/modules/enrollment/components/enrollment-stats';
import { Button } from '@/components/ui/button';
import { Link2, LayoutDashboard } from 'lucide-react';

export default function EnrollmentsPage() {
  const { 
    enrollments, 
    isLoading, 
    createEnrollment, 
    updateEnrollment, 
    deleteEnrollment 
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
    setIsDeletingId(id);
    await deleteEnrollment.mutateAsync(id);
    setIsDeletingId(undefined);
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

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-4xl font-black uppercase tracking-tighter italic">
            Cross-Link <span className="text-emerald-500">Engine</span>
          </h1>
          <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60 mt-1">
            Establish and monitor student-cohort financial relations.
          </p>
        </div>
        <Button 
          onClick={handleOpenCreate}
          className="h-12 px-6 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-black text-[11px] font-black uppercase tracking-[0.3em] transition-all shadow-xl shadow-emerald-500/20"
        >
          <Link2 className="mr-2 h-4 w-4" /> Synthesize Bridge
        </Button>
      </div>

      <EnrollmentStats enrollments={enrollments} />

      <EnrollmentTable 
        enrollments={enrollments} 
        isLoading={isLoading} 
        onEdit={handleOpenEdit} 
        onDelete={handleDelete}
        isDeletingId={isDeletingId}
      />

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
