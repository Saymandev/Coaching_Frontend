'use client';

import { useState } from 'react';
import { 
  Zap, 
  Cpu, 
  MessageSquare, 
  ShieldAlert,
  Loader2,
  CheckCircle2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from '@/hooks/use-toast';
import api from '@/lib/api-client';
import { cn } from '@/lib/utils';
import { useQueryClient } from '@tanstack/react-query';

interface Teacher {
  id: string;
  fullName: string;
  image?: string;
  subject?: string;
}

interface NexusTalkRequestModalProps {
  teachers: Teacher[];
  activeTargetIds?: string[];
}

export const NexusTalkRequestModal = ({ teachers = [], activeTargetIds = [] }: NexusTalkRequestModalProps) => {
  const [selectedTeacherId, setSelectedTeacherId] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const handleSendSignal = async () => {
    if (!selectedTeacherId) return;

    try {
      setIsSending(true);
      await api.post('/chat/talk-requests', { targetId: selectedTeacherId });
      
      setIsSuccess(true);
      toast({
        title: "Signal Synchronized",
        description: "Your communication request has been prioritized and dispatched.",
      });

      // Invalidate queries to refresh XP balance and requests list
      queryClient.invalidateQueries({ queryKey: ['student-me'] });
      queryClient.invalidateQueries({ queryKey: ['talk-requests'] });

      setTimeout(() => {
        setIsSuccess(false);
        setSelectedTeacherId(null);
      }, 3000);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Transmission Failure",
        description: error.response?.data?.message || "Insufficient XP or protocol interruption.",
      });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button className="w-full h-12 px-6 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-black font-black uppercase tracking-[0.2em] shadow-xl shadow-emerald-500/20 group flex items-center justify-center gap-3 transition-all text-[10px] italic">
           <MessageSquare className="h-4 w-4 shrink-0 group-hover:scale-110 transition-transform" />
           Initialize Talk Protocol
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px] bg-[#0a0a0a] border-white/10 rounded-[2.5rem] overflow-hidden p-0 shadow-2xl">
        <div className="relative p-8">
           {/* HUD Background */}
           <div className="absolute inset-0 pointer-events-none opacity-[0.03]">
              <div className="absolute top-0 left-0 w-64 h-64 bg-emerald-500 rounded-full blur-[100px] -translate-x-1/2 -translate-y-1/2" />
           </div>

           <DialogHeader className="mb-8 items-center text-center">
              <div className="h-16 w-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mb-4">
                 <Cpu className="h-8 w-8 text-emerald-500" />
              </div>
              <DialogTitle className="text-2xl font-black uppercase italic tracking-tighter">
                Communication <span className="text-emerald-500 text-3xl italic"> Uplink</span>
              </DialogTitle>
              <DialogDescription className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] mt-2 leading-relaxed">
                Spend <span className="text-emerald-500">100 Intelligence XP</span> to establish a direct neural link with an institutional expert. 
              </DialogDescription>
           </DialogHeader>

           <div className="grid gap-4 py-4 max-h-[300px] overflow-y-auto no-scrollbar">
              {teachers
                .filter(t => !activeTargetIds.includes(t.id))
                .map((teacher) => (
                <div 
                  key={teacher.id}
                  onClick={() => !isSending && !isSuccess && setSelectedTeacherId(teacher.id)}
                  className={cn(
                    "flex items-center gap-4 p-4 rounded-2xl border transition-all cursor-pointer group",
                    selectedTeacherId === teacher.id 
                      ? "bg-emerald-500/10 border-emerald-500 shadow-xl shadow-emerald-500/5" 
                      : "bg-white/[0.03] border-white/5 hover:border-white/10"
                  )}
                >
                  <Avatar className="h-12 w-12 rounded-xl border border-white/10">
                     <AvatarImage src={teacher.image} />
                     <AvatarFallback className="bg-emerald-500/10 text-emerald-500 font-bold uppercase">
                        {teacher.fullName.charAt(0)}
                     </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 flex flex-col items-start">
                     <span className="text-[11px] font-black uppercase tracking-widest">{teacher.fullName}</span>
                     <span className="text-[9px] font-bold text-muted-foreground uppercase mt-1 tracking-widest italic opacity-40">
                       Subject Specialist • {teacher.subject || 'Nexus Faculty'}
                     </span>
                  </div>
                  {selectedTeacherId === teacher.id && (
                    <div className="h-6 w-6 rounded-lg bg-emerald-500 flex items-center justify-center animate-in zoom-in">
                       <CheckCircle2 className="h-4 w-4 text-black" />
                    </div>
                  )}
                </div>
              ))}
           </div>

           <div className="pt-8 flex flex-col gap-4">
              <div className="flex items-center justify-between px-4 py-3 rounded-xl bg-white/[0.02] border border-white/5">
                 <div className="flex items-center gap-3">
                    <Zap className="h-4 w-4 text-emerald-500" />
                    <span className="text-[9px] font-black uppercase tracking-widest opacity-60">Protocol Cost</span>
                 </div>
                 <span className="text-xs font-black text-emerald-500">100 XP</span>
              </div>

              <Button 
                onClick={handleSendSignal}
                disabled={!selectedTeacherId || isSending || isSuccess}
                className={cn(
                  "w-full h-14 rounded-2xl font-black uppercase tracking-widest text-black transition-all",
                  isSuccess ? "bg-emerald-500" : "bg-emerald-500 hover:bg-emerald-600"
                )}
              >
                {isSending ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : isSuccess ? (
                  <CheckCircle2 className="h-5 w-5 mr-2" />
                ) : (
                  "Initiate Signal Dispatch"
                )}
              </Button>
              
              <div className="flex items-center gap-2 justify-center opacity-30">
                 <ShieldAlert className="h-3 w-3" />
                 <span className="text-[8px] font-black uppercase tracking-widest">Encrypted Institutional Tunnel</span>
              </div>
           </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
