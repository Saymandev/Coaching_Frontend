'use client';

import { 
  Users, 
  Search, 
  ChevronRight,
  ShieldCheck,
  ArrowUpRight,
  UserCircle,
  Mail,
  Phone,
  MessageSquare,
  MoreVertical,
  Briefcase
} from 'lucide-react';
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api-client';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useState } from 'react';
import { useTeacherProfile } from '@/hooks/api/use-teacher';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import Link from 'next/link';

export default function GlobalPersonnelHub() {
  const [searchTerm, setSearchTerm] = useState('');
  const { data: profile } = useTeacherProfile();

  const { data: students = [], isLoading } = useQuery({
    queryKey: ['global-students', profile?._id],
    queryFn: async () => {
      const { data } = await api.get('/student', { 
        params: { teacherId: profile?._id } 
      });
      // Handle both paginated { data: [...] } and plain array responses
      return Array.isArray(data) ? data : (data?.data || []);
    },
    enabled: !!profile?._id
  });

  const filteredStudents = students.filter((s: any) => {
    const name = s.fullName || s.user?.fullName || '';
    const email = s.user?.email || '';
    const term = searchTerm.toLowerCase();
    return name.toLowerCase().includes(term) || email.toLowerCase().includes(term);
  });

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header HUD */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-emerald-500">
             <Briefcase className="h-4 w-4" />
             <span className="text-[10px] font-black uppercase tracking-[0.3em]">Institutional Command: Global Personnel</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-black tracking-tighter uppercase italic leading-none">
            Personnel <br/> <span className="text-emerald-500 not-italic">Matrix Hub</span>
          </h1>
          <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground uppercase tracking-widest bg-white/5 py-1 px-3 rounded-full border border-white/5 w-fit">
            Master Roster <ChevronRight className="h-3 w-3" /> All Assigned Sectors
          </div>
        </div>

        <div className="relative group w-full md:w-[350px]">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-emerald-500 transition-colors" />
          <input 
            placeholder="PROBE GLOBAL POPULATION..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white/5 border border-white/10 focus:border-emerald-500/40 rounded-2xl h-14 pl-12 pr-6 outline-none transition-all text-[9px] font-black tracking-widest placeholder:text-muted-foreground/30 uppercase"
          />
        </div>
      </div>

      {/* Global Matrix */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array(6).fill(0).map((_, i) => <Skeleton key={i} className="h-48 rounded-[2.5rem] bg-white/5" />)}
        </div>
      ) : filteredStudents.length === 0 ? (
        <div className="py-20 text-center border border-dashed border-white/10 rounded-[3rem]">
           <UserCircle className="h-10 w-10 text-muted-foreground/20 mx-auto mb-4" />
           <p className="text-xs font-black uppercase tracking-widest text-muted-foreground/40">No personnel signatures detected in your command nexus</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredStudents.map((student: any) => (
            <Card key={student._id} className="bg-[#0a0a0a] border-white/5 rounded-[2.5rem] overflow-hidden group hover:border-emerald-500/30 transition-all duration-500 p-8 space-y-6 relative">
               <div className="flex justify-between items-start">
                  <div className="flex items-center gap-4">
                     <Avatar className="h-16 w-16 border-2 border-white/10 group-hover:border-emerald-500/40 transition-all duration-500">
                        <AvatarImage src={student.user?.avatarUrl} />
                        <AvatarFallback className="bg-white/5 text-xl font-black text-white/40">
                           {(student.fullName || student.user?.fullName || '?')[0]}
                        </AvatarFallback>
                     </Avatar>
                     <div className="space-y-1">
                        <Badge className="bg-emerald-500/10 text-emerald-500 text-[8px] font-black uppercase px-2 py-0 h-4 border-none italic">Academic Personnel</Badge>
                        <h3 className="text-lg font-black uppercase italic tracking-tighter leading-none group-hover:text-emerald-500 transition-colors">
                           {student.fullName || student.user?.fullName || 'Personnel Node'}
                        </h3>
                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest truncate max-w-[150px]">
                           {student.user?.email}
                        </p>
                     </div>
                  </div>
                  <DropdownMenu>
                     <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg hover:bg-white/5">
                           <MoreVertical className="h-4 w-4 text-muted-foreground" />
                        </Button>
                     </DropdownMenuTrigger>
                     <DropdownMenuContent className="bg-black border-white/10 rounded-xl w-48">
                        <DropdownMenuItem className="p-3 text-[10px] font-black uppercase tracking-widest focus:bg-white/5 cursor-pointer">
                           <ShieldCheck className="mr-3 h-4 w-4" /> Global Profile
                        </DropdownMenuItem>
                        <DropdownMenuItem className="p-3 text-[10px] font-black uppercase tracking-widest focus:bg-white/5 cursor-pointer">
                           <MessageSquare className="mr-3 h-4 w-4" /> Initialize Handshake
                        </DropdownMenuItem>
                     </DropdownMenuContent>
                  </DropdownMenu>
               </div>

               <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/5">
                  <div className="space-y-1">
                     <span className="text-[8px] font-black text-muted-foreground uppercase tracking-widest">Contact Signal</span>
                     <div className="flex items-center gap-2 text-[10px] font-bold text-white/80">
                        <Phone className="h-3 w-3 text-emerald-500" />
                        {student.user?.phoneNumber || 'N/A'}
                     </div>
                  </div>
                  <div className="space-y-1">
                     <span className="text-[8px] font-black text-muted-foreground uppercase tracking-widest">Global Status</span>
                     <div className="flex items-center gap-2 text-[10px] font-bold text-emerald-500 italic">
                        <ShieldCheck className="h-3 w-3" /> VERIFIED
                     </div>
                  </div>
               </div>

               <Button className="w-full h-12 rounded-xl bg-white/[0.03] hover:bg-emerald-500 hover:text-black border border-white/10 text-[9px] font-black uppercase tracking-[0.2em] transition-all gap-3 shadow-xl">
                  Personnel Intelligence <ArrowUpRight className="h-3 w-3" />
               </Button>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
