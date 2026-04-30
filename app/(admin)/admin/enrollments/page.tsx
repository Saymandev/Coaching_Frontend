'use client';

import { useState } from 'react';
import { useEnrollments } from '@/hooks/api/use-enrollments';
import { Enrollment, EnrollmentFormData } from '@/types/enrollment';
import { EnrollmentTable } from '@/modules/enrollment/components/enrollment-table';
import { EnrollmentForm } from '@/modules/enrollment/components/enrollment-form';
import { EnrollmentStats } from '@/modules/enrollment/components/enrollment-stats';
import { Button } from '@/components/ui/button';
import { Link2, LayoutDashboard } from 'lucide-react';

import { useDebounce } from '@/hooks/use-debounce';
import { useCourses } from '@/hooks/api/use-courses';
import { useBatches } from '@/hooks/api/use-batches';
import { MatrixFilter, FilterField } from '@/components/shared/matrix-filter';
import { MatrixPagination } from '@/components/shared/matrix-pagination';
import { BookOpen, LayoutGrid, Activity, ShieldCheck, UserCheck } from 'lucide-react';

export default function EnrollmentsPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [courseId, setCourseId] = useState<string>('all');
  const [batchId, setBatchId] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(searchTerm, 500);

  const { courses } = useCourses();
  const { batches } = useBatches();

  const { 
    enrollments, 
    pagination,
    isLoading, 
    createEnrollment, 
    updateEnrollment, 
    deleteEnrollment,
    transferBatch
  } = useEnrollments({
    page,
    limit: 10,
    search: debouncedSearch,
    course: courseId === 'all' ? undefined : courseId,
    batch: batchId === 'all' ? undefined : batchId,
    status: statusFilter === 'all' ? undefined : statusFilter
  });

  const enrollmentFilterFields: FilterField[] = [
    {
      id: 'courseId',
      label: 'Curriculum',
      type: 'select',
      icon: BookOpen,
      options: courses?.map((c: any) => ({ label: c.title, value: c._id })) || []
    },
    {
      id: 'batchId',
      label: 'Cohort',
      type: 'select',
      icon: LayoutGrid,
      options: batches?.filter((b: any) => courseId === 'all' || (b.course?._id || b.course) === courseId).map((b: any) => ({ label: b.name, value: b._id })) || []
    },
    {
      id: 'status',
      label: 'Relation Status',
      type: 'select',
      icon: UserCheck,
      options: [
        { label: 'Active Bond', value: 'active' },
        { label: 'Completed', value: 'completed' },
        { label: 'Suspended', value: 'suspended' }
      ]
    }
  ];

  const handleFilterChange = (newFilters: Record<string, any>) => {
    if (newFilters.search !== undefined) setSearchTerm(newFilters.search);
    if (newFilters.courseId !== undefined) setCourseId(newFilters.courseId);
    if (newFilters.batchId !== undefined) setBatchId(newFilters.batchId);
    if (newFilters.status !== undefined) setStatusFilter(newFilters.status);
    setPage(1);
  };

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

  const handleTransfer = async (enrollmentId: string, targetBatchId: string) => {
    await transferBatch.mutateAsync({ id: enrollmentId, targetBatchId });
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

      <MatrixFilter 
        fields={enrollmentFilterFields}
        onFilterChange={handleFilterChange}
        initialFilters={{
          search: searchTerm,
          courseId,
          batchId,
          status: statusFilter
        }}
        placeholder="SCAN CROSS-LINK ENGINE..."
      />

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

      <MatrixPagination 
        page={pagination?.page || 1}
        totalPages={pagination?.totalPages || 1}
        total={pagination?.total || 0}
        onPageChange={setPage}
        label="Enrollments"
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
