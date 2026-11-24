'use client';

import { useQuery } from '@tanstack/react-query';
import { History, RotateCcw, ShieldCheck, ShieldX } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { UserService } from '@/services/user-service';

interface AccountRestrictionHistoryModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userId: string;
  studentName: string;
}

function formatChangedAt(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Date unavailable';
  return new Intl.DateTimeFormat('en-BD', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

export function AccountRestrictionHistoryModal({
  open,
  onOpenChange,
  userId,
  studentName,
}: AccountRestrictionHistoryModalProps) {
  const { data, isPending, isError, refetch, isFetching } = useQuery({
    queryKey: ['account-restriction-history', userId],
    queryFn: () => UserService.getAccountRestrictionHistory(userId),
    enabled: open && !!userId,
    refetchOnMount: 'always',
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto border-border bg-background p-5 sm:p-7">
        <DialogHeader className="space-y-2">
          <div className="flex items-center gap-2 text-brand-500">
            <History className="h-5 w-5" aria-hidden="true" />
            <span className="text-xs font-bold uppercase tracking-widest">Account access log</span>
          </div>
          <DialogTitle className="text-xl sm:text-2xl">Restriction History</DialogTitle>
          <DialogDescription>
            Restrict and restore actions recorded for {studentName}.
          </DialogDescription>
        </DialogHeader>

        {isPending ? (
          <div className="space-y-3 py-3" role="status" aria-label="Loading account history">
            <Skeleton className="h-12 w-full rounded-lg" />
            <Skeleton className="h-28 w-full rounded-lg" />
            <Skeleton className="h-28 w-full rounded-lg" />
          </div>
        ) : isError ? (
          <div className="space-y-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4" role="alert">
            <p className="text-sm text-destructive">Could not load restriction history. Please try again.</p>
            <Button size="sm" variant="outline" onClick={() => refetch()} disabled={isFetching}>
              <RotateCcw className="mr-2 h-4 w-4" /> Retry
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-muted/30 p-3">
              <span className="text-sm font-semibold">Current account status</span>
              <Badge variant={data?.isAccountRestricted ? 'destructive' : 'secondary'}>
                {data?.isAccountRestricted ? 'Restricted' : 'Active'}
              </Badge>
            </div>

            {data?.history.length ? (
              <ol className="space-y-3 max-h-[55vh] overflow-y-auto pr-1" aria-label="Account restriction events">
                {data.history.map((event, index) => (
                  <li key={`${event.changedAt}-${index}`} className="rounded-xl border border-border bg-muted/20 p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 font-semibold text-sm">
                        {event.restricted ? (
                          <ShieldX className="h-4 w-4 text-destructive" aria-hidden="true" />
                        ) : (
                          <ShieldCheck className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                        )}
                        {event.restricted ? 'Access restricted' : 'Access restored'}
                      </div>
                      <Badge variant={event.restricted ? 'destructive' : 'secondary'}>
                        {event.restricted ? 'Restrict' : 'Restore'}
                      </Badge>
                    </div>
                    <dl className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-[90px_1fr]">
                      <dt className="text-muted-foreground">When</dt>
                      <dd className="font-medium">{formatChangedAt(event.changedAt)}</dd>
                      <dt className="text-muted-foreground">By</dt>
                      <dd className="font-medium">{event.changedBy?.fullName || 'Unknown administrator'}</dd>
                      <dt className="text-muted-foreground">Reason</dt>
                      <dd className="whitespace-pre-wrap break-words">{event.reason?.trim() || 'No reason recorded'}</dd>
                    </dl>
                  </li>
                ))}
              </ol>
            ) : (
              <div className="rounded-xl border border-dashed border-border p-8 text-center space-y-2">
                <History className="mx-auto h-8 w-8 text-muted-foreground" aria-hidden="true" />
                <p className="text-sm font-semibold">No restriction history recorded yet</p>
                <p className="text-xs text-muted-foreground">
                  Actions made before history tracking was added may not appear here.
                </p>
              </div>
            )}
            <div className="flex justify-end">
              <Button variant="outline" onClick={() => onOpenChange(false)}>Close</Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
