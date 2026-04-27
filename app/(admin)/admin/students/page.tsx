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
    if (selectedStudent) {
      updateStudent.mutate(
        { id: selectedStudent._id, data },
        { onSuccess: () => setIsModalOpen(false) }
      );
    } else {
      createStudent.mutate(data, {
        onSuccess: () => setIsModalOpen(false),
      });
    }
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

      {/* Roster Intelligence Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3 md:gap-4">
        <div className="relative col-span-1 sm:col-span-2 md:col-span-2 group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-3.5 w-3.5 md:h-4 md:w-4 text-muted-foreground group-focus-within:text-emerald-500 transition-colors" />
          <input 
            placeholder="FILTER BY IDENTITY..."
            className="w-full bg-white/5 border border-white/10 focus:border-emerald-500/40 rounded-xl md:rounded-2xl h-11 md:h-12 pl-11 md:pl-12 pr-4 md:pr-6 outline-none transition-all text-[8px] md:text-[9px] font-black tracking-widest placeholder:text-muted-foreground/30 uppercase"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <Select value={courseId} onValueChange={setCourseId}>
          <SelectTrigger className="h-11 md:h-12 bg-white/5 border-white/10 rounded-xl md:rounded-2xl text-[8px] md:text-[9px] font-black uppercase tracking-widest">
            <div className="flex items-center gap-2">
              <BookOpen className="h-3 md:h-3.5 w-3 md:w-3.5 text-emerald-500" />
              <SelectValue placeholder="Curriculum" />
            </div>
          </SelectTrigger>
          <SelectContent className="bg-black border-white/10">
            <SelectItem value="all">Every Curriculum</SelectItem>
            {courses?.map((course: any) => (
              <SelectItem key={course._id} value={course._id}>{course.title}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={batchId} onValueChange={setBatchId}>
          <SelectTrigger className="h-11 md:h-12 bg-white/5 border-white/10 rounded-xl md:rounded-2xl text-[8px] md:text-[9px] font-black uppercase tracking-widest">
             <div className="flex items-center gap-2">
              <LayoutGrid className="h-3 md:h-3.5 w-3 md:w-3.5 text-emerald-500" />
              <SelectValue placeholder="Batch" />
            </div>
          </SelectTrigger>
          <SelectContent className="bg-black border-white/10">
            <SelectItem value="all">All Sync Batches</SelectItem>
            {batches?.filter((b: any) => courseId === 'all' || (b.course?._id || b.course) === courseId).map((batch: any) => (
              <SelectItem key={batch._id} value={batch._id}>{batch.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={isRestricted} onValueChange={setIsRestricted}>
          <SelectTrigger className="h-11 md:h-12 bg-white/5 border-white/10 rounded-xl md:rounded-2xl text-[8px] md:text-[9px] font-black uppercase tracking-widest">
             <div className="flex items-center gap-2">
              <ShieldX className="h-3 md:h-3.5 w-3 md:w-3.5 text-red-500" />
              <SelectValue placeholder="Status" />
            </div>
          </SelectTrigger>
          <SelectContent className="bg-black border-white/10">
            <SelectItem value="all">Universal Access</SelectItem>
            <SelectItem value="true">Restricted</SelectItem>
            <SelectItem value="false">Active</SelectItem>
          </SelectContent>
        </Select>
      </div>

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

          {/* Tactical Pagination HUD */}
          {pagination && pagination.totalPages > 1 && (
            <div className="flex flex-col md:flex-row items-center justify-between gap-4 pt-6 border-t border-white/5">
              <div className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground bg-white/5 px-4 py-2 rounded-full border border-white/5">
                Sector <span className="text-emerald-500">{pagination.page}</span> / {pagination.totalPages} 
                <span className="mx-2 opacity-20">|</span> 
                Total Identites: <span className="text-emerald-500">{pagination.total}</span>
              </div>
              
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={pagination.page === 1}
                  className="h-10 px-6 rounded-xl border border-white/10 hover:bg-emerald-500/10 hover:text-emerald-500 disabled:opacity-20 text-[10px] font-black uppercase tracking-widest"
                >
                  Previous
                </Button>
                <div className="flex items-center gap-1">
                  {[...Array(pagination.totalPages)].map((_, i) => {
                    const p = i + 1;
                    // Only show limited pages for high-fidelity UX
                    if (p === 1 || p === pagination.totalPages || (p >= pagination.page - 1 && p <= pagination.page + 1)) {
                      return (
                        <Button
                          key={p}
                          variant="ghost"
                          onClick={() => setPage(p)}
                          className={cn(
                            "h-10 w-10 rounded-xl text-[10px] font-black transition-all",
                            pagination.page === p 
                              ? "bg-emerald-500 text-black shadow-lg shadow-emerald-500/20" 
                              : "hover:bg-white/5 text-muted-foreground"
                          )}
                        >
                          {p}
                        </Button>
                      );
                    }
                    if (p === 2 || p === pagination.totalPages - 1) {
                      return <span key={p} className="text-muted-foreground/20">...</span>;
                    }
                    return null;
                  })}
                </div>
                <Button
                  variant="ghost"
                  onClick={() => setPage(p => Math.min(pagination.totalPages, p + 1))}
                  disabled={pagination.page === pagination.totalPages}
                  className="h-10 px-6 rounded-xl border border-white/10 hover:bg-emerald-500/10 hover:text-emerald-500 disabled:opacity-20 text-[10px] font-black uppercase tracking-widest"
                >
                  Next
                </Button>
              </div>
            </div>
          )}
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
