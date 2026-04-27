'use client';

import { useState } from 'react';
import { Teacher } from '@/types/teacher';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Edit2, 
  Search, 
  Trash2, 
  MoreVertical, 
  MessageSquareOff, 
  MessageSquare 
} from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';

interface TeacherTableProps {
  teachers: Teacher[];
  isLoading: boolean;
  onEdit: (teacher: Teacher) => void;
  onDelete: (id: string) => void;
  onToggleChat?: (userId: string) => void;
  isDeletingId?: string;
}

export function TeacherTable({ teachers, isLoading, onEdit, onDelete, onToggleChat, isDeletingId }: TeacherTableProps) {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredTeachers = teachers.filter((teacher) => 
    teacher.user.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    teacher.user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-4">
      {/* Search Header */}
      <div className="flex items-center gap-2 w-full md:max-w-sm">
        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="SCAN PERSONNEL..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 h-11 bg-white/5 rounded-xl border-white/10 focus-visible:border-emerald-500/50 uppercase text-[10px] font-black tracking-widest"
          />
        </div>
      </div>

      <div className="rounded-[var(--radius-xl)] border border-white/5 bg-white/[0.01] overflow-x-auto no-scrollbar">
        <Table className="min-w-[600px] md:min-w-full">
          <TableHeader className="bg-black/40">
            <TableRow className="border-white/5 hover:bg-transparent">
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-emerald-500 h-12">Educator</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-emerald-500 h-12 hidden sm:table-cell">Protocol</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-emerald-500 h-12 hidden md:table-cell">Specialization</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-emerald-500 h-12 hidden xs:table-cell">Status</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-emerald-500 h-12 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              // Loading State
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i} className="border-white/5">
                  <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                  <TableCell className="hidden sm:table-cell"><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell className="hidden md:table-cell"><Skeleton className="h-4 w-20" /></TableCell>
                  <TableCell className="hidden xs:table-cell"><Skeleton className="h-4 w-16" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-16 ml-auto" /></TableCell>
                </TableRow>
              ))
            ) : filteredTeachers.length === 0 ? (
              // Empty State
              <TableRow>
                <TableCell colSpan={5} className="h-32 text-center">
                  <div className="flex flex-col items-center justify-center space-y-1">
                    <span className="text-xs font-black uppercase tracking-widest text-muted-foreground/50">No Personnel Found</span>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              // Data Injection
              filteredTeachers.map((teacher) => (
                <TableRow key={teacher._id} className="border-white/5 hover:bg-white/[0.02] transition-colors group">
                  <TableCell className="py-4 md:py-5">
                    <div className="flex items-center gap-4">
                      <div className="h-9 w-9 md:h-10 md:w-10 rounded-xl overflow-hidden border border-white/10 shrink-0">
                        {teacher.user?.avatarUrl ? (
                          <img src={teacher.user.avatarUrl} alt="" className="h-full w-full object-cover" />
                        ) : (
                          <div className="h-full w-full bg-white/5 flex items-center justify-center text-white/20 font-black text-[10px]">
                            {teacher.user.fullName.charAt(0)}
                          </div>
                        )}
                      </div>
                      <div className="flex flex-col overflow-hidden">
                        <div className="flex items-center gap-2">
                          <span className="font-black uppercase tracking-tight text-[11px] md:text-xs truncate">{teacher.user.fullName}</span>
                          {teacher.user?.isChatRestricted && (
                            <Badge className="bg-red-500/10 text-red-500 border-red-500/20 text-[6px] px-1 py-0 h-3 font-black uppercase tracking-tighter shrink-0">MUTED</Badge>
                          )}
                        </div>
                        <span className="text-[9px] md:text-[10px] text-muted-foreground font-medium uppercase tracking-wider">{teacher.experienceYears} Years Exp</span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell py-4 md:py-5">
                    <div className="flex flex-col overflow-hidden">
                      <span className="text-[10px] md:text-xs truncate">{teacher.user.email}</span>
                      <span className="text-[8px] md:text-[10px] text-muted-foreground truncate">{teacher.user.phoneNumber}</span>
                    </div>
                  </TableCell>
                  <TableCell className="hidden md:table-cell py-4 md:py-5">
                    <div className="flex gap-1 flex-wrap">
                       {teacher.specialization?.slice(0, 2).map((spec, i) => (
                         <Badge key={i} variant="outline" className="text-[8px] uppercase tracking-wider border-emerald-500/20 text-emerald-500 bg-emerald-500/10 px-1 py-0">
                           {spec}
                         </Badge>
                       ))}
                    </div>
                  </TableCell>
                  <TableCell className="hidden xs:table-cell py-4 md:py-5">
                    <Badge variant="outline" className={`text-[8px] uppercase tracking-wider border-white/10 px-1 py-0 ${teacher.user.isActive ? 'text-green-400 bg-green-400/10' : 'text-red-400 bg-red-400/10'}`}>
                      {teacher.user.isActive ? 'Active' : 'Offline'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right py-4 md:py-5">
                    <div className="flex items-center justify-end gap-2">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-white/10 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="bg-black border-white/10 rounded-xl w-40">
                          <DropdownMenuItem onClick={() => onEdit(teacher)} className="gap-3 p-3 text-[10px] md:text-xs font-bold focus:bg-white/5 cursor-pointer uppercase tracking-widest">
                            <Edit2 className="h-4 w-4 text-emerald-500" /> Edit Access
                          </DropdownMenuItem>
                          
                          {onToggleChat && (
                            <DropdownMenuItem 
                              onClick={() => onToggleChat(teacher.user?._id || (teacher.user as any))} 
                              className="gap-3 p-3 text-[10px] md:text-xs font-bold focus:bg-white/5 cursor-pointer uppercase tracking-widest"
                            >
                              {teacher.user?.isChatRestricted ? (
                                <><MessageSquare className="h-4 w-4 text-emerald-500" /> Unmute</>
                              ) : (
                                <><MessageSquareOff className="h-4 w-4 text-amber-500" /> Mute</>
                              )}
                            </DropdownMenuItem>
                          )}

                          <DropdownMenuItem 
                            onClick={() => onDelete(teacher._id)}
                            disabled={isDeletingId === teacher._id}
                            className="gap-3 p-3 text-[10px] md:text-xs font-bold text-red-500 focus:bg-red-500/10 cursor-pointer uppercase tracking-widest"
                          >
                            <Trash2 className="h-4 w-4" /> Decommission
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
