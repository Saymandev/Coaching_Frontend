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
  ShieldCheck,
  KeyRound,
  History,
  Smartphone
} from 'lucide-react';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';

interface StudentTableProps {
  data: any[];
  selectionEnabled?: boolean;
  selectedUserIds?: string[];
  onSelectStudent?: (userId: string, checked: boolean) => void;
  onSelectAll?: (checked: boolean) => void;
  onEdit: (student: any) => void;
  onDelete: (id: string) => void;
  onView: (student: any) => void;
  onToggleChat: (userId: string) => void;
  onToggleAccountRestriction: (student: any) => void;
  onViewAccountHistory: (student: Student) => void;
  onResolvePeerBlock: (id: string) => void;
  onDownloadReport: (student: any) => void;
  onResetPassword: (student: any) => void;
  onExamDevice?: (student: Student) => void;
}

export const StudentTable = ({ data, onEdit, onDelete, onView, onToggleChat, onToggleAccountRestriction, onViewAccountHistory, onResolvePeerBlock, onDownloadReport, onResetPassword, onExamDevice, selectionEnabled = false, selectedUserIds = [], onSelectStudent, onSelectAll }: StudentTableProps) => {
  const userIdOf = (student: any): string =>
    typeof student.user === 'string' ? student.user : student.user?._id || '';
  const selectableIds = data.map(userIdOf).filter(Boolean);
  const allSelected = selectableIds.length > 0 && selectableIds.every((id) => selectedUserIds.includes(id));
  return (
    <div className="rounded-2xl border border-border/50 bg-muted/50 overflow-x-auto no-scrollbar">
      <Table className="min-w-[600px] md:min-w-full">
        <TableHeader className="bg-muted/50">
          <TableRow className="border-border/50 hover:bg-transparent">
            {selectionEnabled && (
              <TableHead className="w-10 pl-4">
                <Checkbox aria-label="Select all students on this page" checked={allSelected} onCheckedChange={(value) => onSelectAll?.(value === true)} disabled={!selectableIds.length} />
              </TableHead>
            )}
            <TableHead className="text-[10px] font-black uppercase tracking-widest py-4 md:py-5">STUDENT</TableHead>
            <TableHead className="text-[10px] font-black uppercase tracking-widest py-4 md:py-5">STUDENT ID</TableHead>
            <TableHead className="text-[10px] font-black uppercase tracking-widest py-4 md:py-5">BATCH</TableHead>
            <TableHead className="text-[10px] font-black uppercase tracking-widest py-4 md:py-5">STUDENT PHONE</TableHead>
            <TableHead className="text-[10px] font-black uppercase tracking-widest py-4 md:py-5">GUARDIAN PHONE</TableHead>
            <TableHead className="text-[10px] font-black uppercase tracking-widest py-4 md:py-5 text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.length === 0 ? (
            <TableRow>
              <TableCell colSpan={selectionEnabled ? 7 : 6} className="h-32 text-center text-muted-foreground uppercase text-[10px] font-bold tracking-widest">
                No STUDENT records detected.
              </TableCell>
            </TableRow>
          ) : (
            data.map((student) => (
              <TableRow key={student._id} className="border-border/50 hover:bg-muted/50 transition-colors group">
                {selectionEnabled && (
                  <TableCell className="pl-4">
                    <Checkbox aria-label={`Select ${student.user?.fullName || student.fullName || 'student'}`} checked={selectedUserIds.includes(userIdOf(student))} disabled={!userIdOf(student)} onCheckedChange={(value) => onSelectStudent?.(userIdOf(student), value === true)} />
                  </TableCell>
                )}
                <TableCell className="py-4 md:py-5">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 md:w-10 md:h-10 rounded-xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center shrink-0">
                      <GraduationCap className="h-4 w-4 md:h-5 md:w-5 text-brand-500" />
                    </div>
                    <div className="flex flex-col overflow-hidden">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] md:text-xs font-black uppercase tracking-tight leading-tight truncate">{student.user?.fullName || student.fullName}</span>
                        {student.user?.isAccountRestricted && (
                          <Badge className="bg-red-500/10 text-red-500 border-red-500/20 text-[8px] px-1.5 py-0.5 uppercase">Restricted</Badge>
                        )}
                        {student.user?.isChatRestricted && (
                          <Badge className="bg-red-500/10 text-red-500 border-red-500/20 text-[6px] px-1 py-0 h-3 font-black uppercase tracking-tighter">MUTED</Badge>
                        )}
                      </div>
                      <span className="text-[9px] md:text-[10px] text-muted-foreground lowercase truncate">{student.user?.email || student.email}</span>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="py-4 md:py-5 space-y-1">
                  <div className="text-[9px] md:text-[10px] font-black text-brand-500 uppercase tracking-widest">{student.studentId}</div>
                  <div className="text-[8px] font-bold text-muted-foreground uppercase tracking-widest">OMR: {student.omrRoll || 'N/A'}</div>
                </TableCell>
                <TableCell className="py-4 md:py-5">
                  <span className="text-[10px] md:text-xs font-medium">
                    {student.batches?.length
                      ? student.batches.map((batch: { _id: string; name: string }) => batch.name).join(', ')
                      : 'No Batch'}
                  </span>
                </TableCell>
                <TableCell className="py-4 md:py-5">
                  <span className="text-[11px] md:text-xs font-medium tabular-nums whitespace-nowrap">{student.user?.phoneNumber || student.phoneNumber || 'N/A'}</span>
                </TableCell>
                <TableCell className="py-4 md:py-5">
                  <span className="text-[11px] md:text-xs font-medium tabular-nums whitespace-nowrap">{student.guardianPhone || 'N/A'}</span>
                </TableCell>
                <TableCell className="text-right py-4 md:py-5">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-muted opacity-100 transition-opacity">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="bg-background border-border rounded-xl w-48">
                      <DropdownMenuItem onClick={() => onView(student)} className="gap-3 p-3 text-[10px] md:text-xs font-bold focus:bg-muted/50 cursor-pointer uppercase tracking-widest">
                        <Eye className="h-4 w-4 text-brand-500" /> View Details
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => onDownloadReport(student)} className="gap-3 p-3 text-[10px] md:text-xs font-bold focus:bg-muted/50 cursor-pointer uppercase tracking-widest">
                        <GraduationCap className="h-4 w-4 text-brand-500" /> Progress Report
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => onEdit(student)} className="gap-3 p-3 text-[10px] md:text-xs font-bold focus:bg-muted/50 cursor-pointer uppercase tracking-widest">
                        <Pencil className="h-4 w-4 text-brand-500" /> Edit Information
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => onResetPassword(student)} className="gap-3 p-3 text-[10px] md:text-xs font-bold focus:bg-amber-500/10 cursor-pointer uppercase tracking-widest text-amber-500">
                        <KeyRound className="h-4 w-4" /> Reset Password
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        onClick={() => onToggleChat(student.user?._id || student.user)} 
                        className="gap-3 p-3 text-[10px] md:text-xs font-bold focus:bg-muted/50 cursor-pointer uppercase tracking-widest"
                      >
                        {student.user?.isChatRestricted ? (
                           <><MessageSquare className="h-4 w-4 text-brand-500" /> Unmute Chat</>
                        ) : (
                           <><MessageSquareOff className="h-4 w-4 text-amber-500" /> Mute Chat</>
                        )}
                      </DropdownMenuItem>
                      {selectionEnabled && (
                        <>
                          <DropdownMenuItem onClick={() => onToggleAccountRestriction(student)} className="gap-3 p-3 text-[10px] md:text-xs font-bold focus:bg-muted/50 cursor-pointer uppercase tracking-widest">
                            {student.user?.isAccountRestricted ? <><ShieldCheck className="h-4 w-4 text-brand-500" /> Restore account</> : <><ShieldCheck className="h-4 w-4 text-red-500" /> Restrict account</>}
                          </DropdownMenuItem>
                          {onExamDevice && <DropdownMenuItem onClick={() => onExamDevice(student)} className="gap-3 p-3 text-xs font-medium cursor-pointer">
                            <Smartphone className="h-4 w-4 text-brand-500" /> Exam Device Management
                          </DropdownMenuItem>}
                          <DropdownMenuItem onClick={() => onViewAccountHistory(student)} className="gap-3 p-3 text-[10px] md:text-xs font-bold focus:bg-muted/50 cursor-pointer uppercase tracking-widest">
                            <History className="h-4 w-4 text-brand-500" /> Restriction History
                          </DropdownMenuItem>
                        </>
                      )}
                      {student.isPeerChatBlocked && (
                        <DropdownMenuItem 
                          onClick={() => onResolvePeerBlock(student._id)} 
                          className="gap-3 p-3 text-[10px] md:text-xs font-bold focus:bg-brand-500/10 text-brand-500 cursor-pointer uppercase tracking-widest"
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
