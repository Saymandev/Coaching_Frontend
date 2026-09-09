import { useState } from 'react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ShieldCheck, User as UserIcon, Loader2 } from 'lucide-react';
import { useExams } from '@/hooks/api/use-exams';

interface UnblockStudentModalProps {
  isOpen: boolean;
  onClose: () => void;
  examId: string | null;
  examTitle: string;
}

export function UnblockStudentModal({ isOpen, onClose, examId, examTitle }: UnblockStudentModalProps) {
  const [studentId, setStudentId] = useState('');
  const { unblockStudentAttempt } = useExams();

  const handleUnblock = () => {
    if (!examId || !studentId) return;

    unblockStudentAttempt.mutate(
      { examId, studentId },
      {
        onSuccess: () => {
          setStudentId('');
          onClose();
        }
      }
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md bg-background border-border">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-brand-500 font-black uppercase tracking-widest">
            <ShieldCheck className="h-5 w-5" />
            Unblock Student Attempt
          </DialogTitle>
          <DialogDescription className="text-xs">
            Revert an anti-cheat block for <span className="font-bold text-foreground">{examTitle}</span>. 
            This will reset their violations and allow them to resume the exam.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <label className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">
              Student ID
            </label>
            <div className="relative">
              <UserIcon className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Enter Student Object ID..."
                className="pl-9 bg-muted/50 border-border focus:border-brand-500"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
              />
            </div>
            <p className="text-[9px] text-muted-foreground italic">
              Note: You must enter the Student's database ID (not Roll Number).
            </p>
          </div>
        </div>

        <DialogFooter className="sm:justify-end">
          <Button 
            variant="ghost" 
            onClick={onClose}
            className="text-xs uppercase font-bold"
          >
            Cancel
          </Button>
          <Button 
            onClick={handleUnblock}
            disabled={!studentId || unblockStudentAttempt.isPending}
            className="bg-brand-500 text-black hover:bg-brand-400 text-xs uppercase font-black tracking-wider"
          >
            {unblockStudentAttempt.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              'Revert Block'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
