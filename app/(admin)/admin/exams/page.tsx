'use client';

import { useToast } from '@/hooks/use-toast';
import { useEffect, useState } from 'react';
import { useExams } from '@/hooks/api/use-exams';
import { ExamTable } from '@/modules/exam/components/exam-table';
import { parseGeneratorSeed, GeneratorSeed } from '@/lib/academic-intelligence-recommendation';
import { ExamForm, ClassificationDialog } from '@/modules/exam/components/exam-form';
import { UnblockStudentModal } from '@/modules/exam/components/unblock-student-modal';
import { ExamService } from '@/services/exam-service';
import { Exam, ExamFormData } from '@/types/exam';
import { 
  Plus, 
  Search, 
  Filter, 
  ChevronRight,
  ShieldCheck,
  FileQuestion,
  Activity
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { useDebounce } from '@/hooks/use-debounce';
import { useCourses } from '@/hooks/api/use-courses';
import { useBatches } from '@/hooks/api/use-batches';
import { MatrixFilter, FilterField } from '@/components/shared/matrix-filter';
import { MatrixPagination } from '@/components/shared/matrix-pagination';
import { BookOpen, LayoutGrid, FileText, Calendar } from 'lucide-react';

export default function ExamsPage() {
  const { toast } = useToast();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [generatorSeed,setGeneratorSeed]=useState<GeneratorSeed|undefined>();
  useEffect(()=>{
    const url=new URL(window.location.href);
    const seed=parseGeneratorSeed(url.searchParams);
    if(!seed)return;
    setGeneratorSeed(seed);setSelectedExam(null);setIsModalOpen(true);
    ['smartBatch','smartStrategy','smartCount','smartSubject','smartPaper','smartChapter'].forEach(k=>url.searchParams.delete(k));
    window.history.replaceState(window.history.state,'',url.pathname+url.search+url.hash);
  },[]);
  const [isUnblockModalOpen, setIsUnblockModalOpen] = useState(false);
  const [selectedExam, setSelectedExam] = useState<Exam | null>(null);
  const [selectedExamForUnblock, setSelectedExamForUnblock] = useState<Exam | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [courseId, setCourseId] = useState<string>('all');
  const [batchId, setBatchId] = useState<string>('all');
  const [examType, setExamType] = useState<string>('all');
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(searchTerm, 500);

  const { courses } = useCourses();
  const { batches } = useBatches();

  const { 
    exams, 
    pagination,
    isLoading, 
    createExam, 
    updateExam, 
    deleteExam 
  } = useExams({ 
    page, 
    limit: 10,
    search: debouncedSearch,
    course: courseId === 'all' ? undefined : courseId,
    batch: batchId === 'all' ? undefined : batchId,
    type: examType === 'all' ? undefined : examType
  });

  const examFilterFields: FilterField[] = [
    {
      id: 'courseId',
      label: 'Course',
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
      id: 'type',
      label: 'Exam Type',
      type: 'select',
      icon: FileText,
      options: [
        { label: 'MCQ', value: 'mcq' },
        { label: 'Written', value: 'written' }
      ]
    }
  ];

  const handleFilterChange = (newFilters: Record<string, any>) => {
    setSearchTerm(newFilters.search ?? '');
    setCourseId(newFilters.courseId ?? 'all');
    setBatchId(newFilters.batchId ?? 'all');
    setExamType(newFilters.type ?? 'all');
    setPage(1);
  };

  const [isFetchingExamId, setIsFetchingExamId] = useState<string | null>(null);

  const [classifyExam, setClassifyExam] = useState<Exam | null>(null);
  const handleEdit = async (exam: Exam, classify = false) => {
    try {
      setIsFetchingExamId(exam._id);
      // The list endpoint strips questions for optimization, so fetch the full exam before editing
      const fullExam = await ExamService.getById(exam._id);
      setGeneratorSeed(undefined);
      if (classify) { setClassifyExam(fullExam); return; }
      setSelectedExam(fullExam);
      setIsModalOpen(true);
    } catch (e) {
      console.error('Failed to fetch full exam details', e);
      toast({
        title: 'Could not load the latest exam',
        description: 'Editing is blocked to protect saved questions and answers. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsFetchingExamId(null);
    }
  };

  const handleUnblockStudent = (exam: Exam) => {
    setSelectedExamForUnblock(exam);
    setIsUnblockModalOpen(true);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this exam? This action cannot be undone.')) {
      deleteExam.mutate(id);
    }
  };

  const handleFormSubmit = (data: ExamFormData) => {
    if (selectedExam) {
      updateExam.mutate(
        { id: selectedExam._id, data },
        { onSuccess: () => setIsModalOpen(false) }
      );
    } else {
      createExam.mutate(data, {
        onSuccess: () => setIsModalOpen(false),
      });
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* BATCH Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b border-border/50 pb-8">
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-brand-500">
             <ShieldCheck className="h-4 w-4" />
             <span className="text-[10px] font-black uppercase tracking-[0.3em]">Exams</span>
          </div>
          <h1 className=" text-2xl sm:text-3xl font-semibold tracking-tight">
            Exams
          </h1>
          <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground uppercase tracking-widest bg-muted/50 py-1 px-3 rounded-full border border-border/50 w-fit">
            Exams <ChevronRight className="h-3 w-3" /> List
          </div>
        </div>
        
        <Button 
          onClick={() => {
            setGeneratorSeed(undefined);
            setSelectedExam(null);
            setIsModalOpen(true);
          }}
          className="h-16 px-10 rounded-2xl bg-brand-500 hover:bg-brand-600 text-black text-[11px] font-black uppercase tracking-[0.2em] shadow-2xl shadow-brand-500/20 gap-4"
        >
          <Plus className="h-5 w-5" /> Create Exam
        </Button>
      </div>

      {/* Filters */}
      <MatrixFilter 
        fields={examFilterFields}
        onFilterChange={handleFilterChange}
        initialFilters={{
          search: searchTerm,
          courseId,
          batchId,
          type: examType
        }}
        placeholder="Search exams..."
      />

      {/* Main Table */}
      {classifyExam && <ClassificationDialog exam={classifyExam} back={() => setClassifyExam(null)} saved={() => setClassifyExam(null)}/>}
      <ExamTable 
        onClassify={exam => void handleEdit(exam, true)}
        exams={exams} 
        isLoading={isLoading} 
        onEdit={handleEdit} 
        onDelete={handleDelete}
        onUnblockStudent={handleUnblockStudent}
        isDeletingId={deleteExam.isPending ? 'pending' : undefined} 
        isFetchingExamId={isFetchingExamId}
      />

      <MatrixPagination 
        page={pagination?.page || 1}
        totalPages={pagination?.totalPages || 1}
        total={pagination?.total || 0}
        onPageChange={setPage}
        label="Exams"
      />

      {/* Exam Configuration Modal */}
      {isModalOpen && (
        <ExamForm 
          open={isModalOpen} 
          onOpenChange={(open) => {
            setIsModalOpen(open);
            if (!open) {setSelectedExam(null);setGeneratorSeed(undefined);}
          }} 
          onSubmit={handleFormSubmit}
          initialData={selectedExam}
          enableAcademicBuilder
          classificationManagedExternally
          generatorSeed={generatorSeed}
          isLoading={createExam.isPending || updateExam.isPending}
        />
      )}

      <UnblockStudentModal 
        isOpen={isUnblockModalOpen}
        onClose={() => {
          setIsUnblockModalOpen(false);
          setSelectedExamForUnblock(null);
        }}
        examId={selectedExamForUnblock?._id || null}
        examTitle={selectedExamForUnblock?.title || ''}
      />
    </div>
  );
}
