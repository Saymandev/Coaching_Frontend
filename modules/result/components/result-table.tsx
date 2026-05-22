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
  CheckCircle2,
  AlertCircle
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
  selectedIds?: string[];
  onSelect?: (id: string) => void;
  onSelectAll?: (ids: string[]) => void;
}

export const ResultTable = ({ 
  results, 
  isLoading, 
  onViewDetails, 
  onDelete,
  onSendSms,
  selectedIds = [],
  onSelect,
  onSelectAll
}: ResultTableProps) => {
  if (isLoading) {
    return (
      <div className="w-full h-64 flex flex-col items-center justify-center gap-4 border border-white/5 rounded-[2rem] bg-white/[0.02]">
        <Activity className="h-8 w-8 text-emerald-500 animate-spin" />
        <span className="text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground">Synchronizing Performance Data...</span>
      </div>
    );
  }

  return (
    <div className="rounded-[2rem] border border-white/5 bg-black/40 backdrop-blur-xl overflow-hidden animate-in fade-in duration-500">
      <Table>
        <TableHeader>
          <TableRow className="border-white/5 hover:bg-transparent px-6">
            {onSelect && (
              <TableHead className="w-12 text-center h-16 pl-6">
                <Checkbox 
                  checked={results.length > 0 && selectedIds.length === results.length}
                  onCheckedChange={(checked) => {
                    if (onSelectAll) {
                      onSelectAll(checked ? results.map(r => r._id) : []);
                    }
                  }}
                  className="border-white/20 data-[state=checked]:bg-emerald-500 data-[state=checked]:border-emerald-500"
                />
              </TableHead>
            )}
            <TableHead className={`text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground h-16 ${onSelect ? 'pl-4' : 'pl-8'}`}>Academic Personnel (Student)</TableHead>
            <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground h-16 text-center">Score Vector</TableHead>
            <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground h-16 text-center">Assessment Status</TableHead>
            <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground h-16 text-center">Submission Index</TableHead>
            <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground pr-8 h-16 text-right">Insight</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {results.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="h-48 text-center border-white/5">
                <div className="flex flex-col items-center justify-center gap-2 opacity-20">
                  <GraduationCap className="h-10 w-10" />
                  <span className="text-xs font-black uppercase tracking-widest">No Submissions Recorded for this Matrix</span>
                </div>
              </TableCell>
            </TableRow>
          ) : (
            results.map((result) => (
              <TableRow key={result._id} className="border-white/5 hover:bg-white/[0.02] transition-colors h-20 group">
                {onSelect && (
                  <TableCell className="pl-6 w-12 text-center">
                    <Checkbox 
                      checked={selectedIds.includes(result._id)}
                      onCheckedChange={() => onSelect(result._id)}
                      className="border-white/20 data-[state=checked]:bg-emerald-500 data-[state=checked]:border-emerald-500"
                    />
                  </TableCell>
                )}
                <TableCell className={`${onSelect ? 'pl-4' : 'pl-8'}`}>
                  <div className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                       <User className="h-4 w-4 text-emerald-500" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-sm font-black uppercase italic tracking-tighter group-hover:text-emerald-500 transition-colors">
                        {result.student?.user?.fullName}
                      </span>
                      <span className="text-[9px] font-bold text-muted-foreground/60 uppercase tracking-widest mt-1">
                        {result.student?.user?.email}
                      </span>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="text-center">
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-xl bg-white/5 border border-white/5 font-black italic">
                    <Award className="h-4 w-4 text-emerald-500" />
                    <span className="text-sm text-white">{result.totalMarksObtained}</span>
                    <span className="text-[10px] text-muted-foreground uppercase opacity-40">Pts</span>
                  </div>
                </TableCell>
                <TableCell className="text-center">
                  {result.isPassed ? (
                    <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 font-black text-[9px] tracking-[0.2em] px-3 py-1 uppercase">Qualified</Badge>
                  ) : (
                    <Badge className="bg-red-500/10 text-red-400 border-red-500/20 font-black text-[9px] tracking-[0.2em] px-3 py-1 uppercase">Below Par</Badge>
                  )}
                  {result.isGraded ? (
                    <div className="flex items-center justify-center gap-1 mt-2 text-[8px] font-black uppercase text-emerald-500/60 tracking-wider">
                       <CheckCircle2 className="h-3 w-3" /> Graded
                    </div>
                  ) : (
                    <div className="flex items-center justify-center gap-1 mt-2 text-[8px] font-black uppercase text-orange-400/60 tracking-wider">
                       <AlertCircle className="h-3 w-3" /> Evaluation Pending
                    </div>
                  )}
                </TableCell>
                <TableCell className="text-center">
                   <div className="text-[10px] font-bold text-white/60">
                      {new Date(result.submittedAt).toLocaleDateString()}
                   </div>
                   <div className="text-[9px] font-black text-muted-foreground uppercase tracking-widest mt-1">
                      {new Date(result.submittedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                   </div>
                </TableCell>
                <TableCell className="text-right pr-8">
                  <div className="flex items-center justify-end gap-2">
                    <Button 
                      onClick={() => onViewDetails(result)}
                      variant="ghost" 
                      className="h-10 w-10 p-0 hover:bg-emerald-500 hover:text-black rounded-xl transition-all"
                    >
                      <Eye className="h-5 w-5" />
                    </Button>
                    {onSendSms && (
                      <Button 
                        onClick={() => onSendSms(result._id)}
                        variant="ghost" 
                        className="h-10 w-10 p-0 hover:bg-blue-500 hover:text-black rounded-xl transition-all text-blue-500"
                        title="Resend SMS"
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
