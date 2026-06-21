'use client';

import { Assignment } from '@/types/assignment';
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
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { 
  MoreHorizontal, 
  Pencil, 
  Trash2, 
  Calendar, 
  Layout, 
  Activity,
  Award,
  BookOpen,
  FileText,
  GraduationCap
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface AssignmentTableProps {
  assignments: Assignment[];
  isLoading: boolean;
  onEdit: (assignment: Assignment) => void;
  onDelete: (id: string) => void;
  onManageSubmissions: (assignment: Assignment) => void;
  isDeletingId?: string;
}

export const AssignmentTable = ({ assignments, isLoading, onEdit, onDelete, onManageSubmissions, isDeletingId }: AssignmentTableProps) => {
  const getDeadlineStatus = (dueDate: string) => {
    const deadline = new Date(dueDate);
    const now = new Date();
    const diff = deadline.getTime() - now.getTime();
    
    if (diff < 0) return <Badge className="bg-red-500/10 text-red-500 border-red-500/20 font-black text-[9px] tracking-widest px-2 py-0.5 uppercase">Expired</Badge>;
    if (diff < 1000 * 60 * 60 * 24 * 2) return <Badge className="bg-orange-500/10 text-orange-500 border-orange-500/20 font-black text-[9px] tracking-widest px-2 py-0.5 uppercase">Urgent</Badge>;
    return <Badge className="bg-brand-500/10 text-brand-400 border-brand-500/20 font-black text-[9px] tracking-widest px-2 py-0.5 uppercase">Active</Badge>;
  };

  if (isLoading) {
    return (
      <div className="w-full h-96 flex flex-col items-center justify-center gap-4 border border-border/50 rounded-[2rem] bg-muted/50">
        <Activity className="h-8 w-8 text-brand-500 animate-spin" />
        <span className="text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground">Retrieving Assignment Ledger...</span>
      </div>
    );
  }

  return (
    <div className="rounded-[2rem] border border-border/50 bg-background/40 backdrop-blur-xl overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="border-border/50 hover:bg-transparent px-6 text-center">
            <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground pl-8 h-16 text-left">Task Designation</TableHead>
            <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground h-16">Context (Course/Batch)</TableHead>
            <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground h-16">Max Resolution (Marks)</TableHead>
            <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground h-16">Deadline Vector</TableHead>
            <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground pr-8 h-16 text-right">Operation</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {assignments.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="h-64 text-center border-border/50">
                <div className="flex flex-col items-center justify-center gap-2 opacity-20">
                  <Layout className="h-12 w-12" />
                  <span className="text-xs font-black uppercase tracking-widest">No Assignments Indexed</span>
                </div>
              </TableCell>
            </TableRow>
          ) : (
            assignments.map((assignment) => (
              <TableRow key={assignment._id} className="border-border/50 hover:bg-muted/50 transition-colors h-20 group">
                <TableCell className="pl-8">
                  <div className="flex flex-col">
                    <span className="text-sm font-black uppercase italic tracking-tighter group-hover:text-brand-500 transition-colors">{assignment.title}</span>
                    <span className="text-[9px] font-bold text-muted-foreground/60 uppercase tracking-widest flex items-center gap-2 mt-1 truncate max-w-[200px]">
                      <BookOpen className="h-3 w-3" /> {assignment.description}
                    </span>
                  </div>
                </TableCell>
                <TableCell className="text-center">
                  <div className="inline-flex flex-col gap-1">
                    <span className="text-[10px] font-black uppercase tracking-widest text-foreground/80">{assignment.course?.title}</span>
                    <span className="text-[9px] font-bold uppercase text-brand-500/60 bg-brand-500/5 px-2 py-0.5 rounded-full border border-brand-500/10">
                      {assignment.batch?.name}
                    </span>
                  </div>
                </TableCell>
                <TableCell className="text-center">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-muted/50 border border-border/50">
                    <Award className="h-3 w-3 text-brand-500" />
                    <span className="text-xs font-black italic">{assignment.maxMarks}</span>
                    <span className="text-[8px] font-black uppercase text-muted-foreground">Points</span>
                  </div>
                </TableCell>
                <TableCell className="text-center">
                   <div className="inline-flex flex-col items-center gap-1">
                      <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground">
                         <Calendar className="h-3 w-3 text-brand-500" />
                         {new Date(assignment.dueDate).toLocaleDateString()}
                      </div>
                      {getDeadlineStatus(assignment.dueDate)}
                   </div>
                </TableCell>
                <TableCell className="text-right pr-8">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="h-10 w-10 p-0 hover:bg-muted rounded-xl">
                        <MoreHorizontal className="h-5 w-5" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56 bg-card border-border p-2 rounded-xl">
                      <DropdownMenuItem 
                        onClick={() => onManageSubmissions(assignment)}
                        className="flex items-center gap-3 p-3 text-[10px] font-black uppercase tracking-widest text-brand-500 hover:bg-brand-500/10 rounded-lg cursor-pointer"
                      >
                        <GraduationCap className="h-4 w-4" /> Manage Submissions
                      </DropdownMenuItem>
                      <DropdownMenuSeparator className="bg-muted/50" />
                      <DropdownMenuItem 
                        onClick={() => onEdit(assignment)}
                        className="flex items-center gap-3 p-3 text-[10px] font-black uppercase tracking-widest text-white/70 hover:bg-muted/50 rounded-lg cursor-pointer"
                      >
                        <Pencil className="h-4 w-4" /> Edit Parameters
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        onClick={() => onDelete(assignment._id)} 
                        disabled={isDeletingId === assignment._id}
                        className="flex items-center gap-3 p-3 text-[10px] font-black uppercase tracking-widest text-red-500 hover:bg-red-500/10 rounded-lg cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" /> Expunge Task
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
};
