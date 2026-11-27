'use client';

import { useMemo, useRef, useState, type ChangeEvent } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { Bell, FileText, Loader2, Paperclip, Search, Send, Users, X } from 'lucide-react';
import { BatchService } from '@/services/batch-service';
import { StudentService } from '@/services/student-service';
import { NotificationService, type NotificationAttachment, type NotificationTarget, type TargetedNotificationPayload } from '@/services/notification-service';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';

const targetOptions: { value: NotificationTarget; label: string; detail: string }[] = [
  { value: 'batches', label: 'Batches', detail: 'One or several batches' },
  { value: 'students', label: 'Students', detail: 'One or several students' },
  { value: 'all', label: 'All students', detail: 'Every active student' },
];

function notificationErrorMessage(error: unknown, fallback: string): string {
  if (isAxiosError<{ message?: string | string[] }>(error)) {
    const message = error.response?.data?.message;
    if (typeof message === 'string') return message;
    if (Array.isArray(message)) return message.join(', ');
  }
  return fallback;
}

export function NotificationComposer({ onSent }: { onSent: () => void }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [target, setTarget] = useState<NotificationTarget>('batches');
  const [batchIds, setBatchIds] = useState<string[]>([]);
  const [studentIds, setStudentIds] = useState<string[]>([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [priority, setPriority] = useState<TargetedNotificationPayload['priority']>('NORMAL');
  const [attachments, setAttachments] = useState<NotificationAttachment[]>([]);
  const [uploading, setUploading] = useState(false);
  const [working, setWorking] = useState(false);
  const [previewCount, setPreviewCount] = useState<number | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const previewVersion = useRef(0);

  const batches = useQuery({ queryKey: ['notification-batches'], queryFn: () => BatchService.getAll() });
  const students = useQuery({ queryKey: ['notification-students', search, page], queryFn: () => StudentService.getAll({ search, page, limit: 25 }), enabled: target === 'students' });
  const chosenBatchNames = useMemo(() => (batches.data ?? []).filter(batch => batchIds.includes(batch._id)).map(batch => batch.name), [batches.data, batchIds]);
  const invalidatePreview = () => { previewVersion.current += 1; setPreviewCount(null); setConfirmed(false); };
  const toggle = (id: string, values: string[], setter: (values: string[]) => void) => {
    setter(values.includes(id) ? values.filter(item => item !== id) : [...values, id]);
    invalidatePreview();
  };
  const payload = (): TargetedNotificationPayload => ({
    title: title.trim(), message: message.trim(), target, priority,
    ...(target === 'batches' ? { batchIds } : {}),
    ...(target === 'students' ? { studentIds } : {}),
    attachmentIds: attachments.map(attachment => attachment.id), category: 'ACADEMIC',
  });
  const valid = title.trim().length > 0 && title.trim().length <= 120 && message.trim().length > 0 && message.trim().length <= 2000 &&
    (target === 'all' || (target === 'batches' ? batchIds.length > 0 : studentIds.length > 0));

  const uploadFiles = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    event.target.value = '';
    if (!files.length) return;
    if (files.length + attachments.length > 5 || files.some(file => file.size > 10 * 1024 * 1024)) {
      toast({ title: 'Attachment limit', description: 'Attach up to 5 PDF, JPG, PNG or DOCX files, each under 10 MB.', variant: 'destructive' });
      return;
    }
    setUploading(true);
    try {
      for (const file of files) {
        const uploaded = await NotificationService.uploadAttachment(file);
        // Keep successful uploads visible even if a later file fails.
        setAttachments(previous => [...previous, uploaded]);
        invalidatePreview();
      }
    } catch (error: unknown) {
      toast({ title: 'File upload failed', description: notificationErrorMessage(error, 'Please try a supported file.'), variant: 'destructive' });
    } finally { setUploading(false); }
  };

  const preview = async () => {
    if (!valid || working || uploading) return;
    const version = ++previewVersion.current;
    setWorking(true); setPreviewCount(null);
    try {
      const response = await NotificationService.previewTargets(payload());
      // A changed title/audience while the request was pending invalidates it.
      if (version === previewVersion.current) setPreviewCount(response.recipientCount);
    } catch (error: unknown) {
      toast({ title: 'Recipients unavailable', description: notificationErrorMessage(error, 'Please try again.'), variant: 'destructive' });
    } finally { setWorking(false); }
  };
  const send = async () => {
    if (!valid || !confirmed || !previewCount || working || uploading) return;
    setWorking(true);
    try {
      const response = await NotificationService.sendTargeted(payload());
      toast({ title: 'Notification saved', description: `Added to ${response.recipientCount} student inboxes. All new notifications appear on their dashboard.` });
      await queryClient.invalidateQueries({ queryKey: ['notifications'] });
      await queryClient.invalidateQueries({ queryKey: ['sent-notifications'] });
      onSent();
    } catch (error: unknown) {
      invalidatePreview();
      toast({ title: 'Could not send notification', description: notificationErrorMessage(error, 'Check the recipient list and try again. Do not resend after an uncertain network response without checking saved notifications.'), variant: 'destructive' });
    } finally { setWorking(false); }
  };

  return <div className="grid min-w-0 gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(260px,0.7fr)]">
    <div className="min-w-0 space-y-5">
      <div className="space-y-2">
        <label className="text-sm font-semibold text-foreground">Send to</label>
        <div className="grid grid-cols-3 gap-2">{targetOptions.map(option => <button key={option.value} type="button" onClick={() => { setTarget(option.value); invalidatePreview(); }} className={`min-h-14 rounded-xl border px-2 py-3 text-center text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${target === option.value ? 'border-brand-500 bg-brand-500/10 text-brand-700 dark:text-brand-400' : 'border-border bg-card text-muted-foreground hover:bg-muted'}`}>
          {option.label}
        </button>)}</div>
      </div>
      {target === 'batches' && <div className="space-y-2"><label className="text-sm font-semibold">Select batches</label>
        <div className="max-h-44 space-y-1 overflow-y-auto rounded-xl border border-border p-2">
          {batches.isLoading && <p className="p-3 text-sm text-muted-foreground">Loading batches…</p>}
          {batches.isError && <p className="p-3 text-sm text-destructive">Could not load batches.</p>}
          {batches.data?.map(batch => <label key={batch._id} className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm hover:bg-muted/60"><input type="checkbox" checked={batchIds.includes(batch._id)} onChange={() => toggle(batch._id, batchIds, setBatchIds)} className="h-4 w-4 accent-emerald-600" /><span className="min-w-0 truncate">{batch.name}</span></label>)}
        </div>
        {!!chosenBatchNames.length && <p className="text-xs text-muted-foreground">Selected: {chosenBatchNames.join(', ')}</p>}
      </div>}
      {target === 'students' && <div className="space-y-2"><label className="text-sm font-semibold">Select students</label>
        <div className="relative"><Search className="absolute left-3 top-3.5 h-4 w-4 text-muted-foreground"/><input value={search} onChange={event => { setSearch(event.target.value); setPage(1); }} placeholder="Search name, phone or roll" className="h-11 w-full rounded-xl border border-input bg-background pl-9 pr-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring" /></div>
        <div className="max-h-44 space-y-1 overflow-y-auto rounded-xl border border-border p-2">
          {students.isLoading && <p className="p-3 text-sm text-muted-foreground">Searching students…</p>}
          {students.isError && <p className="p-3 text-sm text-destructive">Could not load students.</p>}
          {students.data?.data.map(student => <label key={student._id} className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm hover:bg-muted/60"><input type="checkbox" checked={studentIds.includes(student._id)} onChange={() => toggle(student._id, studentIds, setStudentIds)} className="h-4 w-4 accent-emerald-600" /><span className="min-w-0 truncate">{student.user?.fullName || student.studentId} <span className="text-muted-foreground">• {student.studentId}</span></span></label>)}
        </div>
        <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground"><span>{studentIds.length} selected</span><div className="flex gap-2"><Button type="button" size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage(value => value - 1)}>Previous</Button><Button type="button" size="sm" variant="outline" disabled={!students.data || page >= students.data.totalPages} onClick={() => setPage(value => value + 1)}>Next</Button></div></div>
      </div>}
      {target === 'all' && <div className="flex items-center gap-3 rounded-xl border border-brand-500/30 bg-brand-500/5 p-4 text-sm"><Users className="h-5 w-5 shrink-0 text-brand-600"/><span>All active students will receive this message. Confirm the exact count before sending.</span></div>}
      <div className="space-y-2"><label htmlFor="notification-title" className="text-sm font-semibold">Title</label><input id="notification-title" maxLength={120} value={title} onChange={event => { setTitle(event.target.value); invalidatePreview(); }} placeholder="Class schedule update" className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"/><p className="text-right text-xs text-muted-foreground">{title.length}/120</p></div>
      <div className="space-y-2"><label htmlFor="notification-message" className="text-sm font-semibold">Message</label><Textarea id="notification-message" maxLength={2000} value={message} onChange={event => { setMessage(event.target.value); invalidatePreview(); }} placeholder="Write the announcement…" className="min-h-36 resize-y"/><p className="text-right text-xs text-muted-foreground">{message.length}/2000</p></div>
      <div className="space-y-2"><label className="text-sm font-semibold">Files (optional)</label><label className="flex min-h-20 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-muted/30 p-4 text-sm text-muted-foreground hover:bg-muted/60"><Paperclip className="h-4 w-4"/>{uploading ? 'Uploading…' : 'Choose PDF, JPG, PNG or DOCX files'}<input type="file" multiple accept=".pdf,.jpg,.jpeg,.png,.docx" className="sr-only" disabled={working || uploading} onChange={uploadFiles}/></label>
        {attachments.map(attachment => <div key={attachment.id} className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm"><FileText className="h-4 w-4 text-brand-600"/><span className="min-w-0 flex-1 truncate">{attachment.filename}</span><button aria-label={`Remove ${attachment.filename}`} type="button" onClick={() => { setAttachments(items => items.filter(item => item.id !== attachment.id)); invalidatePreview(); }}><X className="h-4 w-4"/></button></div>)}
      </div>
    </div>
    <aside className="min-w-0 space-y-4 lg:sticky lg:top-0 lg:self-start">
      <div className="rounded-2xl border border-border bg-card p-4 sm:p-5"><div className="flex items-center gap-2"><Bell className="h-5 w-5 text-brand-600"/><h3 className="font-semibold">Student popup preview</h3></div><p className="mt-1 text-xs text-muted-foreground">Every new notification appears on the student dashboard.</p>
        {priority !== 'NORMAL' && <p className={`mt-3 text-xs font-bold uppercase tracking-wide ${priority === 'URGENT' ? 'text-destructive' : 'text-brand-700 dark:text-brand-400'}`}>{priority} update</p>}
        <div className="mt-4 space-y-3 rounded-xl border border-border bg-background p-4"><span className="rounded-full bg-brand-500/10 px-2.5 py-1 text-[10px] font-bold uppercase text-brand-700 dark:text-brand-400">New notification</span><h4 className="break-words text-base font-bold">{title || 'Your notification title'}</h4><p className="whitespace-pre-wrap break-words text-sm text-muted-foreground">{message || 'Students will see your message here.'}</p>{attachments.map(file => <div key={file.id} className="flex items-center gap-2 rounded-lg bg-muted/50 px-3 py-2 text-xs"><FileText className="h-4 w-4"/><span className="truncate">{file.filename}</span></div>)}<div className="flex gap-2"><span className="flex-1 rounded-lg border border-border px-3 py-2 text-center text-xs font-medium">Mark as read</span><span className="flex-1 rounded-lg bg-brand-600 px-3 py-2 text-center text-xs font-semibold text-white">Next</span></div></div>
      </div>
      <div className="space-y-3 rounded-2xl border border-border bg-card p-4 sm:p-5"><label className="text-sm font-semibold">Priority</label><div className="grid grid-cols-3 gap-2">{(['NORMAL','IMPORTANT','URGENT'] as const).map(value => <button key={value} type="button" onClick={() => { setPriority(value); invalidatePreview(); }} className={`rounded-lg border px-2 py-2 text-[10px] font-semibold ${priority === value ? 'border-brand-500 bg-brand-500/10 text-brand-700 dark:text-brand-400' : 'border-border text-muted-foreground'}`}>{value}</button>)}</div><p className="text-xs text-muted-foreground">Priority changes the label, not popup eligibility.</p>
        <Button type="button" variant="outline" className="w-full" disabled={!valid || working || uploading} onClick={() => void preview()}>{working ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <Users className="mr-2 h-4 w-4"/>}Preview recipients</Button>
        {previewCount !== null && <div className="rounded-xl bg-brand-500/10 p-3 text-sm"><strong>{previewCount}</strong> unique active students selected</div>}
        <label className="flex items-start gap-2 text-xs leading-5"><input type="checkbox" className="mt-1 h-4 w-4 accent-emerald-600" checked={confirmed} disabled={!valid || working || uploading} onChange={event => setConfirmed(event.target.checked)}/><span>I have reviewed the message and recipient selection.</span></label>
        <p className="text-xs leading-5 text-muted-foreground" aria-live="polite">{!valid ? 'Choose recipients and complete the title and message first.' : previewCount === null ? 'Click Preview recipients to verify the count. You can tick the checkbox now.' : previewCount === 0 ? 'No active students found. Change the recipient selection.' : confirmed ? 'Recipient count verified. Ready to send.' : 'Recipient count verified. Confirm the message to enable Send.'}</p>
        <Button type="button" className="w-full" disabled={!valid || !confirmed || !previewCount || working || uploading} onClick={() => void send()}>{working ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <Send className="mr-2 h-4 w-4"/>}Send notification</Button>
      </div>
    </aside>
  </div>;
}
