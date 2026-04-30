'use client';

import { 
  Briefcase, 
  Search, 
  ChevronRight,
  GraduationCap,
  ClipboardList,
  Target,
  Trophy,
  Zap,
  ArrowRight,
  Plus
} from 'lucide-react';
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api-client';
import { Skeleton } from '@/components/ui/skeleton';
import { useState } from 'react';
import { useTeacherProfile } from '@/hooks/api/use-teacher';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ExamTable } from '@/modules/exam/components/exam-table';
import { AssignmentTable } from '@/modules/assignment/components/assignment-table';
import { useRouter } from 'next/navigation';

export default function GlobalEvaluationsPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const { data: profile } = useTeacherProfile();
  const router = useRouter();

  // Fetch Exams
  const { data: exams = [], isLoading: isExamsLoading } = useQuery({
    queryKey: ['global-exams', profile?._id],
    queryFn: async () => {
      const { data } = await api.get('/exam', { 
        params: { teacher: profile?._id } 
      });
      // Handle both paginated { data: [...] } and plain array responses
      return Array.isArray(data) ? data : (data?.data || []);
    },
    enabled: !!profile?._id
  });

  // Fetch Assignments
  const { data: assignments = [], isLoading: isAssignmentsLoading } = useQuery({
    queryKey: ['global-assignments', profile?._id],
    queryFn: async () => {
      const { data } = await api.get('/assignment', { 
        params: { teacher: profile?._id } 
      });
      // Handle both paginated { data: [...] } and plain array responses
      return Array.isArray(data) ? data : (data?.data || []);
    },
    enabled: !!profile?._id
  });

  const filteredExams = exams.filter((e: any) => 
    e.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredAssignments = assignments.filter((a: any) => 
    a.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const isLoading = isExamsLoading || isAssignmentsLoading;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header HUD */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-blue-500">
             <Trophy className="h-4 w-4" />
             <span className="text-[10px] font-black uppercase tracking-[0.3em]">Institutional Evaluation: Global Oversight</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-black tracking-tighter uppercase italic leading-none">
            Academic <br/> <span className="text-blue-500 not-italic">Evaluation Hub</span>
          </h1>
          <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground uppercase tracking-widest bg-white/5 py-1 px-3 rounded-full border border-white/5 w-fit">
            Assessment Matrix <ChevronRight className="h-3 w-3" /> All Evaluative Tasks
          </div>
        </div>

        <div className="relative group w-full md:w-[350px]">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-blue-500 transition-colors" />
          <input 
            placeholder="PROBE EVALUATIVE NODES..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white/5 border border-white/10 focus:border-blue-500/40 rounded-2xl h-14 pl-12 pr-6 outline-none transition-all text-[9px] font-black tracking-widest placeholder:text-muted-foreground/30 uppercase"
          />
        </div>
      </div>

      {/* Analytics Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         <Card className="bg-[#0a0a0a] border-white/5 rounded-[2rem] p-8 space-y-4 group hover:border-amber-500/30 transition-all duration-500">
            <div className="flex items-center justify-between">
               <div className="h-12 w-12 rounded-2xl bg-amber-500/10 flex items-center justify-center border border-amber-500/20">
                  <GraduationCap className="h-6 w-6 text-amber-500" />
               </div>
               <Badge className="bg-amber-500/10 text-amber-500 border-none text-[8px] font-black">EXAMS</Badge>
            </div>
            <div className="space-y-1">
               <span className="text-[8px] font-black text-muted-foreground uppercase tracking-widest">Active Assessments</span>
               <h3 className="text-3xl font-black italic tracking-tighter">{exams.length} Institutional Exams</h3>
            </div>
         </Card>

         <Card className="bg-[#0a0a0a] border-white/5 rounded-[2rem] p-8 space-y-4 group hover:border-emerald-500/30 transition-all duration-500">
            <div className="flex items-center justify-between">
               <div className="h-12 w-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
                  <ClipboardList className="h-6 w-6 text-emerald-500" />
               </div>
               <Badge className="bg-emerald-500/10 text-emerald-500 border-none text-[8px] font-black">TASKS</Badge>
            </div>
            <div className="space-y-1">
               <span className="text-[8px] font-black text-muted-foreground uppercase tracking-widest">Curriculum Tasks</span>
               <h3 className="text-3xl font-black italic tracking-tighter">{assignments.length} Scholarly Assignments</h3>
            </div>
         </Card>

         <Card className="bg-[#0a0a0a] border-white/5 rounded-[2rem] p-8 space-y-4 group hover:border-blue-500/30 transition-all duration-500">
            <div className="flex items-center justify-between">
               <div className="h-12 w-12 rounded-2xl bg-blue-500/10 flex items-center justify-center border border-blue-500/20">
                  <Target className="h-6 w-6 text-blue-500" />
               </div>
            </div>
            <div className="space-y-1">
               <span className="text-[8px] font-black text-muted-foreground uppercase tracking-widest">Global Status</span>
               <h3 className="text-3xl font-black italic tracking-tighter">Synchronized</h3>
            </div>
         </Card>
      </div>

      {/* Main Terminal Grid */}
      <Tabs defaultValue="exams" className="w-full">
        <TabsList className="bg-white/5 border border-white/10 p-1 rounded-2xl h-16 w-full md:w-auto grid grid-cols-2">
          <TabsTrigger value="exams" className="rounded-xl data-[state=active]:bg-blue-500 data-[state=active]:text-black text-[10px] font-black uppercase tracking-widest gap-2">
            <GraduationCap className="h-4 w-4" /> Examinations
          </TabsTrigger>
          <TabsTrigger value="assignments" className="rounded-xl data-[state=active]:bg-emerald-500 data-[state=active]:text-black text-[10px] font-black uppercase tracking-widest gap-2">
            <ClipboardList className="h-4 w-4" /> Assignments
          </TabsTrigger>
        </TabsList>

        <TabsContent value="exams" className="mt-8">
          <ExamTable 
            exams={filteredExams}
            isLoading={isExamsLoading}
            onEdit={(exam) => router.push(`/teacher/batches/${exam.batch?._id || exam.batch}/exams`)}
            onDelete={() => {}}
            onViewResults={(examId) => {
              const exam = exams.find((e: any) => e._id === examId);
              router.push(`/teacher/batches/${exam.batch?._id || exam.batch}/exams/${examId}/results`);
            }}
          />
        </TabsContent>

        <TabsContent value="assignments" className="mt-8">
          <AssignmentTable 
            assignments={filteredAssignments}
            isLoading={isAssignmentsLoading}
            onEdit={(assignment) => router.push(`/teacher/batches/${assignment.batch?._id || assignment.batch}/assignments`)}
            onDelete={() => {}}
            onManageSubmissions={(assignment) => router.push(`/teacher/batches/${assignment.batch?._id || assignment.batch}/assignments`)}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
