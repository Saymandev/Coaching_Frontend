'use client';
import { useState } from 'react';

import { useStudents } from '@/hooks/api/use-students';
import { useDebounce } from '@/hooks/use-debounce';
import { StudentTable } from '@/modules/student/components/student-table';
import { StudentForm } from '@/modules/student/components/student-form';
import { Student, StudentFormValues } from '@/types/student';
import { 
  Plus, 
  Search, 
  UserPlus,
  ShieldX,
  BookOpen,
  LayoutGrid,
  ShieldCheck,
  ChevronRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSession } from '@/hooks/api/use-session';
import { useCourses } from '@/hooks/api/use-courses';
import { useBatches } from '@/hooks/api/use-batches';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { ChatRestrictionModal } from '@/modules/chat/components/chat-restriction-modal';

import { MatrixFilter, FilterField } from '@/components/shared/matrix-filter';
import { MatrixPagination } from '@/components/shared/matrix-pagination';

export default function StudentsPage() {
  const { user } = useSession('admin');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [courseId, setCourseId] = useState<string>('all');
  const [batchId, setBatchId] = useState<string>('all');
  const [isRestricted, setIsRestricted] = useState<string>('all');
  
  const [page, setPage] = useState(1);
  const [restrictionTarget, setRestrictionTarget] = useState<{ id: string; name: string } | null>(null);
  const debouncedSearch = useDebounce(searchTerm, 500);

  const { courses } = useCourses();
  const { batches } = useBatches();

  const { 
    students, 
    pagination,
    isLoading,
    createStudent, 
    updateStudent, 
    removeStudent,
    toggleChatRestriction,
    resolvePeerRestriction
  } = useStudents({ 
    page,
    limit: 12,
    search: debouncedSearch,
    courseId: courseId === 'all' ? undefined : courseId,
    batchId: batchId === 'all' ? undefined : batchId,
    isRestricted: isRestricted === 'all' ? undefined : isRestricted === 'true'
  });

  const handleEdit = (student: Student) => {
    setSelectedStudent(student);
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('INITIATE PERSONNEL DECOMMISSION PROTOCOL? THIS ACTION IS IRREVERSIBLE.')) {
      removeStudent.mutate(id);
    }
  };

  const handleToggleChat = (userId: string) => {
    const student = students.find((s: any) => (s.user?._id || s.user) === userId);
    if (student?.user?.isChatRestricted) {
      // Immediate release if already restricted
      toggleChatRestriction.mutate(userId);
    } else {
      // Open modal if not restricted
      setRestrictionTarget({ id: userId, name: student?.user?.fullName || student?.fullName || 'Personnel' });
    }
  };

  const handleFormSubmit = (data: StudentFormValues) => {
    const payload: any = { ...data };
    
    if (payload.guardian === 'none' || payload.guardian === '') {
      delete payload.guardian;
    }
    
    if (!payload.createGuardianProfile) {
      delete payload.guardianEmail;
      delete payload.guardianPassword;
    }

    if (payload.password === '') {
      delete payload.password;
    }

    if (selectedStudent) {
      // Strip UI-only fields for updates to satisfy strict backend DTO
      delete payload.createGuardianProfile;
      delete payload.guardianEmail;
      delete payload.guardianPassword;

      updateStudent.mutate(
        { id: selectedStudent._id, data: payload },
        { onSuccess: () => setIsModalOpen(false) }
      );
    } else {
      createStudent.mutate(payload, {
        onSuccess: () => setIsModalOpen(false),
      });
    }
  };

  const studentFilterFields: FilterField[] = [
    {
      id: 'courseId',
      label: 'Curriculum',
      type: 'select',
      icon: BookOpen,
      options: courses?.map((c: any) => ({ label: c.title, value: c._id })) || []
    },
    {
      id: 'batchId',
      label: 'Batch',
      type: 'select',
      icon: LayoutGrid,
      options: batches?.filter((b: any) => courseId === 'all' || (b.course?._id || b.course) === courseId).map((b: any) => ({ label: b.name, value: b._id })) || []
    },
    {
      id: 'isRestricted',
      label: 'Status',
      type: 'select',
      icon: ShieldX,
      options: [
        { label: 'Active', value: 'false' },
        { label: 'Restricted', value: 'true' }
      ]
    }
  ];

  const handleFilterChange = (newFilters: Record<string, any>) => {
    setSearchTerm(newFilters.search !== undefined ? newFilters.search : '');
    setCourseId(newFilters.courseId !== undefined ? newFilters.courseId : 'all');
    setBatchId(newFilters.batchId !== undefined ? newFilters.batchId : 'all');
    setIsRestricted(newFilters.isRestricted !== undefined ? newFilters.isRestricted : 'all');
    setPage(1);
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Sector Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b border-white/5 pb-8">
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-emerald-500">
             <ShieldCheck className="h-4 w-4" />
             <span className="text-[10px] font-black uppercase tracking-[0.3em]">Institutional Student Roster</span>
          </div>
          <h1 className="text-3xl md:text-6xl font-black tracking-tighter uppercase italic leading-none">
            Student <br className="hidden md:block" /> <span className="text-emerald-500 not-italic">Roster Hub</span>
          </h1>
          <div className="flex items-center gap-2 text-[10px] md:text-xs font-bold text-muted-foreground uppercase tracking-widest bg-white/5 py-1 px-3 rounded-full border border-white/5 w-fit">
            Identity Control <ChevronRight className="h-3 w-3" /> Personnel Hub
          </div>
        </div>
        
        <Button 
          onClick={() => {
            setSelectedStudent(null);
            setIsModalOpen(true);
          }}
          className="h-12 md:h-16 px-6 md:px-10 rounded-xl md:rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-black text-[10px] md:text-[11px] font-black uppercase tracking-[0.2em] shadow-2xl shadow-emerald-500/20 gap-3 md:gap-4 w-full md:w-auto"
        >
          <UserPlus className="h-4 w-4 md:h-5 md:w-5" /> Recruit Personnel
        </Button>
      </div>

      <MatrixFilter 
        fields={studentFilterFields}
        onFilterChange={handleFilterChange}
        initialFilters={{
          search: searchTerm,
          courseId,
          batchId,
          isRestricted
        }}
        placeholder="SCAN STUDENT IDENTITY..."
      />

      {/* Main Table HUD */}
      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-16 w-full rounded-xl bg-white/5" />
          <Skeleton className="h-64 w-full rounded-2xl bg-white/5" />
        </div>
      ) : (
        <>
          <StudentTable 
            data={students} 
            onEdit={handleEdit} 
            onDelete={handleDelete} 
            onView={handleEdit}
            onToggleChat={handleToggleChat}
            onResolvePeerBlock={(id) => resolvePeerRestriction.mutate(id)}
          />

          <MatrixPagination 
            page={pagination?.page || 1}
            totalPages={pagination?.totalPages || 1}
            total={pagination?.total || 0}
            onPageChange={setPage}
            label="Identities"
          />
        </>
      )}

      {/* Identity Configuration Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-3xl bg-black border-white/10 rounded-[1.5rem] md:rounded-[2rem] p-5 md:p-8 overflow-hidden">
          <div className="absolute top-0 right-0 p-20 -m-10 bg-emerald-500/5 rounded-full blur-[80px] pointer-events-none" />
          
          <DialogHeader className="relative z-10 space-y-3 md:space-y-4 mb-6 md:mb-8">
            <div className="flex items-center gap-2 md:gap-3 text-emerald-500">
               <ShieldCheck className="h-4 w-4 md:h-5 md:w-5" />
               <span className="text-[8px] md:text-[10px] font-black uppercase tracking-[0.4em]">Identification Protocol</span>
            </div>
            <DialogTitle className="text-2xl md:text-3xl font-black uppercase italic tracking-tighter">
              {selectedStudent ? 'Recalibrate Identity' : 'Recruit Personnel'}
            </DialogTitle>
            <DialogDescription className="text-[10px] md:text-xs font-bold uppercase tracking-widest text-muted-foreground">
              {selectedStudent 
                ? 'Update established metadata for existing academic personnel.' 
                : 'Initialize identity synthesis for new institutional recruits.'}
            </DialogDescription>
          </DialogHeader>

          <div className="relative z-10 max-h-[65vh] overflow-y-auto pr-4 no-scrollbar">
            <StudentForm 
              initialData={selectedStudent} 
              onSubmit={handleFormSubmit}
              isLoading={createStudent.isPending || updateStudent.isPending}
            />
          </div>
        </DialogContent>
      </Dialog>

      {/* Protocol Modulation Matrix */}
      {restrictionTarget && (
        <ChatRestrictionModal 
          isOpen={!!restrictionTarget}
          onClose={() => setRestrictionTarget(null)}
          userId={restrictionTarget.id}
          userName={restrictionTarget.name}
        />
      )}
    </div>
  );
}
