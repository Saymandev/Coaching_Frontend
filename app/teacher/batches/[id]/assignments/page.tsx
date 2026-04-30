'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { 
  ClipboardList, 
  Plus, 
  ChevronRight, 
  ArrowLeft,
  LayoutGrid,
  Zap,
  Target,
  Award
} from 'lucide-react';
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { AssignmentService } from '@/services/assignment-service';
import { BatchService } from '@/services/batch-service';
import { AssignmentTable } from '@/modules/assignment/components/assignment-table';
import { AssignmentForm } from '@/modules/assignment/components/assignment-form';
import { SubmissionsManager } from '@/modules/assignment/components/submissions-manager';
import { Assignment } from '@/types/assignment';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';

export default function BatchAssignmentsPage() {
  const params = useParams();
  const batchId = params.id as string;
  const router = useRouter();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState<Assignment | undefined>(undefined);
  const [selectedAssignmentForSubmissions, setSelectedAssignmentForSubmissions] = useState<Assignment | null>(null);

  // Fetch batch details to get course context
  const { data: batch, isLoading: isBatchLoading } = useQuery({
    queryKey: ['batch', batchId],
    queryFn: () => BatchService.getById(batchId),
    enabled: !!batchId
  });

  // Fetch assignments for this batch
  const { data: assignments = [], isLoading: isAssignmentsLoading } = useQuery({
    queryKey: ['batch-assignments', batchId],
    queryFn: async () => {
      const data = await AssignmentService.getBatchAssignments(batchId);
      // Handle both paginated { data: [...] } and plain array responses
      return Array.isArray(data) ? data : (data?.data || []);
    },
    enabled: !!batchId
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => AssignmentService.create({ ...data, batch: batchId, course: batch?.course?._id }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['batch-assignments', batchId] });
      setIsFormOpen(false);
      toast({ title: "Task Deployed", description: "Assignment node has been successfully injected into the curriculum." });
    }
  });

  const updateMutation = useMutation({
    mutationFn: (data: any) => AssignmentService.update(editingAssignment!._id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['batch-assignments', batchId] });
      setIsFormOpen(false);
      setEditingAssignment(undefined);
      toast({ title: "Parameters Calibrated", description: "Assignment node has been successfully updated." });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => AssignmentService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['batch-assignments', batchId] });
      toast({ title: "Node Decommissioned", description: "Assignment has been purged from the active matrix." });
    }
  });

  const handleEdit = (assignment: Assignment) => {
    setEditingAssignment(assignment);
    setIsFormOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm("Confirm node decommission? This action is irreversible.")) {
      deleteMutation.mutate(id);
    }
  };

  const isLoading = isBatchLoading || isAssignmentsLoading;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Navigation HUD */}
      <div className="flex items-center justify-between">
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={() => router.back()}
          className="hover:bg-white/5 text-muted-foreground hover:text-white transition-all gap-2 -ml-2"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Intelligence Matrix
        </Button>
        <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 font-black text-[8px] tracking-[0.2em] px-4 py-1 rounded-full uppercase italic">
           Sector Lockdown: Verified Personnel Only
        </Badge>
      </div>

      {/* Header HUD */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-emerald-500">
             <ClipboardList className="h-4 w-4" />
             <span className="text-[10px] font-black uppercase tracking-[0.3em]">Batch Evaluation Sector</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-black tracking-tighter uppercase italic leading-none">
            {batch?.name} <br/> <span className="text-emerald-500 not-italic text-2xl md:text-4xl">Assignment Terminal</span>
          </h1>
          <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground uppercase tracking-widest bg-white/5 py-1 px-3 rounded-full border border-white/5 w-fit">
            Curriculum Node <ChevronRight className="h-3 w-3" /> Evaluation Suite
          </div>
        </div>

        <Button 
          onClick={() => {
            setEditingAssignment(undefined);
            setIsFormOpen(true);
          }}
          className="h-14 px-8 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-black text-[10px] font-black uppercase tracking-[0.3em] transition-all gap-3 shadow-xl shadow-emerald-500/20"
        >
           Deploy New Task <Plus className="h-4 w-4" />
        </Button>
      </div>

      {/* Analytics Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
         <Card className="bg-[#0a0a0a] border-white/5 rounded-[2rem] p-6 space-y-4 group hover:border-emerald-500/30 transition-all duration-500">
            <div className="flex items-center justify-between">
               <div className="h-10 w-10 rounded-xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
                  <Zap className="h-5 w-5 text-emerald-500" />
               </div>
            </div>
            <div className="space-y-1">
               <span className="text-[8px] font-black text-muted-foreground uppercase tracking-widest">Total Indexed</span>
               <h3 className="text-2xl font-black italic tracking-tighter">{assignments.length} Tasks</h3>
            </div>
         </Card>

         <Card className="bg-[#0a0a0a] border-white/5 rounded-[2rem] p-6 space-y-4 group hover:border-blue-500/30 transition-all duration-500">
            <div className="flex items-center justify-between">
               <div className="h-10 w-10 rounded-xl bg-blue-500/10 flex items-center justify-center border border-blue-500/20">
                  <Target className="h-5 w-5 text-blue-500" />
               </div>
            </div>
            <div className="space-y-1">
               <span className="text-[8px] font-black text-muted-foreground uppercase tracking-widest">Average Max Points</span>
               <h3 className="text-2xl font-black italic tracking-tighter">
                  {assignments.length > 0 ? Math.round(assignments.reduce((acc: number, a: any) => acc + a.maxMarks, 0) / assignments.length) : 0} XP
               </h3>
            </div>
         </Card>

         <Card className="bg-[#0a0a0a] border-white/5 rounded-[2rem] p-6 col-span-2 flex items-center justify-between bg-[radial-gradient(circle_at(100%_0%),#10b98110,transparent_50%)]">
            <div className="space-y-1">
               <span className="text-[8px] font-black text-muted-foreground uppercase tracking-widest">Academic Status</span>
               <h3 className="text-xl font-black uppercase italic tracking-tighter text-emerald-500">Synchronized With Global Curriculum</h3>
            </div>
            <Award className="h-10 w-10 text-emerald-500 opacity-20" />
         </Card>
      </div>

      {/* Main Terminal Grid */}
      <div className="animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-300">
        <AssignmentTable 
          assignments={assignments}
          isLoading={isLoading}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onManageSubmissions={(assignment) => setSelectedAssignmentForSubmissions(assignment)}
          isDeletingId={deleteMutation.isPending ? 'deleting' : undefined}
        />
      </div>

      {/* Tactical Modals */}
      <AssignmentForm 
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        onSubmit={(data) => editingAssignment ? updateMutation.mutate(data) : createMutation.mutate(data)}
        initialData={editingAssignment}
        isLoading={createMutation.isPending || updateMutation.isPending}
      />

      <SubmissionsManager 
        open={!!selectedAssignmentForSubmissions}
        onOpenChange={(open) => !open && setSelectedAssignmentForSubmissions(null)}
        assignment={selectedAssignmentForSubmissions}
      />
    </div>
  );
}
