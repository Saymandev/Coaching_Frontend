'use client';

import { useGuardianNexus } from '@/hooks/api/use-guardian-nexus';
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Users, 
  MapPin, 
  GraduationCap, 
  Phone,
  Mail,
  ShieldCheck,
  Zap,
  ArrowRight,
  Target
} from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function WardSelectionPage() {
  const { wards, isWardsLoading } = useGuardianNexus();

  if (isWardsLoading) {
    return <div className="p-8 space-y-8 animate-pulse"><div className="h-40 bg-muted/50 rounded-[3rem]" /></div>;
  }

  if (wards.length === 0) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center space-y-6">
        <Users className="h-16 w-16 text-amber-500/20" />
        <h2 className="text-2xl font-black uppercase italic tracking-tighter">No Linked Personnel</h2>
        <p className="text-muted-foreground text-sm max-w-md">No student nodes have been Professionally anchored to your identity.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-amber-500">
           <Users className="h-4 w-4" />
           <span className="text-[10px] font-black uppercase tracking-[0.3em]">Institutional Ward Management</span>
        </div>
        <h1 className="text-4xl md:text-6xl font-black tracking-tighter uppercase italic leading-none">
          Ward <span className="text-amber-500 not-italic">Matrix</span>
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {wards.map((ward: any) => (
          <Card key={ward._id} className="bg-card border-border/50 rounded-[2.5rem] p-8 relative group overflow-hidden hover:border-amber-500/30 transition-all duration-500">
             <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 blur-[50px] rounded-full -translate-y-1/2 translate-x-1/2 group-hover:bg-amber-500/10 transition-all" />
             
             <div className="relative z-10 space-y-6">
                <div className="flex items-center gap-5">
                   <Avatar className="h-20 w-20 rounded-3xl border-2 border-border/50 group-hover:border-amber-500/30 transition-all">
                      <AvatarImage src={(ward.user as any).avatarUrl} />
                      <AvatarFallback className="bg-muted/50 text-xl font-black uppercase tracking-tighter">{(ward.user as any).fullName?.[0]}</AvatarFallback>
                   </Avatar>
                   <div className="flex flex-col">
                      <Badge className="bg-amber-500/10 text-amber-500 text-[8px] font-black uppercase tracking-widest border-none w-fit mb-2">Institutional Ward</Badge>
                      <h3 className="text-xl font-black uppercase italic tracking-tighter">{(ward.user as any).fullName}</h3>
                      <span className="text-[10px] font-bold text-muted-foreground/40 uppercase tracking-[0.2em]">{ward.studentId}</span>
                   </div>
                </div>

                <div className="space-y-4 py-6 border-y border-border/50">
                   <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-lg bg-muted/50 flex items-center justify-center">
                         <GraduationCap className="h-4 w-4 text-muted-foreground/40" />
                      </div>
                      <div className="flex flex-col">
                         <span className="text-[8px] font-black uppercase tracking-widest text-muted-foreground/40">Institution</span>
                         <span className="text-[11px] font-bold uppercase tracking-tight">{ward.institution || 'Institutional Node'}</span>
                      </div>
                   </div>

                   <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-lg bg-muted/50 flex items-center justify-center">
                         <Target className="h-4 w-4 text-muted-foreground/40" />
                      </div>
                      <div className="flex flex-col">
                         <span className="text-[8px] font-black uppercase tracking-widest text-muted-foreground/40">Academic Path</span>
                         <span className="text-[11px] font-bold uppercase tracking-tight">{ward.type} • Class {ward.class}</span>
                      </div>
                   </div>

                   <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-lg bg-muted/50 flex items-center justify-center">
                         <Mail className="h-4 w-4 text-muted-foreground/40" />
                      </div>
                      <div className="flex flex-col">
                         <span className="text-[8px] font-black uppercase tracking-widest text-muted-foreground/40">Network Identity</span>
                         <span className="text-[11px] font-bold tracking-tight">{(ward.user as any).email}</span>
                      </div>
                   </div>
                </div>

                <div className="flex items-center justify-between">
                   <div className="flex items-center gap-2">
                      <div className="h-2 w-2 rounded-full bg-brand-500 animate-pulse" />
                      <span className="text-[9px] font-black uppercase tracking-widest text-brand-500/60">Node Active</span>
                   </div>
                   <button className="flex items-center gap-2 text-[9px] font-black uppercase tracking-widest text-amber-500 hover:gap-3 transition-all">
                      Access Terminal <ArrowRight className="h-3 w-3" />
                   </button>
                </div>
             </div>
          </Card>
        ))}
      </div>

      <div className="p-8 rounded-[2.5rem] bg-amber-500/5 border border-amber-500/10 flex flex-col md:flex-row items-center justify-between gap-6">
         <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-2xl bg-amber-500/10 flex items-center justify-center">
               <ShieldCheck className="h-6 w-6 text-amber-500" />
            </div>
            <div className="flex flex-col">
               <h4 className="text-sm font-black uppercase italic tracking-tighter">Identity Protection Active</h4>
               <p className="text-[10px] font-medium text-muted-foreground leading-relaxed">Your guardian identity PROFESSIONALLY ANCHORES these student nodes. Any identity changes must be verified by the registrar.</p>
            </div>
         </div>
         <div className="flex items-center gap-2">
            <Zap className="h-4 w-4 text-amber-500 animate-pulse" />
            <span className="text-[9px] font-black uppercase tracking-[0.2em] text-amber-500/60">Institutional Security Protocol</span>
         </div>
      </div>
    </div>
  );
}
