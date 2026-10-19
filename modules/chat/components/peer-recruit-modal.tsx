'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Search,
  UserPlus,
  Zap,
  Loader2,
  CheckCircle2,
  ShieldAlert
} from 'lucide-react';
import { useStudents } from '@/hooks/api/use-students';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import api from '@/lib/api-client';
import { useToast } from '@/hooks/use-toast';
import { useSession } from '@/hooks/api/use-session';

interface PeerRecruitModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeTargetIds?: string[];
}

export function PeerRecruitModal({ isOpen, onClose, activeTargetIds = [] }: PeerRecruitModalProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const { user } = useSession();
  const { students, isLoading } = useStudents({ search: searchTerm });
  const [isSending, setIsSending] = useState<string | null>(null);
  const { toast } = useToast();

  // Filter out self, active chats, and limit to 5
  const filteredStudents = students
    ?.filter((s: any) => s.user?._id !== user?.id && !activeTargetIds.includes(s.user?._id))
    ?.slice(0, 5);

  const handleSendRequest = async (targetId: string) => {
    try {
      setIsSending(targetId);
      await api.post('/chat/talk-requests', { targetId });
      toast({
        title: "Handshake Transmitted",
        description: "Your request has been deployed. 100 XP has been deducted from your matrix.",
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Transmission Failed",
        description: error.response?.data?.message || "Could not execute handshake protocol."
      });
    } finally {
      setIsSending(null);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-background border-border max-w-md rounded-[2rem] overflow-hidden">
        <div className="absolute inset-0 pointer-events-none opacity-20">
           <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_0%,#10b98120,transparent_50%)]" />
        </div>

        <DialogHeader className="relative z-10">
          <DialogTitle className="text-xl font-black uppercase italic tracking-tighter flex items-center gap-3">
             <UserPlus className="h-5 w-5 text-brand-700 dark:text-brand-500" />
             ADD STUDENT
          </DialogTitle>
          <DialogDescription className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground dark:text-muted-foreground/60">
             Initiate 1-to-1 encrypted handshake protocol
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 mt-4 relative z-10">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-brand-500 transition-colors" />
            <Input
              placeholder="SEARCH IDENTITY MATRIX..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-muted/50 border-border rounded-2xl h-12 pl-12 pr-6 outline-none transition-all text-[10px] font-black tracking-widest placeholder:text-muted-foreground/30 focus:border-brand-500/40"
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between px-2">
               <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground dark:text-muted-foreground/40">Available STUDENT</span>
               <div className="flex items-center gap-1 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
                  <Zap className="h-2.5 w-2.5 text-amber-700 dark:text-amber-500 fill-amber-500" />
                  <span className="text-[8px] font-black text-amber-700 dark:text-amber-500 uppercase">Cost: 100 XP</span>
               </div>
            </div>

            <div className="space-y-2 max-h-[300px] overflow-y-auto no-scrollbar">
              {isLoading ? (
                <div className="flex items-center justify-center py-10">
                   <Loader2 className="h-6 w-6 text-brand-700 dark:text-brand-500 animate-spin" />
                </div>
              ) : filteredStudents?.length === 0 ? (
                <div className="py-10 text-center border border-dashed border-border dark:border-border/50 rounded-2xl">
                   <ShieldAlert className="h-6 w-6 text-muted-foreground dark:text-muted-foreground/20 mx-auto mb-2" />
                   <p className="text-[9px] font-black uppercase text-muted-foreground dark:text-muted-foreground/40 tracking-widest">No matching identities detected</p>
                </div>
              ) : (
                filteredStudents?.map((student: any) => (
                  <div
                    key={student._id}
                    className="p-4 rounded-2xl bg-muted/50 border border-border dark:border-border/50 flex items-center justify-between group hover:bg-muted/50 hover:border-border transition-all"
                  >
                    <div className="flex items-center gap-4">
                      <Avatar className="h-10 w-10 border-2 border-border dark:border-border/50 group-hover:border-brand-500/20 transition-all">
                        <AvatarImage src={student.user?.avatarUrl} />
                        <AvatarFallback className="bg-brand-500/10 text-brand-700 dark:text-brand-500 font-black uppercase text-xs">
                          {student.user?.fullName?.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col">
                        <span className="text-[11px] font-black uppercase tracking-tight">{student.user?.fullName}</span>
                        <span className="text-[9px] font-bold text-brand-700 dark:text-brand-500 uppercase tracking-widest">{student.studentId}</span>
                      </div>
                    </div>

                    <Button
                      size="sm"
                      onClick={() => handleSendRequest(student.user?._id)}
                      disabled={!!isSending}
                      className="h-9 px-4 rounded-xl bg-brand-500 hover:bg-brand-600 text-black text-[9px] font-black uppercase tracking-widest gap-2 shadow-lg shadow-brand-500/10"
                    >
                      {isSending === student.user?._id ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <>
                          Request <UserPlus className="h-3 w-3" />
                        </>
                      )}
                    </Button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="mt-6 p-4 rounded-2xl bg-amber-500/5 border border-amber-500/10 flex items-start gap-3">
           <ShieldAlert className="h-4 w-4 text-amber-700 dark:text-amber-500 shrink-0 mt-0.5" />
           <p className="text-[8px] font-bold text-amber-700 dark:text-amber-500/80 uppercase leading-relaxed tracking-wider">
              Warning: Peer-to-peer protocols require XP investment. Excessively restricted STUDENT (10+ reports) will be automatically decommissioned from 1-to-1 chat matrix.
           </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
