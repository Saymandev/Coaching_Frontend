'use client';

import { useState } from 'react';
import { useBatches } from '@/hooks/api/use-batches';
import { useCourses } from '@/hooks/api/use-courses';
import { useAssignments } from '@/hooks/api/use-assignments';
import { AssignmentTable } from '@/modules/assignment/components/assignment-table';
import { AssignmentForm } from '@/modules/assignment/components/assignment-form';
import { SubmissionsManager } from '@/modules/assignment/components/submissions-manager';
import { Assignment, AssignmentFormData } from '@/types/assignment';
import { useAuthStore } from '@/store/use-auth-store';
import { 
  Plus, 
  ChevronRight,
  ShieldCheck,
  Activity,
  ChevronLeft,
  ChevronRight as ChevronRightIcon
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { MatrixFilter, FilterField } from '@/components/shared/matrix-filter';
import { MatrixPagination } from '@/components/shared/matrix-pagination';
import { useDebounce } from '@/hooks/use-debounce';
import { cn } from '@/lib/utils';

export default function AssignmentsPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);
  const [isSubmissionsOpen, setIsSubmissionsOpen] = useState(false);
  const [gradingAssignment, setGradingAssignment] = useState<Assignment | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCourse, setSelectedCourse] = useState<string>('all');
  const [selectedBatch, setSelectedBatch] = useState<string>('all');
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(searchTerm, 500);

  const { toast } = useToast();
  const { user } = useAuthStore();
  const isTeacher = user?.role?.toLowerCase() === 'teacher';

  const { 
    assignments, 
    pagination,
    isLoading, 
    createAssignment, 
    deleteAssignment 
  } = useAssignments({
    page,
    limit: 10,
    search: debouncedSearch,
    courseId: selectedCourse === 'all' ? undefined : selectedCourse,
    batchId: selectedBatch === 'all' ? undefined : selectedBatch
  });

  const { courses } = useCourses();
  const { batches } = useBatches();

  const availableBatches = isTeacher 
    ? batches?.filter((b: any) => b.teacher === user?.id || b.teacher?._id === user?.id)
    : batches;

  const availableCourses = isTeacher
    ? courses?.filter((c: any) => availableBatches?.some((b: any) => b.course === c._id || b.course?._id === c._id))
    : courses;

  const handleEdit = (assignment: Assignment) => {
    setSelectedAssignment(assignment);
    setIsModalOpen(true);
  };

  const handleManageSubmissions = (assignment: Assignment) => {
    setGradingAssignment(assignment);
    setIsSubmissionsOpen(true);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('INITIATE TASK EXPUNGEMENT? ALL SUBMISSION CORRELATIONS WILL BE LOST.')) {
      deleteAssignment.mutate(id);
    }
  };

  const handleFormSubmit = (data: AssignmentFormData) => {
    if (selectedAssignment) {
      toast({ title: "Operation Restricted", description: "Partial updates are currently in development." });
    } else {
      createAssignment.mutate(data, {
        onSuccess: () => setIsModalOpen(false),
      });
    }
  };

  const assignmentFilterFields: FilterField[] = [
    {
      id: 'courseId',
      label: 'Curriculum',
      type: 'select',
      icon: ShieldCheck,
      options: availableCourses?.map((c: any) => ({ label: c.title, value: c._id })) || []
    },
    {
      id: 'batchId',
      label: 'Cohort',
      type: 'select',
      icon: Activity,
      options: availableBatches?.filter((b: any) => selectedCourse === 'all' || (b.course?._id || b.course) === selectedCourse).map((b: any) => ({ label: b.name, value: b._id })) || []
    }
  ];

  const handleFilterChange = (newFilters: Record<string, any>) => {
    if (newFilters.search !== undefined) setSearchTerm(newFilters.search);
    if (newFilters.courseId !== undefined) setSelectedCourse(newFilters.courseId);
    if (newFilters.batchId !== undefined) setSelectedBatch(newFilters.batchId);
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b border-white/5 pb-8">
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-emerald-500">
             <ShieldCheck className="h-4 w-4" />
             <span className="text-[10px] font-black uppercase tracking-[0.3em]">Institutional Sector: Evaluations</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-black tracking-tighter uppercase italic leading-none">
            Assignment <br/> <span className="text-emerald-500 not-italic">Hub</span>
          </h1>
          <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground uppercase tracking-widest bg-white/5 py-1 px-3 rounded-full border border-white/5 w-fit">
            Evaluation Hub <ChevronRight className="h-3 w-3" /> Task Index
          </div>
        </div>
        
        <Button 
          onClick={() => {
            setSelectedAssignment(null);
            setIsModalOpen(true);
          }}
          className="h-16 px-10 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-black text-[11px] font-black uppercase tracking-[0.2em] shadow-2xl shadow-emerald-500/20 gap-4"
        >
          <Plus className="h-5 w-5" /> Deploy Protocol
        </Button>
      </div>

      <MatrixFilter 
        fields={assignmentFilterFields}
        onFilterChange={handleFilterChange}
        initialFilters={{
          search: searchTerm,
          courseId: selectedCourse,
          batchId: selectedBatch
        }}
        placeholder="SCAN ASSIGNMENT HUB..."
      />

      <AssignmentTable 
        assignments={assignments} 
        isLoading={isLoading} 
        onEdit={handleEdit} 
        onDelete={handleDelete}
        onManageSubmissions={handleManageSubmissions}
        isDeletingId={deleteAssignment.isPending ? 'pending' : undefined} 
      />

      <MatrixPagination 
        page={pagination?.page || 1}
        totalPages={pagination?.totalPages || 1}
        total={pagination?.total || 0}
        onPageChange={setPage}
        label="Assignments"
      />

      <SubmissionsManager 
        assignment={gradingAssignment}
        open={isSubmissionsOpen}
        onOpenChange={setIsSubmissionsOpen}
      />

      <AssignmentForm 
        open={isModalOpen} 
        onOpenChange={setIsModalOpen} 
        onSubmit={handleFormSubmit}
        initialData={selectedAssignment}
        isLoading={createAssignment.isPending}
      />
    </div>
  );
}
