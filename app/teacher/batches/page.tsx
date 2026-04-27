'use client';

import { useState } from 'react';
import { 
  Users, 
  LayoutGrid, 
  Search, 
  BookOpen, 
  ChevronRight, 
  ArrowUpRight,
  TrendingUp,
  Clock,
  Settings,
  MoreVertical,
  ShieldCheck,
  Zap,
  BarChart3,
  ClipboardList,
  GraduationCap
} from 'lucide-react';
import { useSession } from '@/hooks/api/use-session';
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { useBatches } from '@/hooks/api/use-batches';
import { Skeleton } from '@/components/ui/skeleton';
import { useTeacherProfile } from '@/hooks/api/use-teacher';
import Link from 'next/link';

export default function TeacherBatchesPage() {
  const { user } = useSession();
  const [searchTerm, setSearchTerm] = useState('');
  
  // Fetch teacher profile to get the institutional ID
  const { data: profile, isLoading: isProfileLoading } = useTeacherProfile();

  // Fetch batches filtered by teacher ID and search term
  const { batches, isLoading: isBatchesLoading } = useBatches({ 
    teacher: profile?._id,
    search: searchTerm 
  });

  const isLoading = isProfileLoading || isBatchesLoading;
  const filteredBatches = batches; // Already filtered by server

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header HUD */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-emerald-500">
             <LayoutGrid className="h-4 w-4" />
             <span className="text-[10px] font-black uppercase tracking-[0.3em]">Curriculum Sector: Assigned Batches</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-black tracking-tighter uppercase italic leading-none">
            Batch <br/> <span className="text-emerald-500 not-italic">Intelligence Matrix</span>
          </h1>
          <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground uppercase tracking-widest bg-white/5 py-1 px-3 rounded-full border border-white/5 w-fit">
            Mentorship Nodes <ChevronRight className="h-3 w-3" /> Active Curriculum
          </div>
        </div>

        <div className="relative group w-full md:w-[350px]">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-emerald-500 transition-colors" />
          <input 
            placeholder="FILTER BY BATCH OR COURSE..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white/5 border border-white/10 focus:border-emerald-500/40 rounded-2xl h-14 pl-12 pr-6 outline-none transition-all text-[9px] font-black tracking-widest placeholder:text-muted-foreground/30 uppercase"
          />
        </div>
      </div>

      {/* Batch Matrix */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
           {[1, 2, 3].map(i => <Skeleton key={i} className="h-[280px] rounded-[2.5rem] bg-white/5" />)}
        </div>
      ) : filteredBatches?.length === 0 ? (
        <div className="py-20 text-center border border-dashed border-white/10 rounded-[3rem]">
           <Zap className="h-10 w-10 text-muted-foreground/20 mx-auto mb-4" />
           <p className="text-xs font-black uppercase tracking-widest text-muted-foreground/40">No assigned batches detected in this sector</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBatches?.map((batch) => (
            <Card key={batch._id} className="bg-[#0a0a0a] border-white/5 rounded-[2.5rem] overflow-hidden group hover:border-emerald-500/30 transition-all duration-500 shadow-2xl">
               <div className="p-8 space-y-6">
                  <div className="flex items-start justify-between">
                     <div className="h-14 w-14 rounded-2xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20 group-hover:scale-110 transition-transform duration-500">
                        <BookOpen className="h-7 w-7 text-emerald-500" />
                     </div>
                     <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                           <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg hover:bg-white/5">
                              <MoreVertical className="h-4 w-4 text-muted-foreground" />
                           </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="bg-black border-white/10 rounded-xl w-48">
                           <Link href={`/teacher/batches/${batch._id}/students`}>
                              <DropdownMenuItem className="p-3 text-[10px] font-black uppercase tracking-widest focus:bg-white/5 cursor-pointer">
                                 <Users className="mr-3 h-4 w-4" /> View Students
                              </DropdownMenuItem>
                           </Link>
                           <Link href={`/teacher/batches/${batch._id}/attendance`}>
                              <DropdownMenuItem className="p-3 text-[10px] font-black uppercase tracking-widest focus:bg-white/5 cursor-pointer">
                                 <Clock className="mr-3 h-4 w-4" /> Attendance Log
                              </DropdownMenuItem>
                           </Link>
                           <Link href={`/teacher/batches/${batch._id}/assignments`}>
                              <DropdownMenuItem className="p-3 text-[10px] font-black uppercase tracking-widest focus:bg-white/5 cursor-pointer">
                                 <ClipboardList className="mr-3 h-4 w-4" /> Assignments
                              </DropdownMenuItem>
                           </Link>
                           <Link href={`/teacher/batches/${batch._id}/exams`}>
                              <DropdownMenuItem className="p-3 text-[10px] font-black uppercase tracking-widest focus:bg-white/5 cursor-pointer">
                                 <GraduationCap className="mr-3 h-4 w-4" /> Exams
                              </DropdownMenuItem>
                           </Link>
                           <Link href={`/teacher/batches/${batch._id}/analytics`}>
                              <DropdownMenuItem className="p-3 text-[10px] font-black uppercase tracking-widest focus:bg-white/5 cursor-pointer text-emerald-500">
                                 <ShieldCheck className="mr-3 h-4 w-4" /> Batch Analytics
                              </DropdownMenuItem>
                           </Link>
                        </DropdownMenuContent>
                     </DropdownMenu>
                  </div>

                  <div className="space-y-4">
                     <div className="flex flex-col gap-1">
                        <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Active Curriculum</span>
                        <h3 className="text-xl font-black uppercase italic tracking-tighter leading-tight group-hover:text-emerald-500 transition-colors truncate">
                           {batch.name}
                        </h3>
                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{batch.course?.title || 'Unknown Course Module'}</p>
                     </div>

                     <div className="grid grid-cols-2 gap-4 py-4 border-t border-b border-white/5">
                        <div className="flex flex-col">
                           <span className="text-[8px] font-black text-muted-foreground uppercase tracking-widest mb-1">Student Population</span>
                           <div className="flex items-center gap-2">
                              <Users className="h-3 w-3 text-emerald-500" />
                              <span className="text-xs font-black italic">{batch.studentCount || 0} Active</span>
                           </div>
                        </div>
                        <div className="flex flex-col">
                           <span className="text-[8px] font-black text-muted-foreground uppercase tracking-widest mb-1">Sector Status</span>
                           <div className="flex items-center gap-2">
                              <TrendingUp className="h-3 w-3 text-emerald-500" />
                              <span className="text-xs font-black italic uppercase tracking-tighter">{batch.status}</span>
                           </div>
                        </div>
                     </div>

                     <div className="grid grid-cols-3 gap-2">
                        <Link href={`/teacher/batches/${batch._id}/students`} className="flex-1">
                          <Button variant="outline" className="w-full h-10 px-0 rounded-xl bg-white/[0.02] border-white/5 hover:bg-emerald-500/10 hover:border-emerald-500/30 text-[7px] font-black uppercase tracking-widest transition-all flex flex-col gap-1">
                             <Users className="h-3 w-3" /> Students
                          </Button>
                        </Link>
                        <Link href={`/teacher/batches/${batch._id}/attendance`} className="flex-1">
                          <Button variant="outline" className="w-full h-10 px-0 rounded-xl bg-white/[0.02] border-white/5 hover:bg-emerald-500/10 hover:border-emerald-500/30 text-[7px] font-black uppercase tracking-widest transition-all flex flex-col gap-1">
                             <Clock className="h-3 w-3" /> Attendance
                          </Button>
                        </Link>
                        <Link href={`/teacher/batches/${batch._id}/analytics`} className="flex-1">
                          <Button variant="outline" className="w-full h-10 px-0 rounded-xl bg-white/[0.02] border-white/5 hover:bg-emerald-500/10 hover:border-emerald-500/30 text-[7px] font-black uppercase tracking-widest transition-all flex flex-col gap-1">
                             <BarChart3 className="h-3 w-3" /> Analytics
                          </Button>
                        </Link>
                     </div>

                     <Link href={`/teacher/batches/${batch._id}`}>
                       <Button className="w-full h-14 rounded-2xl bg-white/[0.03] hover:bg-emerald-500 hover:text-black border border-white/10 group-hover:border-emerald-500/40 text-[10px] font-black uppercase tracking-[0.2em] transition-all gap-3 shadow-xl">
                          Initialize Command Room <ArrowUpRight className="h-4 w-4" />
                       </Button>
                     </Link>
                  </div>
               </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
