'use client';

import { Student } from '@/types/student';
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
  Pencil, 
  Trash2, 
  Eye, 
  MoreVertical,
  GraduationCap,
  MessageSquareOff,
  MessageSquare,
  ShieldCheck
} from 'lucide-react';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';

interface StudentTableProps {
  data: any[]; // Using any because the backend field is 'institution' but type says 'institutionName'
  onEdit: (student: any) => void;
  onDelete: (id: string) => void;
  onView: (student: any) => void;
  onToggleChat: (userId: string) => void;
  onResolvePeerBlock: (id: string) => void;
  onDownloadReport: (student: any) => void;
}

export const StudentTable = ({ data, onEdit, onDelete, onView, onToggleChat, onResolvePeerBlock, onDownloadReport }: StudentTableProps) => {
  return (
    <div className="rounded-2xl border border-white/5 bg-white/[0.02] overflow-x-auto no-scrollbar">
      <Table className="min-w-[600px] md:min-w-full">
        <TableHeader className="bg-white/5">
          <TableRow className="border-white/5 hover:bg-transparent">
            <TableHead className="text-[10px] font-black uppercase tracking-widest py-4 md:py-5">Personnel</TableHead>
            <TableHead className="text-[10px] font-black uppercase tracking-widest py-4 md:py-5">Academic ID</TableHead>
            <TableHead className="text-[10px] font-black uppercase tracking-widest py-4 md:py-5 hidden sm:table-cell">Sector</TableHead>
            <TableHead className="text-[10px] font-black uppercase tracking-widest py-4 md:py-5 hidden md:table-cell">Origin Institution</TableHead>
            <TableHead className="text-[10px] font-black uppercase tracking-widest py-4 md:py-5 text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="h-32 text-center text-muted-foreground uppercase text-[10px] font-bold tracking-widest">
                No personnel records detected.
              </TableCell>
            </TableRow>
          ) : (
            data.map((student) => (
              <TableRow key={student._id} className="border-white/5 hover:bg-white/[0.02] transition-colors group">
                <TableCell className="py-4 md:py-5">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 md:w-10 md:h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
                      <GraduationCap className="h-4 w-4 md:h-5 md:w-5 text-emerald-500" />
                    </div>
                    <div className="flex flex-col overflow-hidden">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] md:text-xs font-black uppercase tracking-tight leading-tight truncate">{student.user?.fullName || student.fullName}</span>
                        {student.user?.isChatRestricted && (
                          <Badge className="bg-red-500/10 text-red-500 border-red-500/20 text-[6px] px-1 py-0 h-3 font-black uppercase tracking-tighter">MUTED</Badge>
                        )}
                      </div>
                      <span className="text-[9px] md:text-[10px] text-muted-foreground lowercase truncate">{student.user?.email || student.email}</span>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="py-4 md:py-5 space-y-1">
                  <div className="text-[9px] md:text-[10px] font-black text-emerald-500 uppercase tracking-widest">{student.studentId}</div>
                  <div className="text-[8px] font-bold text-muted-foreground uppercase tracking-widest">OMR: {student.omrRoll || 'N/A'}</div>
                </TableCell>
                <TableCell className="py-4 md:py-5 hidden sm:table-cell">
                  <Badge variant="outline" className="bg-emerald-500/5 text-emerald-500 border-emerald-500/20 text-[8px] font-black uppercase tracking-[0.2em] rounded-lg">
                    {student.type}
                  </Badge>
                </TableCell>
                <TableCell className="py-4 md:py-5 hidden md:table-cell">
                  <span className="text-[9px] md:text-[10px] font-bold text-muted-foreground uppercase tracking-wider">{student.institution || student.institutionName}</span>
                </TableCell>
                <TableCell className="text-right py-4 md:py-5">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-white/10 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="bg-black border-white/10 rounded-xl w-40">
                      <DropdownMenuItem onClick={() => onView(student)} className="gap-3 p-3 text-[10px] md:text-xs font-bold focus:bg-white/5 cursor-pointer uppercase tracking-widest">
                        <Eye className="h-4 w-4 text-emerald-500" /> View Protocol
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => onDownloadReport(student)} className="gap-3 p-3 text-[10px] md:text-xs font-bold focus:bg-white/5 cursor-pointer uppercase tracking-widest">
                        <GraduationCap className="h-4 w-4 text-emerald-500" /> Progress Report
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => onEdit(student)} className="gap-3 p-3 text-[10px] md:text-xs font-bold focus:bg-white/5 cursor-pointer uppercase tracking-widest">
                        <Pencil className="h-4 w-4 text-emerald-500" /> Edit Metadata
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        onClick={() => onToggleChat(student.user?._id || student.user)} 
                        className="gap-3 p-3 text-[10px] md:text-xs font-bold focus:bg-white/5 cursor-pointer uppercase tracking-widest"
                      >
                        {student.user?.isChatRestricted ? (
                           <><MessageSquare className="h-4 w-4 text-emerald-500" /> Unmute Chat</>
                        ) : (
                           <><MessageSquareOff className="h-4 w-4 text-amber-500" /> Mute Chat</>
                        )}
                      </DropdownMenuItem>
                      {student.isPeerChatBlocked && (
                        <DropdownMenuItem 
                          onClick={() => onResolvePeerBlock(student._id)} 
                          className="gap-3 p-3 text-[10px] md:text-xs font-bold focus:bg-emerald-500/10 text-emerald-500 cursor-pointer uppercase tracking-widest"
                        >
                          <ShieldCheck className="h-4 w-4" /> Resolve Block
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuItem onClick={() => onDelete(student._id)} className="gap-3 p-3 text-[10px] md:text-xs font-bold text-red-500 focus:bg-red-500/10 cursor-pointer uppercase tracking-widest">
                        <Trash2 className="h-4 w-4" /> Decommission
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
