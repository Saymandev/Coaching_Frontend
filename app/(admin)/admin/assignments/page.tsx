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
  Search, 
  ChevronRight,
  ShieldCheck,
  Activity
} from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

export default function AssignmentsPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);
  const [isSubmissionsOpen, setIsSubmissionsOpen] = useState(false);
  const [gradingAssignment, setGradingAssignment] = useState<Assignment | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCourse, setSelectedCourse] = useState<string>('all');
  const [selectedBatch, setSelectedBatch] = useState<string>('all');

  const { toast } = useToast();
  const { user } = useAuthStore();
  const isTeacher = user?.role?.toLowerCase() === 'teacher';

  const { 
    assignments, 
    isLoading, 
    createAssignment, 
    deleteAssignment 
  } = useAssignments();

  const { courses } = useCourses();
  const { batches } = useBatches();

  // Smart Filter: If teacher, only show their batches
  const availableBatches = isTeacher 
    ? batches?.filter((b: any) => b.teacher === user?._id || b.teacher?._id === user?._id)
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
      // updateAssignment.mutate(...) // If needed, but createAssignment is enough for now or I can add update
      // For now, let's just use create or assume update exists if I add it to hook
      toast({ title: "Operation Restricted", description: "Partial updates are currently in development." });
    } else {
      createAssignment.mutate(data, {
        onSuccess: () => setIsModalOpen(false),
      });
    }
  };

  const filteredData = (assignments || []).filter((a: Assignment) => {
    const matchesSearch = a.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         a.course?.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCourse = selectedCourse === 'all' || a.course?._id === selectedCourse || a.course === selectedCourse;
    const matchesBatch = selectedBatch === 'all' || a.batch?._id === selectedBatch || a.batch === selectedBatch;
    
    return matchesSearch && matchesCourse && matchesBatch;
  });

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Sector Header */}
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

      {/* Control Strip */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1 group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-emerald-500 transition-colors" />
          <input 
            placeholder="FILTER BY TASK DESIGNATION OR CURRICULUM..."
            className="w-full bg-white/5 border border-white/10 focus:border-emerald-500/40 rounded-2xl h-14 pl-12 pr-6 outline-none transition-all text-[10px] font-black tracking-widest placeholder:text-muted-foreground/30"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="flex flex-wrap gap-4">
            <Select value={selectedCourse} onValueChange={setSelectedCourse}>
                <SelectTrigger className="h-14 w-[200px] bg-white/5 border-white/10 rounded-2xl text-[10px] font-black uppercase tracking-widest">
                    <SelectValue placeholder="COURSE SELECT" />
                </SelectTrigger>
                <SelectContent className="bg-[#0a0a0a] border-white/10">
                    <SelectItem value="all">ALL COURSES</SelectItem>
                    {availableCourses?.map((c: any) => (
                        <SelectItem key={c._id} value={c._id}>{c.title}</SelectItem>
                    ))}
                </SelectContent>
            </Select>

            <Select value={selectedBatch} onValueChange={setSelectedBatch} disabled={selectedCourse === 'all'}>
                <SelectTrigger className="h-14 w-[200px] bg-white/5 border-white/10 rounded-2xl text-[10px] font-black uppercase tracking-widest">
                    <SelectValue placeholder="BATCH SELECT" />
                </SelectTrigger>
                <SelectContent className="bg-[#0a0a0a] border-white/10">
                    <SelectItem value="all">ALL BATCHES</SelectItem>
                    {availableBatches?.filter((b: any) => b.course === selectedCourse || b.course?._id === selectedCourse).map((b: any) => (
                        <SelectItem key={b._id} value={b._id}>{b.name}</SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </div>

        <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-2xl px-4 h-14 shrink-0">
           <Activity className="h-4 w-4 text-emerald-500" />
           <span className="text-[10px] font-black uppercase tracking-widest">{filteredData.length} ACTIVE TASKS</span>
        </div>
      </div>

      {/* Main Table HUD */}
      <AssignmentTable 
        assignments={filteredData} 
        isLoading={isLoading} 
        onEdit={handleEdit} 
        onDelete={handleDelete}
        onManageSubmissions={handleManageSubmissions}
        isDeletingId={deleteAssignment.isPending ? 'pending' : undefined} 
      />

      <SubmissionsManager 
        assignment={gradingAssignment}
        open={isSubmissionsOpen}
        onOpenChange={setIsSubmissionsOpen}
      />

      {/* Task Configuration Modal */}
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

// No dummy toast needed anymore
