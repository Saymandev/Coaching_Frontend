import api from '@/lib/api-client';
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Calculator, CheckCircle2 } from 'lucide-react';
import { useStudents } from '@/hooks/api/use-students';
import { ResultService } from '@/services/result-service';
import { useToast } from '@/hooks/use-toast';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface OfflineEntryModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  examId: string;
  batchId: string;
  examTitle: string;
  totalMarks: number;
  existingResults?: any[]; // Optional: if not provided, fetched automatically
}

export function OfflineEntryModal({ open, onOpenChange, examId, batchId, examTitle, totalMarks, existingResults }: OfflineEntryModalProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStudent, setSelectedStudent] = useState<string | null>(null);
  const [marks, setMarks] = useState('');
  const eligibility=useQuery<{allowed:boolean;code:string;reason:string}>({
    queryKey:['offline-eligibility',examId,selectedStudent],queryFn:async({signal})=>(await api.get('/omr/eligibility',{params:{examId,studentId:selectedStudent},signal})).data,
    enabled:open&&!!selectedStudent,staleTime:0,retry:false,
  });
  const [localSubmittedIds, setLocalSubmittedIds] = useState<Set<string>>(new Set());
  
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { students, isLoading } = useStudents({ batchId, limit: 1000 });

  // Fetch existing results for this exam to filter out students who already have scores
  const { data: fetchedResults } = useQuery({
    queryKey: ['exam-results', examId],
    queryFn: () => ResultService.getExamResults(examId),
    enabled: open && !!examId, // Only fetch when modal is open
  });

  const allResults = existingResults?.length ? existingResults : (fetchedResults || []);
  const existingStudentIds = new Set(allResults.map((r: any) => r.student?._id || r.student));

  const eligibleStudents = students.filter((s: any) => 
    !existingStudentIds.has(s._id) &&
    !localSubmittedIds.has(s._id) &&
    ((s.user?.fullName || '').toLowerCase().includes((searchTerm || '').toLowerCase()) || 
     (s.studentId || '').toLowerCase().includes((searchTerm || '').toLowerCase()))
  );

  const submitMutation = useMutation({
    mutationFn: async () => {
      if (!selectedStudent || !marks || !eligibility.data?.allowed || eligibility.isFetching || eligibility.isError) throw new Error('Exam eligibility must be verified.');
      return ResultService.submitOfflineResult({
        examId,
        studentId: selectedStudent,
        marksObtained: Number(marks)
      });
    },
    onSuccess: () => {
      // Immediately track this student locally so they disappear from the list
      if (selectedStudent) {
        setLocalSubmittedIds(prev => new Set(prev).add(selectedStudent));
      }
      queryClient.invalidateQueries({ queryKey: ['exam-results', examId] });
      toast({
        title: "Marks saved",
        description: "The offline marks have been successfully committed to the database.",
      });
      setSelectedStudent(null);
      setMarks('');
      setSearchTerm('');
      // Keep modal open to allow rapid entry of multiple students
    },
    onError: (error: any) => {
      const errorMsg = error?.response?.data?.message || error?.message || "Failed to commit assessment.";
      toast({
        title: "Marks not saved",
        description: errorMsg,
        variant: "destructive",
        duration: 6000,
      });
      // Also go back to student selection so they can pick another student
      setSelectedStudent(null);
      setMarks('');
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!eligibility.data?.allowed || eligibility.isFetching || eligibility.isError) return;
    if (Number(marks) > totalMarks) {
      toast({
        title: "Validation Error",
        description: `Marks cannot exceed the total exam value of ${totalMarks}.`,
        variant: "destructive"
      });
      return;
    }
    submitMutation.mutate();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent onInteractOutside={(e) => e.preventDefault()} className="sm:max-w-[600px] bg-background border-border p-0 overflow-hidden rounded-[2rem]">
        <div className="absolute top-0 right-0 p-40 -m-20 bg-brand-500/[0.03] blur-[100px] rounded-full pointer-events-none" />
        
        <div className="p-8 pb-6">
          <DialogHeader>
            <DialogTitle className="text-2xl font-black uppercase tracking-tighter flex items-center gap-3">
               <Calculator className="h-6 w-6 text-brand-500" />
               Enter offline results
            </DialogTitle>
            <DialogDescription className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
               Enter marks for <span className="text-brand-500">{examTitle}</span>.
            </DialogDescription>
          </DialogHeader>
        </div>

        <div className="px-8 pb-8 space-y-6 relative z-10">
          {!selectedStudent ? (
             <div className="space-y-4">
                <div className="relative">
                   <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                   <Input 
                     placeholder="Search STUDENT by name or ID..."
                     value={searchTerm}
                     onChange={(e) => setSearchTerm(e.target.value)}
                     className="h-14 pl-12 bg-muted/50 border-border rounded-2xl text-xs font-bold uppercase tracking-widest focus:border-brand-500/50 transition-all"
                   />
                </div>
                
                <div className="max-h-[300px] overflow-y-auto space-y-2 pr-2 custom-scrollbar">
                   {isLoading ? (
                     <div className="text-center py-10 text-xs font-black uppercase text-muted-foreground/50">Loading students...</div>
                   ) : eligibleStudents.length === 0 ? (
                     <div className="text-center py-10 text-xs font-black uppercase text-muted-foreground/50">No eligible STUDENT found</div>
                   ) : (
                     eligibleStudents.map((student: any) => (
                       <button
                         key={student._id}
                         onClick={() => setSelectedStudent(student._id)}
                         className="w-full flex items-center justify-between p-3 rounded-2xl bg-muted/50 hover:bg-brand-500/10 border border-transparent hover:border-brand-500/20 transition-all text-left"
                       >
                         <div className="flex items-center gap-4">
                           <Avatar className="h-10 w-10 border border-border">
                              <AvatarImage src={student.user?.avatarUrl} />
                              <AvatarFallback className="bg-background text-[10px]">{student.user?.fullName?.[0]}</AvatarFallback>
                           </Avatar>
                           <div>
                             <p className="text-xs font-black uppercase tracking-wider">{student.user?.fullName}</p>
                             <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">{student.studentId}</p>
                           </div>
                         </div>
                         <div className="h-6 w-6 rounded-full bg-muted/50 flex items-center justify-center">
                            <CheckCircle2 className="h-3 w-3 text-muted-foreground" />
                         </div>
                       </button>
                     ))
                   )}
                </div>
             </div>
          ) : (
             <form onSubmit={handleSubmit} className="space-y-6">
                <div className="p-4 rounded-2xl bg-muted/50 border border-border flex items-center justify-between">
                   <div className="flex items-center gap-4">
                     <Avatar className="h-12 w-12 border border-border">
                        <AvatarImage src={students.find((s:any) => s._id === selectedStudent)?.user?.avatarUrl} />
                        <AvatarFallback className="bg-background text-[10px]">{students.find((s:any) => s._id === selectedStudent)?.user?.fullName?.[0]}</AvatarFallback>
                     </Avatar>
                     <div>
                       <p className="text-xs font-black uppercase tracking-wider">{students.find((s:any) => s._id === selectedStudent)?.user?.fullName}</p>
                       <p className="text-[9px] font-bold text-brand-500 uppercase tracking-widest">Selected student</p>
                     </div>
                   </div>
                   <Button 
                     type="button" 
                     variant="ghost" 
                     size="sm"
                     onClick={() => setSelectedStudent(null)}
                     className="text-[9px] font-black uppercase hover:bg-muted"
                   >
                      Change
                   </Button>
                </div>

                {(!eligibility.data?.allowed || eligibility.isFetching || eligibility.isError) && <div role="alert" className="rounded-xl border p-3 text-sm"><p>{eligibility.isFetching?'Checking exam-time eligibility…':eligibility.isError?'Could not verify eligibility.':eligibility.data?.reason}</p>{eligibility.isError&&<Button type="button" variant="outline" onClick={()=>void eligibility.refetch()}>Retry</Button>}</div>}
                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Marks Obtained (Out of {totalMarks})</label>
                   <Input 
                     type="number"
                     required
                     step="0.5"
                     min="0"
                     max={totalMarks}
                     disabled={!eligibility.data?.allowed || eligibility.isFetching || eligibility.isError}
                     value={marks}
                     onChange={(e) => setMarks(e.target.value)}
                     className="h-16 text-center text-xl font-black bg-muted/50 border-border focus:border-brand-500/50 rounded-2xl"
                     placeholder="0.0"
                   />
                </div>

                {eligibility.data?.allowed===true && !eligibility.isError && <Button 
                  type="submit" 
                  disabled={submitMutation.isPending || !marks || eligibility.isFetching}
                  className="w-full h-14 rounded-2xl bg-brand-500 text-black font-black uppercase tracking-[0.2em] hover:bg-brand-600 transition-all shadow-xl shadow-brand-500/20"
                >
                  {submitMutation.isPending ? 'Saving...' : 'Save marks'}
                </Button>}
             </form>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
