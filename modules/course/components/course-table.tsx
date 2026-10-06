'use client';

import { useState } from 'react';
import { Course } from '@/types/course';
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
import { Edit2, Search, Trash2, LibraryBig, Eye, MoreVertical } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

interface CourseTableProps {
  courses: Course[];
  isLoading: boolean;
  onEdit: (course: Course) => void;
  onDelete: (id: string) => void;
  onManageCurriculum: (course: Course) => void;
  isDeletingId?: string;
}

export function CourseTable({ 
  courses, 
  isLoading, 
  onEdit, 
  onDelete, 
  onManageCurriculum,
  isDeletingId 
}: CourseTableProps) {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredCourses = courses.filter((c) => 
    c.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 w-full md:max-w-sm">
        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="SCAN CURRICULUMS..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 h-11 bg-muted/50 rounded-xl border-border focus-visible:border-brand-500/50 uppercase text-[10px] font-black tracking-widest"
          />
        </div>
      </div>

      <div className="rounded-[var(--radius-xl)] border border-border/50 bg-muted/30 overflow-x-auto no-scrollbar">
        <Table className="min-w-[600px]">
          <TableHeader className="bg-background/40">
            <TableRow className="border-border/50 hover:bg-transparent">
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-brand-500 h-12">Course Title</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-brand-500 h-12 hidden sm:table-cell">Valuation</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-brand-500 h-12 hidden md:table-cell">Status</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-brand-500 h-12 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i} className="border-border/50">
                  <TableCell><Skeleton className="h-4 w-48" /></TableCell>
                  <TableCell className="hidden sm:table-cell"><Skeleton className="h-4 w-16" /></TableCell>
                  <TableCell className="hidden md:table-cell"><Skeleton className="h-4 w-16" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-24 ml-auto" /></TableCell>
                </TableRow>
              ))
            ) : filteredCourses.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="h-32 text-center">
                  <div className="flex flex-col items-center justify-center space-y-1">
                    <span className="text-xs font-black uppercase tracking-widest text-muted-foreground/50">No Courses Found</span>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              filteredCourses.map((course) => (
                <TableRow key={course._id} className="border-border/50 hover:bg-muted/50 transition-colors group">
                  <TableCell className="w-[55%] min-w-[280px] py-4 md:py-5">
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-16 md:h-12 md:w-20 rounded-lg overflow-hidden border border-border/50 bg-muted/50 shrink-0 flex items-center justify-center">
                        {course.thumbnail ? (
                          <img src={course.thumbnail} alt={course.title} className="h-full w-full object-cover" />
                        ) : (
                          <LibraryBig className="h-4 w-4 md:h-5 md:w-5 text-white/20" />
                        )}
                      </div>
                      <div className="min-w-0 max-w-[400px] flex flex-col overflow-hidden">
                        <span className="font-black uppercase tracking-tight text-[11px] md:text-sm truncate">{course.title}</span>
                        <span className="text-[9px] md:text-[10px] text-muted-foreground line-clamp-1 uppercase font-medium">{course.description || "NO METADATA"}</span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="whitespace-nowrap hidden sm:table-cell py-4 md:py-5">
                    <span className="font-mono text-[10px] md:text-sm tracking-tight text-brand-500 font-black">৳{course.price.toLocaleString()}</span>
                  </TableCell>
                  <TableCell className="whitespace-nowrap hidden md:table-cell py-4 md:py-5">
                    <Badge variant="outline" className={`text-[8px] md:text-[9px] uppercase tracking-wider border-border px-1 py-0 ${
                      course.status === 'published' ? 'text-brand-400 bg-brand-400/10' : 
                      course.status === 'draft' ? 'text-amber-400 bg-amber-400/10' : 
                      'text-red-400 bg-red-400/10'
                    }`}>
                      {course.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right py-4 md:py-5">
                    <div className="flex items-center justify-end gap-1 md:gap-2">
                      <div className="hidden md:flex items-center gap-2">
                        <Button variant="ghost" size="icon" onClick={() => onEdit(course)} className="h-8 w-8 hover:bg-brand-500/10 text-muted-foreground hover:text-brand-500">
                          <Edit2 className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => onManageCurriculum(course)} className="h-8 w-8 hover:bg-brand-500/10 text-muted-foreground hover:text-brand-500">
                          <LibraryBig className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" asChild className="h-8 w-8 hover:bg-brand-500/10 text-muted-foreground hover:text-brand-500">
                          <a href={`/courses/watch/${course._id}`} target="_blank"><Eye className="h-4 w-4" /></a>
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => onDelete(course._id)} disabled={isDeletingId === course._id} className="h-8 w-8 hover:bg-red-500/10 text-muted-foreground hover:text-red-500">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>

                      <div className="md:hidden">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="bg-background border-border rounded-xl w-40">
                            <DropdownMenuItem onClick={() => onEdit(course)} className="gap-3 p-3 text-[10px] font-black uppercase tracking-widest focus:bg-muted/50 cursor-pointer">
                              <Edit2 className="h-4 w-4 text-brand-500" /> Edit Metadata
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => onManageCurriculum(course)} className="gap-3 p-3 text-[10px] font-black uppercase tracking-widest focus:bg-muted/50 cursor-pointer">
                              <LibraryBig className="h-4 w-4 text-brand-500" /> Manage Syllabi
                            </DropdownMenuItem>
                            <DropdownMenuItem asChild className="gap-3 p-3 text-[10px] font-black uppercase tracking-widest focus:bg-muted/50 cursor-pointer">
                               <a href={`/courses/watch/${course._id}`} target="_blank"><Eye className="h-4 w-4 text-brand-500" /> Watch Mode</a>
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => onDelete(course._id)} className="gap-3 p-3 text-[10px] font-black uppercase tracking-widest text-red-500 focus:bg-red-500/10 cursor-pointer">
                              <Trash2 className="h-4 w-4" /> Delete Course
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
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
