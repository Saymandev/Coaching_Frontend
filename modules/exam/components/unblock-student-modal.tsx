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
import { ShieldCheck, User as UserIcon, Loader2, Search } from 'lucide-react';
import { useExams } from '@/hooks/api/use-exams';
import { useStudents } from '@/hooks/api/use-students';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useDebounce } from '@/hooks/use-debounce';
import { useAuthStore } from '@/store/use-auth-store';
import { DeviceRecoveryPanel } from './device-recovery-panel';

interface UnblockStudentModalProps {
  isOpen: boolean;
  onClose: () => void;
  examId: string | null;
  examTitle: string;
}

export function UnblockStudentModal({ isOpen, onClose, examId, examTitle }: UnblockStudentModalProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearchTerm = useDebounce(searchTerm, 500);
  const [studentId, setStudentId] = useState('');
  const isAdmin = useAuthStore(state => state.user?.role === 'admin');
  const { unblockStudentAttempt } = useExams();
  
  // Use backend search instead of fetching all and filtering frontend
  const { students, isLoading } = useStudents({ search: debouncedSearchTerm, limit: 10 });

  const eligibleStudents = students || [];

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
            {isAdmin ? 'Unblock, Retry or Device Recovery' : 'Unblock or Approve Retry'}
          </DialogTitle>
          <DialogDescription className="text-xs">
            Approve access for <span className="font-bold text-foreground">{examTitle}</span>.
            An unfinished blocked attempt resumes. A finalized attempt receives a linked replacement with its saved answers;
            the earlier result stays in history and is removed from active scoring. The exam end time still applies.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4 max-h-[60vh] overflow-y-auto">
          {!studentId ? (
            <div className="space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search student by name or ID..."
                  className="pl-9 bg-muted/50 border-border focus:border-brand-500"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              <div className="space-y-2 mt-4">
                {isLoading ? (
                  <div className="flex items-center justify-center p-4">
                    <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                  </div>
                ) : eligibleStudents.length === 0 ? (
                  <div className="text-center p-4 text-xs text-muted-foreground">
                    No students found matching your search.
                  </div>
                ) : (
                  eligibleStudents.slice(0, 10).map((student: any) => (
                    <div 
                      key={student._id}
                      onClick={() => setStudentId(student._id)}
                      className="flex items-center gap-3 p-3 rounded-xl border border-border/50 hover:border-brand-500 hover:bg-brand-500/10 cursor-pointer transition-all"
                    >
                      <Avatar className="h-8 w-8 ring-1 ring-border">
                        <AvatarImage src={student.user?.avatar} />
                        <AvatarFallback className="bg-brand-500/20 text-brand-500 text-xs font-black">
                          {student.user?.fullName?.charAt(0) || '?'}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-black truncate">{student.user?.fullName}</div>
                        <div className="text-[10px] text-muted-foreground font-mono truncate">{student.studentId}</div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="p-4 bg-muted/50 rounded-xl border border-border flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full bg-brand-500/20 flex items-center justify-center">
                    <UserIcon className="h-4 w-4 text-brand-500" />
                  </div>
                  <div>
                    <div className="text-xs font-black">Student Selected</div>
                    <div className="text-[10px] text-muted-foreground font-mono">ID: {studentId}</div>
                  </div>
                </div>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => setStudentId('')}
                  className="text-[10px] uppercase font-bold text-muted-foreground hover:text-foreground"
                >
                  Change
                </Button>
              </div>
            </div>
          )}
          {isAdmin && studentId && examId && isOpen && <DeviceRecoveryPanel
            key={`${examId}:${studentId}`} examId={examId} studentId={studentId} />}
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
              'Approve Access'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

