'use client';

import { useParams } from 'next/navigation';
import { 
  Users, 
  GraduationCap, 
  ClipboardList, 
  Clock, 
  BarChart3,
  ChevronRight,
  Zap,
  ArrowUpRight,
  BookOpen
} from 'lucide-react';
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from 'next/link';
import { useBatches } from '@/hooks/api/use-batches';
import { Skeleton } from '@/components/ui/skeleton';

export default function BatchControlCenter() {
  const { id } = useParams();
  const { batches, isLoading } = useBatches();
  
  const batch = batches?.find((b: any) => b._id === id);

  const commandNodes = [
    { 
      label: 'Personnel Matrix', 
      desc: 'Monitor learner population and activity', 
      icon: Users, 
      href: `/teacher/batches/${id}/students`,
      color: 'text-emerald-500',
      bg: 'bg-emerald-500/10'
    },
    { 
      label: 'Exam Synthesis', 
      desc: 'Create and evaluation institutional exams', 
      icon: GraduationCap, 
      href: `/teacher/batches/${id}/exams`,
      color: 'text-blue-500',
      bg: 'bg-blue-500/10'
    },
    { 
      label: 'Assignment Matrix', 
      desc: 'Track and mark scholarly task protocols', 
      icon: ClipboardList, 
      href: `/teacher/batches/${id}/assignments`,
      color: 'text-purple-500',
      bg: 'bg-purple-500/10'
    },
    { 
      label: 'Attendance Log', 
      desc: 'Verify cohort participation signatures', 
      icon: Clock, 
      href: `/teacher/batches/${id}/attendance`,
      color: 'text-amber-500',
      bg: 'bg-amber-500/10'
    },
    { 
      label: 'Sector Analytics', 
      desc: 'High-fidelity performance evaluations', 
      icon: BarChart3, 
      href: `/teacher/batches/${id}/analytics`,
      color: 'text-emerald-500',
      bg: 'bg-emerald-500/10'
    }
  ];

  if (isLoading) {
    return (
      <div className="space-y-8 animate-pulse">
        <div className="h-32 bg-white/5 rounded-3xl" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5].map(i => <div key={i} className="h-48 bg-white/5 rounded-3xl" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header HUD */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-emerald-500">
           <Zap className="h-4 w-4" />
           <span className="text-[10px] font-black uppercase tracking-[0.3em]">Command Room: Sector Oversight</span>
        </div>
        <h1 className="text-4xl md:text-6xl font-black tracking-tighter uppercase italic leading-none">
          Batch <br/> <span className="text-emerald-500 not-italic">{batch?.name || 'Institutional Sector'}</span>
        </h1>
        <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground uppercase tracking-widest bg-white/5 py-1 px-3 rounded-full border border-white/5 w-fit">
          Sector Control <ChevronRight className="h-3 w-3" /> {batch?.course?.title || 'Advanced Curriculum'}
        </div>
      </div>

      {/* Quick Operations HUD */}
      <div className="flex flex-wrap items-center gap-4 animate-in fade-in slide-in-from-left-4 duration-1000 delay-300">
         <Link href={`/teacher/batches/${id}/attendance`}>
            <Button className="h-12 px-6 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-500 text-[9px] font-black uppercase tracking-widest hover:bg-amber-500 hover:text-black transition-all gap-2">
               <Clock className="h-4 w-4" /> Mark Attendance
            </Button>
         </Link>
         <Link href={`/teacher/batches/${id}/exams`}>
            <Button className="h-12 px-6 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-500 text-[9px] font-black uppercase tracking-widest hover:bg-blue-500 hover:text-black transition-all gap-2">
               <GraduationCap className="h-4 w-4" /> Forge Assessment
            </Button>
         </Link>
         <Link href={`/teacher/batches/${id}/assignments`}>
            <Button className="h-12 px-6 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-500 text-[9px] font-black uppercase tracking-widest hover:bg-purple-500 hover:text-black transition-all gap-2">
               <ClipboardList className="h-4 w-4" /> Deploy Task
            </Button>
         </Link>
      </div>

      {/* Grid of Command Nodes */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {commandNodes.map((node, i) => (
          <Link key={i} href={node.href}>
            <Card className="bg-[#0a0a0a] border-white/5 rounded-[2.5rem] p-8 h-full hover:border-emerald-500/30 group transition-all duration-500 flex flex-col justify-between overflow-hidden relative">
               <div className="absolute top-0 right-0 p-12 -m-8 bg-white/5 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-all duration-700" />
               <div className="relative z-10 space-y-6">
                  <div className={`h-16 w-16 rounded-2xl ${node.bg} flex items-center justify-center border border-white/10 group-hover:scale-110 transition-transform duration-500`}>
                     <node.icon className={`h-8 w-8 ${node.color}`} />
                  </div>
                  <div className="space-y-2">
                     <h3 className="text-xl font-black uppercase italic tracking-tighter leading-tight group-hover:text-emerald-500 transition-colors">
                        {node.label}
                     </h3>
                     <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest leading-relaxed">
                        {node.desc}
                     </p>
                  </div>
               </div>
               <div className="relative z-10 pt-8 flex items-center gap-2 text-[9px] font-black uppercase tracking-widest text-emerald-500 opacity-0 group-hover:opacity-100 transition-all">
                  Initialize Protocol <ArrowUpRight className="h-3 w-3" />
               </div>
            </Card>
          </Link>
        ))}

        {/* Course Syllabus node */}
        <Link href={`/teacher/courses/${batch?.course?._id}`}>
          <Card className="bg-emerald-500 border-none rounded-[2.5rem] p-8 h-full hover:bg-emerald-600 group transition-all duration-500 flex flex-col justify-between text-black">
             <div className="space-y-6">
                <div className="h-16 w-16 rounded-2xl bg-black/10 flex items-center justify-center border border-black/5">
                   <BookOpen className="h-8 w-8 text-black" />
                </div>
                <div className="space-y-2">
                   <h3 className="text-xl font-black uppercase italic tracking-tighter leading-tight">
                      Course Syllabus
                   </h3>
                   <p className="text-[10px] font-black uppercase tracking-widest leading-relaxed opacity-60">
                      Manage course modules and lesson assets
                   </p>
                </div>
             </div>
             <div className="pt-8 flex items-center gap-2 text-[9px] font-black uppercase tracking-widest">
                Curriculum Hub <ArrowUpRight className="h-3 w-3" />
             </div>
          </Card>
        </Link>
      </div>
    </div>
  );
}
