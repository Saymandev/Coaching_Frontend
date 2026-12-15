'use client';

import { Exam } from '@/types/exam';
import { useState } from 'react';
import { ExamQuestionPreview } from './exam-question-preview';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { 
  MoreHorizontal, 
  Edit2,
  Eye, 
  Trash2, 
  Clock, 
  Layout, 
  Activity,
  CheckCircle2,
  Calendar,
  ShieldCheck,
  Loader2
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface ExamTableProps {
  exams: Exam[];
  isLoading: boolean;
  onClassify?: (exam: Exam) => void;
  onEdit: (exam: Exam) => void;
  onDelete: (id: string) => void;
  onViewResults?: (examId: string) => void;
  onUnblockStudent?: (exam: Exam) => void;
  isDeletingId?: string;
  isFetchingExamId?: string | null;
}

export const ExamTable = ({ exams, isLoading, onClassify, onEdit, onDelete, onViewResults, onUnblockStudent, isDeletingId, isFetchingExamId }: ExamTableProps) => {
  const [previewExam, setPreviewExam] = useState<Exam | null>(null);
  const getStatusBadge = (status: string) => {
    const s = status.toLowerCase();
    switch (s) {
      case 'draft':
        return <Badge variant="outline" className="bg-muted/50 border-border text-muted-foreground font-black text-[9px] tracking-widest px-2 py-0.5 uppercase">Draft</Badge>;
      case 'published':
      case 'scheduled':
        return <Badge className="bg-blue-500/10 text-blue-400 border-blue-500/20 font-black text-[9px] tracking-widest px-2 py-0.5 uppercase">Scheduled</Badge>;
      case 'ongoing':
        return <Badge className="bg-brand-500/10 text-brand-400 border-brand-500/20 font-black text-[9px] tracking-widest px-2 py-0.5 uppercase animate-pulse">Ongoing</Badge>;
      case 'completed':
        return <Badge className="bg-muted text-foreground border-border font-black text-[9px] tracking-widest px-2 py-0.5 uppercase">Completed</Badge>;
      default:
        return <Badge className="bg-muted/50 text-muted-foreground uppercase">{status}</Badge>;
    }
  };

  if (isLoading) {
    return (
      <div className="w-full h-96 flex flex-col items-center justify-center gap-4 border border-border/50 rounded-[2rem] bg-muted/50">
        <Activity className="h-8 w-8 text-brand-500 animate-spin" />
        <span className="text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground">Synchronizing Assessment Ledger...</span>
      </div>
    );
  }

  return (
    <div className="rounded-[2rem] border border-border/50 bg-background/40 backdrop-blur-xl overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="border-border/50 hover:bg-transparent px-6">
            <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground pl-8 h-16">Assessment Designation</TableHead>
            <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground h-16 text-center">Context (Course/Batch)</TableHead>
            <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground h-16 text-center">Temporal Index</TableHead>
            <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground h-16 text-center">Status</TableHead>
            <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground pr-8 h-16 text-right">Operation</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {exams.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="h-64 text-center border-border/50">
                <div className="flex flex-col items-center justify-center gap-2 opacity-20">
                  <Layout className="h-12 w-12" />
                  <span className="text-xs font-black uppercase tracking-widest">No Examinations Indexed</span>
                </div>
              </TableCell>
            </TableRow>
          ) : (
            exams.map((exam) => (
              <TableRow key={exam._id} className="border-border/50 hover:bg-muted/50 transition-colors h-20 group">
                <TableCell className="pl-8">
                  <div className="flex flex-col">
                    <span className="text-sm font-black uppercase italic tracking-tighter group-hover:text-brand-500 transition-colors">{exam.title}</span>
                    <span className="text-[9px] font-bold text-muted-foreground/60 uppercase tracking-widest flex items-center gap-2 mt-1">
                      <Clock className="h-3 w-3" /> {exam.durationMinutes} Minutes Duration
                    </span>
                    {onClassify && exam.examMode !== 'pdf_omr' && (
                      <ClassificationAction exam={exam} disabled={!!isFetchingExamId} open={onClassify}/>
                    )}
                  </div>
                </TableCell>
                <TableCell className="text-center">
                  <div className="inline-flex flex-col gap-1">
                    <span className="text-[10px] font-black uppercase tracking-widest text-foreground/80">{exam.course?.title}</span>
                    <div className="flex flex-wrap items-center justify-center gap-1 mt-1 max-w-[150px]">
                      {exam.batches && exam.batches.length > 0 ? (
                        exam.batches.map(b => (
                          <span key={b._id} className="text-[8px] font-bold uppercase text-brand-500/80 bg-brand-500/10 px-2 py-0.5 rounded-full border border-brand-500/20 whitespace-nowrap">
                            {b.name}
                          </span>
                        ))
                      ) : (
                        <span className="text-[9px] font-bold uppercase text-brand-500/60 bg-brand-500/5 px-2 py-0.5 rounded-full border border-brand-500/10 whitespace-nowrap">
                          {exam.batch?.name || 'No Batch'}
                        </span>
                      )}
                    </div>
                  </div>
                </TableCell>
                <TableCell className="text-center">
                   <div className="inline-flex flex-col items-center">
                      <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground">
                         <Calendar className="h-3 w-3 text-brand-500" />
                         {new Date(exam.startTime).toLocaleDateString()}
                      </div>
                      <div className="text-[9px] font-black text-muted-foreground uppercase tracking-widest mt-1">
                         {new Date(exam.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {new Date(exam.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                   </div>
                </TableCell>
                <TableCell className="text-center">
                  {getStatusBadge(exam.status)}
                </TableCell>
                <TableCell className="text-right pr-8">
                  <div className="inline-flex items-center gap-1">
                  <Button type="button" variant="ghost" size="icon" aria-label={`Preview questions: ${exam.title}`} title="Preview questions" onClick={() => setPreviewExam(exam)}><Eye className="h-4 w-4" /></Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="h-10 w-10 p-0 hover:bg-muted rounded-xl">
                        <MoreHorizontal className="h-5 w-5" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="bg-background border-border text-foreground rounded-2xl p-2 shadow-2xl">
                      <DropdownMenuItem 
                        onClick={() => onViewResults?.(exam._id)}
                        className="rounded-xl focus:bg-brand-500/10 focus:text-brand-500 gap-3 cursor-pointer py-3 h-10 px-4"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        <span className="text-[10px] font-black uppercase tracking-widest">Mark Results</span>
                      </DropdownMenuItem>
                      <DropdownMenuItem onSelect={() => setPreviewExam(exam)} className="rounded-xl focus:bg-muted gap-3 cursor-pointer py-3 h-10 px-4 mt-1">
                        <Eye className="h-4 w-4 text-brand-500" />
                        <span className="text-[10px] font-black uppercase tracking-widest">Preview Questions</span>
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        onClick={(e) => {
                          e.preventDefault();
                          onEdit(exam);
                        }}
                        disabled={isFetchingExamId === exam._id}
                        className="rounded-xl focus:bg-brand-500 focus:text-black gap-3 cursor-pointer py-3 h-10 px-4 mt-1"
                      >
                        {isFetchingExamId === exam._id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Edit2 className="h-4 w-4" />
                        )}
                        <span className="text-[10px] font-black uppercase tracking-widest">
                          {isFetchingExamId === exam._id ? 'Fetching...' : 'Update'}
                        </span>
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        onClick={() => onDelete(exam._id)}
                        disabled={isDeletingId === exam._id}
                        className="rounded-xl focus:bg-red-500 focus:text-white gap-3 cursor-pointer py-3 h-10 px-4 mt-1"
                      >
                        <Trash2 className="h-4 w-4" />
                        <span className="text-[10px] font-black uppercase tracking-widest">
                          {isDeletingId === exam._id ? 'Expunging...' : 'Expunge'}
                        </span>
                      </DropdownMenuItem>
                      {onUnblockStudent && (
                        <DropdownMenuItem 
                          onClick={() => onUnblockStudent(exam)}
                          className="rounded-xl focus:bg-orange-500 focus:text-white gap-3 cursor-pointer py-3 h-10 px-4 mt-1 text-orange-500"
                        >
                          <ShieldCheck className="h-4 w-4" />
                          <span className="text-[10px] font-black uppercase tracking-widest">
                            Unblock Student
                          </span>
                        </DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
      {previewExam && <ExamQuestionPreview key={previewExam._id} exam={previewExam} onClose={() => setPreviewExam(null)} />}
    </div>
  );
};

function ClassificationAction({exam, disabled, open}: {
  exam: Exam & {classification?: {assigned: number; total: number}};
  disabled: boolean;
  open: (exam: Exam) => void;
}) {
  const stats = exam.classification;
  const complete = !!stats?.total && stats.assigned === stats.total;
  const action = complete ? 'View' : stats?.assigned ? 'Continue' : 'Classify';
  return <div className="mt-2 flex flex-wrap items-center gap-2">
    <Button type="button" size="sm" variant={complete ? 'outline' : 'default'}
      aria-label={action + ' classification for ' + exam.title} disabled={disabled || stats?.total === 0}
      onClick={() => open(exam)}>{action}</Button>
    {stats && <span className={complete ? 'text-xs text-emerald-700 dark:text-emerald-400' : 'text-xs text-muted-foreground'}>
      {stats.assigned}/{stats.total} · {complete ? 'Completed' : stats.assigned ? 'In progress' : 'Unclassified'}
    </span>}
  </div>;
}
