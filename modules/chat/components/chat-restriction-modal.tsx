'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription
} from "@/components/ui/dialog";
import { Button } from '@/components/ui/button';
import { ShieldAlert, Clock, Info, ShieldX } from 'lucide-react';
import { ChatService } from '@/services/chat-service';
import { useToast } from '@/hooks/use-toast';
import { useQueryClient } from '@tanstack/react-query';

interface ChatRestrictionModalProps {
  isOpen: boolean;
  onClose: () => void;
  userId: string;
  userName: string;
}

export const ChatRestrictionModal = ({ isOpen, onClose, userId, userName }: ChatRestrictionModalProps) => {
  const [duration, setDuration] = useState<number>(60); // Default 1 hour
  const [reason, setReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const presets = [
    { label: '1 Hour', value: 60 },
    { label: '24 Hours', value: 1440 },
    { label: '7 Days', value: 10080 },
    { label: 'Permanent', value: 0 },
  ];

  const handleRestrict = async () => {
    if (!reason.trim()) {
      toast({
        variant: "destructive",
        title: "Validation Needed",
        description: "Please provide a rationale for this protocol modulation."
      });
      return;
    }

    try {
      setIsSubmitting(true);
      await ChatService.restrictUser(userId, duration, reason);

      // Invalidate all STUDENT queries to reflect the modulation
      queryClient.invalidateQueries({ queryKey: ['students'] });
      queryClient.invalidateQueries({ queryKey: ['teachers'] });
      queryClient.invalidateQueries({ queryKey: ['users'] });

      toast({
        title: "BATCH Lockdown Active",
        description: `${userName} has been restricted for ${duration === 0 ? 'eternity' : duration + ' minutes'}.`,
      });
      onClose();
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Protocol Error",
        description: "Failed to broadcast restriction signal through the matrix."
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md bg-background border-border rounded-[2.5rem] p-10 shadow-2xl overflow-hidden">
        {/* HUD Background Decoration */}
        <div className="absolute inset-0 pointer-events-none opacity-[0.02]">
           <div className="absolute top-0 right-0 w-64 h-64 bg-red-500 rounded-full blur-[100px]" />
        </div>

        <DialogHeader className="space-y-4 relative z-10">
          <div className="h-14 w-14 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center">
             <ShieldX className="h-7 w-7 text-red-700 dark:text-red-500" />
          </div>
          <div className="space-y-1">
            <DialogTitle className="text-3xl font-black uppercase italic tracking-tighter">
              Communication <span className="text-red-700 dark:text-red-500">Restriction</span>
            </DialogTitle>
            <DialogDescription className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">
              STUDENT: <span className="text-foreground">{userName}</span>
            </DialogDescription>
          </div>
        </DialogHeader>

        <div className="space-y-8 mt-8 relative z-10">
          {/* Duration Matrix */}
          <div className="space-y-3">
             <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground dark:text-muted-foreground/60">
                <Clock className="h-3 w-3" />
                <span>Restriction Duration</span>
             </div>
             <div className="grid grid-cols-2 gap-2">
                {presets.map((preset) => (
                   <button
                     key={preset.label}
                     onClick={() => setDuration(preset.value)}
                     className={`h-12 rounded-xl border text-[9px] font-black uppercase tracking-widest transition-all ${
                       duration === preset.value
                       ? "bg-red-500 border-red-500 text-black shadow-lg shadow-red-500/20"
                       : "bg-muted/50 border-border text-muted-foreground dark:text-muted-foreground/50 hover:bg-muted hover:border-border"
                     }`}
                   >
                     {preset.label}
                   </button>
                ))}
             </div>
          </div>

          {/* Rationale Input */}
          <div className="space-y-3">
             <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground dark:text-muted-foreground/60">
                <Info className="h-3 w-3" />
                <span>Protocol Violation Rationale</span>
             </div>
             <textarea
               value={reason}
               onChange={(e) => setReason(e.target.value)}
               placeholder="Enter reason for restriction..."
               className="w-full h-24 p-4 rounded-2xl bg-muted/50 border border-border focus:border-red-500/40 outline-none resize-none text-xs font-bold transition-all"
             />
          </div>

          <div className="flex gap-4 pt-4">
             <Button
               variant="ghost"
               className="flex-1 h-14 rounded-2xl text-[10px] font-black uppercase tracking-widest border border-border dark:border-border/50 hover:bg-muted"
               onClick={onClose}
             >
               Cancel
             </Button>
             <Button
               disabled={isSubmitting}
               className="flex-1 h-14 rounded-2xl bg-red-500 hover:bg-red-600 text-black text-[10px] font-black uppercase tracking-widest shadow-xl shadow-red-500/10"
               onClick={handleRestrict}
             >
               {isSubmitting ? 'Transmitting...' : 'Apply Restriction'}
             </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
