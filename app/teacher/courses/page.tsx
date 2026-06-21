'use client';

import { useState } from 'react';
import { 
  BookOpen, 
  Search, 
  Play, 
  Clock, 
  Users, 
  ChevronRight,
  ArrowUpRight,
  Zap,
  TrendingUp,
  Layout
} from 'lucide-react';
import { useSession } from '@/hooks/api/use-session';
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useBatches } from '@/hooks/api/use-batches';
import { Skeleton } from '@/components/ui/skeleton';
import { useTeacherProfile } from '@/hooks/api/use-teacher';
import Link from 'next/link';

export default function TeacherCoursesPage() {
  const { user } = useSession();
  const [searchTerm, setSearchTerm] = useState('');
  
  // Fetch teacher profile
  const { data: profile, isLoading: isProfileLoading } = useTeacherProfile();

  // Fetch all batches assigned to this teacher
  const { batches, isLoading: isBatchesLoading } = useBatches({ 
    teacher: profile?._id 
  });

  const isLoading = isProfileLoading || isBatchesLoading;

  // Extract unique courses from assigned batches
  const assignedCourses = batches?.reduce((acc: any[], batch: any) => {
    if (batch.course && !acc.some(c => c._id === batch.course._id)) {
      acc.push(batch.course);
    }
    return acc;
  }, []) || [];

  const filteredCourses = assignedCourses.filter(c => 
    c.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Course Sector Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-blue-500">
             <BookOpen className="h-4 w-4" />
             <span className="text-[10px] font-black uppercase tracking-[0.3em]">Institutional Curriculum: Assigned Modules</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-black tracking-tighter uppercase italic leading-none">
            Assigned <br/> <span className="text-blue-500 not-italic">Course Nodes</span>
          </h1>
          <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground uppercase tracking-widest bg-muted/50 py-1 px-3 rounded-full border border-border/50 w-fit">
            Academic Roster <ChevronRight className="h-3 w-3" /> Mentor Verification
          </div>
        </div>

        <div className="relative group w-full md:w-[350px]">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-blue-500 transition-colors" />
          <input 
            placeholder="PROBE CURRICULUM MATRIX..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-muted/50 border border-border focus:border-blue-500/40 rounded-2xl h-14 pl-12 pr-6 outline-none transition-all text-[9px] font-black tracking-widest placeholder:text-muted-foreground/30 uppercase"
          />
        </div>
      </div>

      {/* Course Matrix */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
           {[1, 2, 3].map(i => <Skeleton key={i} className="h-[320px] rounded-[2.5rem] bg-muted/50" />)}
        </div>
      ) : filteredCourses?.length === 0 ? (
        <div className="py-20 text-center border border-dashed border-border rounded-[3rem]">
           <Layout className="h-10 w-10 text-muted-foreground/20 mx-auto mb-4" />
           <p className="text-xs font-black uppercase tracking-widest text-muted-foreground/40">No assigned curriculum nodes detected</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCourses?.map((course) => (
            <Card key={course._id} className="bg-card border-border/50 rounded-[2.5rem] overflow-hidden group hover:border-blue-500/30 transition-all duration-500 shadow-2xl relative">
               <div className="aspect-video w-full relative overflow-hidden">
                  <img 
                    src={course.thumbnail || '/course-placeholder.jpg'} 
                    alt={course.title}
                    className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />
                  <div className="absolute bottom-4 left-6 flex items-center gap-3">
                     <div className="h-10 w-10 rounded-full bg-blue-500 flex items-center justify-center shadow-lg shadow-blue-500/20">
                        <Play className="h-5 w-5 text-black fill-current" />
                     </div>
                     <Badge className="bg-background/60 backdrop-blur-md text-[8px] font-black uppercase border-border">Mentor Review Mode</Badge>
                  </div>
               </div>

               <div className="p-8 space-y-6">
                  <div className="space-y-2">
                     <div className="flex items-center gap-2">
                        <Badge className="bg-blue-500/10 text-blue-500 text-[8px] font-black uppercase px-2 py-0 h-4 border-none italic">Assigned Module</Badge>
                        <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">Ver: 2.0.4</span>
                     </div>
                     <h3 className="text-xl font-black uppercase italic tracking-tighter leading-tight group-hover:text-blue-500 transition-colors line-clamp-1">
                        {course.title}
                     </h3>
                  </div>

                  <div className="grid grid-cols-2 gap-4 py-4 border-t border-b border-border/50">
                     <div className="flex flex-col">
                        <span className="text-[8px] font-black text-muted-foreground uppercase tracking-widest mb-1">Content Depth</span>
                        <div className="flex items-center gap-2">
                           <Clock className="h-3 w-3 text-blue-500" />
                           <span className="text-xs font-black italic">
                              {course.lessonCount || 0} Lessons
                           </span>
                        </div>
                     </div>
                     <div className="flex flex-col">
                        <span className="text-[8px] font-black text-muted-foreground uppercase tracking-widest mb-1">Impact Tier</span>
                        <div className="flex items-center gap-2">
                           <Zap className="h-3 w-3 text-blue-500" />
                           <span className="text-xs font-black italic">
                              {course.moduleCount || 0} Modules
                           </span>
                        </div>
                     </div>
                  </div>

                  <Link href={`/teacher/courses/${course._id}`}>
                    <Button className="w-full h-14 rounded-2xl bg-white/[0.03] hover:bg-blue-500 hover:text-black border border-border group-hover:border-blue-500/40 text-[10px] font-black uppercase tracking-[0.2em] transition-all gap-3 shadow-xl">
                       Enter Instruction Terminal <ArrowUpRight className="h-4 w-4" />
                    </Button>
                  </Link>
               </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
