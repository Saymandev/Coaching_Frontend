'use client';

import { useState } from 'react';
import { useCourses } from '@/hooks/api/use-courses';
import { useDebounce } from '@/hooks/use-debounce';
import { Course, CourseFormData } from '@/types/course';
import { CourseTable } from '@/modules/course/components/course-table';
import { CourseForm } from '@/modules/course/components/course-form';
import { CurriculumBuilder } from '@/modules/course/components/curriculum-builder';
import { Button } from '@/components/ui/button';
import { BookOpen, Search } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function CoursesPage() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isCurriculumOpen, setIsCurriculumOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [isDeletingId, setIsDeletingId] = useState<string | undefined>(undefined);
  const debouncedSearch = useDebounce(searchTerm, 500);

  const { 
    courses, 
    pagination,
    isLoading, 
    createCourse, 
    updateCourse, 
    deleteCourse 
  } = useCourses({ 
    search: debouncedSearch,
    page,
    limit: 10
  });

  const handleOpenCreate = () => {
    setSelectedCourse(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (course: Course) => {
    setSelectedCourse(course);
    setIsFormOpen(true);
  };

  const handleOpenCurriculum = (course: Course) => {
    setSelectedCourse(course);
    setIsCurriculumOpen(true);
  };

  const handleDelete = async (id: string) => {
    setIsDeletingId(id);
    await deleteCourse.mutateAsync(id);
    setIsDeletingId(undefined);
  };

  const handleSubmit = async (data: CourseFormData) => {
    if (selectedCourse) {
      await updateCourse.mutateAsync({ id: selectedCourse._id, data });
    } else {
      await createCourse.mutateAsync(data);
    }
    setIsFormOpen(false);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b border-white/5 pb-8">
        <div>
          <h1 className="text-3xl md:text-5xl font-black uppercase tracking-tighter italic">
            Curriculum <span className="text-emerald-500">Sector</span>
          </h1>
          <p className="text-[10px] md:text-xs font-bold uppercase tracking-widest text-muted-foreground/60 mt-1">
            Build and optimize institutional grading frameworks.
          </p>
        </div>
        <Button 
          onClick={handleOpenCreate}
          className="h-12 md:h-14 px-6 md:px-8 rounded-xl md:rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-black text-[10px] md:text-[11px] font-black uppercase tracking-[0.3em] transition-all shadow-xl shadow-emerald-500/20 w-full md:w-auto"
        >
          <BookOpen className="mr-2 h-4 w-4" /> Initialize Framework
        </Button>
      </div>

      {/* Curriculum Search HUD */}
      <div className="relative group">
         <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-emerald-500 transition-colors" />
         <input 
           placeholder="SCAN CURRICULUM SECTOR..."
           className="w-full bg-white/5 border border-white/10 focus:border-emerald-500/40 rounded-xl md:rounded-2xl h-12 md:h-14 pl-12 pr-6 outline-none transition-all text-[9px] md:text-[10px] font-black tracking-widest placeholder:text-muted-foreground/30 uppercase"
           value={searchTerm}
           onChange={(e) => setSearchTerm(e.target.value)}
         />
      </div>

      <CourseTable 
        courses={courses || []} 
        isLoading={isLoading} 
        onEdit={handleOpenEdit} 
        onDelete={handleDelete}
        onManageCurriculum={handleOpenCurriculum}
        isDeletingId={isDeletingId}
      />

      {/* Tactical Pagination HUD */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 pt-10 border-t border-white/5">
          <div className="flex items-center gap-4 text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground/30 bg-white/5 px-6 py-3 rounded-full border border-white/5">
            Framework Sector <span className="text-emerald-500">{pagination.page}</span> / {pagination.totalPages} 
            <span className="mx-3 opacity-20">|</span> 
            Total Nodes: <span className="text-emerald-500">{pagination.total}</span>
          </div>
          
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              onClick={() => {
                setPage(p => Math.max(1, p - 1));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              disabled={pagination.page === 1}
              className="h-14 px-8 rounded-2xl bg-white/5 border border-white/10 hover:bg-emerald-500/10 hover:text-emerald-500 disabled:opacity-20 text-[10px] font-black uppercase tracking-widest transition-all"
            >
              Previous Sector
            </Button>
            
            <div className="flex items-center gap-2">
              {[...Array(pagination.totalPages)].map((_, i) => {
                const p = i + 1;
                if (p === 1 || p === pagination.totalPages || (p >= pagination.page - 1 && p <= pagination.page + 1)) {
                  return (
                    <Button
                      key={p}
                      variant="ghost"
                      onClick={() => {
                        setPage(p);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className={cn(
                        "h-14 w-14 rounded-2xl text-[10px] font-black transition-all",
                        pagination.page === p 
                          ? "bg-emerald-500 text-black shadow-2xl shadow-emerald-500/20" 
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
              onClick={() => {
                setPage(p => Math.min(pagination.totalPages, p + 1));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              disabled={pagination.page === pagination.totalPages}
              className="h-14 px-8 rounded-2xl bg-white/5 border border-white/10 hover:bg-emerald-500/10 hover:text-emerald-500 disabled:opacity-20 text-[10px] font-black uppercase tracking-widest transition-all"
            >
              Next Sector
            </Button>
          </div>
        </div>
      )}

      <CourseForm 
        open={isFormOpen} 
        onOpenChange={setIsFormOpen} 
        onSubmit={handleSubmit}
        initialData={selectedCourse}
        isLoading={createCourse.isPending || updateCourse.isPending}
      />

      <CurriculumBuilder 
        open={isCurriculumOpen}
        onOpenChange={setIsCurriculumOpen}
        course={selectedCourse}
      />
    </div>
  );
}
