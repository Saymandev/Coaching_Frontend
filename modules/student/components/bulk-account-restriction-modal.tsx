'use client';

import { useEffect, useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, CheckCircle2, ClipboardList, Loader2, ShieldCheck, ShieldX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import {
  AccountRestrictionPreview,
  AccountRestrictionResult,
  UserService,
} from '@/services/user-service';

interface BulkAccountRestrictionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedUserIds: string[];
  onApplied: () => void;
}

function describeError(error: unknown): string {
  const response = (error as { response?: { data?: { message?: string | string[] } } })?.response;
  const message = response?.data?.message;
  return Array.isArray(message) ? message.join(', ') : message || 'The request failed. Please try again.';
}

export function BulkAccountRestrictionModal({
  open,
  onOpenChange,
  selectedUserIds,
  onApplied,
}: BulkAccountRestrictionModalProps) {
  const queryClient = useQueryClient();
  const [source, setSource] = useState<'selected' | 'rolls'>('rolls');
  const [rollInput, setRollInput] = useState('');
  const [action, setAction] = useState<'restrict' | 'restore'>('restrict');
  const [reason, setReason] = useState('');
  const [preview, setPreview] = useState<AccountRestrictionPreview | null>(null);
  const [result, setResult] = useState<AccountRestrictionResult | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [loading, setLoading] = useState<'preview' | 'apply' | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setSource(selectedUserIds.length ? 'selected' : 'rolls');
    setRollInput('');
    setAction('restrict');
    setReason('');
    setPreview(null);
    setResult(null);
    setConfirmed(false);
    setError('');
  }, [open]); // Reset the workflow when opening, never while the admin is typing.

  const rolls = useMemo(
    () => [...new Set(rollInput.split(/[\s,;]+/).map((roll) => roll.trim()).filter(Boolean))],
    [rollInput],
  );
  const needsChange = preview?.matched.filter(
    (student) => student.isAccountRestricted !== (action === 'restrict'),
  ) || [];
  const readyToApply =
    needsChange.length > 0 &&
    confirmed &&
    (action === 'restore' || reason.trim().length >= 3) &&
    reason.trim().length <= 500 &&
    !preview?.ambiguous.length;

  const changeSource = (next: 'selected' | 'rolls') => {
    setSource(next);
    setPreview(null);
    setResult(null);
    setConfirmed(false);
    setError('');
  };

  const changeAction = (next: 'restrict' | 'restore') => {
    setAction(next);
    setConfirmed(false);
    setResult(null);
    setError('');
  };

  const runPreview = async () => {
    const identifiers = source === 'selected' ? selectedUserIds : rolls;
    if (!identifiers.length || identifiers.length > 200) {
      setError('Enter or select between 1 and 200 students per operation.');
      return;
    }
    setLoading('preview');
    setPreview(null);
    setResult(null);
    setConfirmed(false);
    setError('');
    try {
      const data = await UserService.previewAccountRestrictions(
        source === 'selected' ? { userIds: identifiers } : { rollNumbers: identifiers },
      );
      setPreview(data);
    } catch (err) {
      setError(describeError(err));
    } finally {
      setLoading(null);
    }
  };

  const apply = async () => {
    if (!preview || !readyToApply || loading) return;
    setLoading('apply');
    setError('');
    try {
      // Only apply exact user IDs returned by server-side preview.
      const data = await UserService.applyAccountRestrictions({
        userIds: needsChange.map((student) => student.userId),
        isAccountRestricted: action === 'restrict',
        reason: reason.trim(),
      });
      setResult(data);
      setConfirmed(false);
      await queryClient.invalidateQueries({ queryKey: ['students'] });
      onApplied();
    } catch (err) {
      setError(describeError(err));
    } finally {
      setLoading(null);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!loading) onOpenChange(next); }}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-background border-border p-5 sm:p-7">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl font-bold">
            <ShieldCheck className="h-5 w-5 text-brand-500" />
            Bulk account access
          </DialogTitle>
          <DialogDescription>
            Restrict or restore several student accounts together. Preview exact matches before changing access.
          </DialogDescription>
        </DialogHeader>

        {result ? (
          <div className="space-y-4" role="status">
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4">
              <div className="flex items-center gap-2 font-semibold text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-5 w-5" /> Request completed
              </div>
              <p className="mt-2 text-sm">
                {result.updated} account{result.updated === 1 ? '' : 's'} changed.
                {result.alreadyInState > 0 && ` ${result.alreadyInState} already had the requested status.`}
              </p>
            </div>
            {result.notFound.length > 0 && (
              <p className="text-sm text-amber-600">Not found: {result.notFound.join(', ')}</p>
            )}
            {result.auditLogFailures.length > 0 && (
              <p className="text-sm text-amber-600">Some external audit logs failed, but account history was saved.</p>
            )}
            <Button className="w-full" onClick={() => onOpenChange(false)}>Done</Button>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex flex-wrap gap-2">
              <Button type="button" size="sm" variant={source === 'selected' ? 'default' : 'outline'} disabled={!selectedUserIds.length || !!loading} onClick={() => changeSource('selected')}>
                Selected students ({selectedUserIds.length})
              </Button>
              <Button type="button" size="sm" variant={source === 'rolls' ? 'default' : 'outline'} disabled={!!loading} onClick={() => changeSource('rolls')}>
                <ClipboardList className="mr-2 h-4 w-4" /> Paste roll numbers
              </Button>
            </div>

            {source === 'rolls' ? (
              <div className="space-y-2">
                <label className="text-sm font-semibold" htmlFor="bulk-account-rolls">OMR rolls or Student IDs</label>
                <Textarea
                  id="bulk-account-rolls"
                  value={rollInput}
                  onChange={(event) => { setRollInput(event.target.value); setPreview(null); setConfirmed(false); }}
                  placeholder={'0862, 1904, 1999\nSTM2024-001'}
                  rows={4}
                  disabled={!!loading}
                  className="font-mono"
                />
                <p className="text-xs text-muted-foreground">Separate values using spaces, commas or new lines. Leading zeros are preserved. Up to 200 per request. {rolls.length} unique value(s).</p>
              </div>
            ) : (
              <p className="rounded-lg border border-border bg-muted/40 p-3 text-sm">
                {selectedUserIds.length} account(s) selected from the Student table.
              </p>
            )}

            <div className="flex flex-wrap gap-2">
              <Button type="button" size="sm" variant={action === 'restrict' ? 'destructive' : 'outline'} onClick={() => changeAction('restrict')} disabled={!!loading}>
                <ShieldX className="mr-2 h-4 w-4" /> Restrict access
              </Button>
              <Button type="button" size="sm" variant={action === 'restore' ? 'default' : 'outline'} onClick={() => changeAction('restore')} disabled={!!loading}>
                <ShieldCheck className="mr-2 h-4 w-4" /> Restore access
              </Button>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold" htmlFor="bulk-account-reason">
                Reason {action === 'restrict' ? '(required)' : '(optional)'}
              </label>
              <Textarea
                id="bulk-account-reason"
                value={reason}
                onChange={(event) => { setReason(event.target.value); setConfirmed(false); }}
                placeholder={action === 'restrict' ? 'Why are these accounts being restricted?' : 'Why is access being restored?'}
                rows={2}
                maxLength={500}
                disabled={!!loading}
              />
              <p className="text-xs text-muted-foreground">Saved with each account's restriction history. {reason.length}/500</p>
            </div>

            <Button variant="outline" className="w-full" onClick={runPreview} disabled={!!loading || (source === 'selected' ? !selectedUserIds.length : !rolls.length)}>
              {loading === 'preview' ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              {loading === 'preview' ? 'Checking matches…' : 'Preview matching students'}
            </Button>

            {preview && (
              <div className="space-y-3 rounded-xl border border-border p-3 sm:p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-sm">{preview.matched.length} matched</span>
                  <span className="text-xs text-muted-foreground">
                    {needsChange.length} will change · {preview.matched.length - needsChange.length} already in this state
                  </span>
                </div>
                {preview.notFound.length > 0 && (
                  <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-700 dark:text-amber-400">
                    <AlertTriangle className="mr-1 inline h-4 w-4" /> Not found (will be skipped): {preview.notFound.join(', ')}
                  </div>
                )}
                {preview.ambiguous.length > 0 && (
                  <div role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-600 dark:text-red-400">
                    Ambiguous roll/ID: {preview.ambiguous.join(', ')}. Resolve these first; nothing will be applied.
                  </div>
                )}
                <div className="max-h-52 overflow-y-auto divide-y divide-border rounded-lg border border-border">
                  {preview.matched.map((student) => (
                    <div key={student.userId} className="flex items-center justify-between gap-3 p-3 text-xs">
                      <div className="min-w-0">
                        <p className="font-semibold truncate">{student.fullName}</p>
                        <p className="text-muted-foreground truncate">ID: {student.studentId} · OMR: {student.omrRoll || '—'}</p>
                      </div>
                      <span className={student.isAccountRestricted ? 'text-red-500 font-semibold' : 'text-emerald-600 dark:text-emerald-400 font-semibold'}>
                        {student.isAccountRestricted ? 'Restricted' : 'Active'}
                      </span>
                    </div>
                  ))}
                  {!preview.matched.length && <p className="p-4 text-center text-xs text-muted-foreground">No matching students.</p>}
                </div>
                {needsChange.length > 0 && !preview.ambiguous.length && (
                  <label className="flex items-start gap-3 rounded-lg bg-muted/40 p-3 text-sm cursor-pointer">
                    <Checkbox checked={confirmed} onCheckedChange={(value) => setConfirmed(value === true)} disabled={!!loading} />
                    <span>I confirm that {needsChange.length} student account(s) should be {action === 'restrict' ? 'restricted' : 'restored'}.</span>
                  </label>
                )}
                <Button
                  type="button"
                  className="w-full"
                  variant={action === 'restrict' ? 'destructive' : 'default'}
                  disabled={!readyToApply || !!loading}
                  onClick={apply}
                >
                  {loading === 'apply' && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {action === 'restrict' ? 'Confirm restriction' : 'Confirm restoration'} ({needsChange.length})
                </Button>
              </div>
            )}
            {error && <div role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">{error}</div>}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
