'use client';

import { Result } from '@/types/result';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { 
  Activity,
  Award,
  User,
  GraduationCap,
  Eye,
  ShieldCheck,
  Monitor,
  ScanLine,
  BookOpen,
  Layers
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Trash2, Send } from 'lucide-react';

interface ResultTableProps {
  results: Result[];
  isLoading: boolean;
  onViewDetails: (result: Result) => void;
  onDelete?: (id: string) => void;
  onSendSms?: (id: string) => void;
  isSendingSms?: boolean;
  selectedIds?: string[];
  onSelect?: (id: string) => void;
  onSelectAll?: (ids: string[]) => void;
  availableExams?: any[];
}

export const ResultTable = ({ 
  results, 
  isLoading, 
  onViewDetails, 
  onDelete,
  onSendSms,
  isSendingSms = false,
  selectedIds = [],
  onSelect,
  onSelectAll,
  availableExams
}: ResultTableProps) => {
  if (isLoading) {
    return (
      <div className="w-full h-64 flex flex-col items-center justify-center gap-4 border border-border/50 rounded-[2rem] bg-muted/50">
        <Activity className="h-8 w-8 text-brand-500 animate-spin" />
        <span className="text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground">Loading results...</span>
      </div>
    );
  }

  return (
    <div className="rounded-[2rem] border border-border/50 bg-background/40 backdrop-blur-xl overflow-hidden animate-in fade-in duration-500">
      <Table>
        <TableHeader>
          <TableRow className="border-border/50 hover:bg-transparent px-6">
            {onSelect && (
              <TableHead className="w-12 text-center h-16 pl-6">
                <Checkbox 
                  checked={results.length > 0 && selectedIds.length === results.length}
                  onCheckedChange={(checked) => {
                    if (onSelectAll) {
                      onSelectAll(checked ? results.map(r => r._id) : []);
                    }
                  }}
                  className="border-border data-[state=checked]:bg-brand-500 data-[state=checked]:border-brand-500"
                />
              </TableHead>
            )}
            <TableHead className={`text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground h-16 ${onSelect ? 'pl-4' : 'pl-8'}`}>Academic STUDENT (Student)</TableHead>
            <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground h-16 text-center">Score Vector</TableHead>
            <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground h-16 text-center">Exam Name</TableHead>
            <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground h-16 text-center">Submission</TableHead>
            <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground pr-8 h-16 text-right">Insight</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {results.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="h-48 text-center border-border/50">
                <div className="flex flex-col items-center justify-center gap-2 opacity-20">
                  <GraduationCap className="h-10 w-10" />
                  <span className="text-xs font-black uppercase tracking-widest">No results found</span>
                </div>
              </TableCell>
            </TableRow>
          ) : (
            results.map((result) => (
              <TableRow key={result._id} className="border-border/50 hover:bg-muted/50 transition-colors h-20 group">
                {onSelect && (
                  <TableCell className="pl-6 w-12 text-center">
                    <Checkbox 
                      checked={selectedIds.includes(result._id)}
                      onCheckedChange={() => onSelect(result._id)}
                      className="border-border data-[state=checked]:bg-brand-500 data-[state=checked]:border-brand-500"
                    />
                  </TableCell>
                )}
                <TableCell className={`${onSelect ? 'pl-4' : 'pl-8'}`}>
                  <div className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded-full bg-brand-500/10 border border-brand-500/20 flex items-center justify-center">
                       <User className="h-4 w-4 text-brand-500" />
                    </div>
                    <div className="flex flex-col">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-black uppercase italic tracking-tighter group-hover:text-brand-500 transition-colors">
                          {result.student?.user?.fullName}
                        </span>
                        {result.submissionSource === 'omr' ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-purple-500/10 border border-purple-500/20 text-[8px] font-black uppercase tracking-wider text-purple-400">
                            <ScanLine className="h-2.5 w-2.5" /> OMR
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-cyan-500/10 border border-cyan-500/20 text-[8px] font-black uppercase tracking-wider text-cyan-400">
                            <Monitor className="h-2.5 w-2.5" /> Online
                          </span>
                        )}
                      </div>
                      <span className="text-[9px] font-bold text-muted-foreground/60 uppercase tracking-widest mt-1 flex gap-2">
                        <span>{result.student?.user?.email}</span>
                        {result.student?.omrRoll && (
                          <>
                            <span className="opacity-50">|</span>
                            <span className="text-brand-500">Roll: {result.student.omrRoll}</span>
                          </>
                        )}
                      </span>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="text-center">
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-xl bg-muted/50 border border-border/50 font-black italic">
                    <Award className="h-4 w-4 text-brand-500" />
                    <span className="text-sm text-foreground">{result.writtenMaxMarks && result.isGraded === false ? 'Written pending' : result.totalMarksObtained}</span>
                    <span className="text-[10px] text-muted-foreground uppercase opacity-40">{result.writtenMaxMarks && result.isGraded === false ? '' : 'Pts'}</span>
                  </div>
                  {result.writtenAbsent ? <p className="mt-1 text-xs text-muted-foreground">Written absent</p> :
                    !!result.writtenAbsentCount && <p className="mt-1 text-xs text-muted-foreground">Written absences · {result.writtenAbsentCount}</p>}
                </TableCell>
                <TableCell className="text-center">
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-muted/50 border border-border/50">
                    <BookOpen className="h-3.5 w-3.5 text-brand-500 shrink-0" />
                    <span className="text-xs font-black uppercase italic tracking-tight truncate max-w-[200px]">
                      {(result as any).examsTakenCount 
                        ? (availableExams 
                           ? ((result as any).examsTakenRaw || []).map((id: any) => availableExams.find((e: any) => String(e._id) === String(id))?.title).filter(Boolean).join(' + ')
                           : `Mega Ranking (${(result as any).examsTakenCount} Exams)`)
                        : ((result as any).exam?.title || 'Untitled Exam')}
                    </span>
                  </div>
                  {result.isFlagged && (
                    <div className="flex items-center justify-center gap-1 mt-2 text-[8px] font-black uppercase text-red-500/80 tracking-wider">
                       <ShieldCheck className="h-3 w-3" /> Force Submitted ({result.violations || 0} violations)
                    </div>
                  )}
                </TableCell>
                <TableCell className="text-center">
                   <div className="text-[10px] font-bold text-muted-foreground">
                      {result.submittedAt ? new Date(result.submittedAt).toLocaleDateString() : 'N/A'}
                   </div>
                   <div className="text-[9px] font-black text-muted-foreground uppercase tracking-widest mt-1">
                      {result.submittedAt ? new Date(result.submittedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'N/A'}
                   </div>
                </TableCell>
                <TableCell className="text-right pr-8">
                  <div className="flex items-center justify-end gap-2">
                    <Button 
                      onClick={() => onViewDetails(result)}
                      variant="ghost" 
                      className="h-10 w-10 p-0 hover:bg-brand-500 hover:text-black rounded-xl transition-all"
                    >
                      <Eye className="h-5 w-5" />
                    </Button>
                    {onSendSms && (
                      <Button 
                        disabled={isSendingSms || (!!result.writtenMaxMarks && result.isGraded === false)}
                        onClick={() => onSendSms(result._id)}
                        variant="ghost" 
                        className="h-10 w-10 p-0 hover:bg-blue-500 hover:text-black rounded-xl transition-all text-blue-500"
                        title={isSendingSms ? "Queueing SMS..." : "Resend SMS"}
                      >
                        <Send className="h-4 w-4" />
                      </Button>
                    )}
                    {onDelete && (
                      <Button 
                        onClick={() => onDelete(result._id)}
                        variant="ghost" 
                        className="h-10 w-10 p-0 hover:bg-red-500 hover:text-black rounded-xl transition-all text-red-500"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
};
