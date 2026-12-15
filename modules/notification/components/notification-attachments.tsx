'use client';

import { useEffect, useState } from 'react';
import { Download, Expand, FileText, ImageIcon, Loader2, RefreshCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { isNotificationImage, notificationFileSize } from '@/lib/notification-ui';
import { NotificationService, openNotificationAttachment, type NotificationAttachment } from '@/services/notification-service';

function AttachmentItem({ file }: { file: NotificationAttachment }) {
  const { toast } = useToast();
  const image = isNotificationImage(file.mime);
  const [retryKey, setRetryKey] = useState(0);
  const requestKey = JSON.stringify([file.id, image, retryKey]);
  const [preview, setPreview] = useState<{ key: string; url: string | null; failed: boolean } | null>(null);
  const currentPreview = preview?.key === requestKey ? preview : null;
  const loading = image && !currentPreview;
  const failed = currentPreview?.failed ?? false;
  const previewUrl = currentPreview?.url ?? null;
  const [expanded, setExpanded] = useState(false);
  const [expandedUrl, setExpandedUrl] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    if (!image) return;
    let active = true;
    void NotificationService.getAttachmentLink(file.id).then(({ url }) => {
      if (!url.startsWith('https://')) throw new Error('Invalid secure image URL');
      if (active) setPreview({ key: requestKey, url, failed: false });
    }).catch(() => { if (active) setPreview({ key: requestKey, url: null, failed: true }); });
    return () => { active = false; };
  }, [file.id, image, requestKey]);

  const download = async () => {
    if (downloading) return;
    setDownloading(true);
    try {
      await openNotificationAttachment(file.id, { download: true });
    } catch {
      toast({ title: 'Download unavailable', description: 'Please retry. The secure file link may have expired.', variant: 'destructive' });
    } finally { setDownloading(false); }
  };

  const expand = async () => {
    setExpanded(true);
    setExpandedUrl(null);
    try {
      // Always request a fresh 60-second link when opening full-size preview.
      const { url } = await NotificationService.getAttachmentLink(file.id);
      if (!url.startsWith('https://')) throw new Error('Invalid secure image URL');
      setExpandedUrl(url);
    } catch {
      toast({ title: 'Preview unavailable', description: 'Try opening the image again.', variant: 'destructive' });
      setExpanded(false);
    }
  };

  return <div className="min-w-0 space-y-3 rounded-xl border border-border bg-muted/20 p-3">
    <div className="flex min-w-0 flex-wrap items-center gap-2 sm:flex-nowrap">
      <span className="rounded-lg bg-background p-2 text-primary" aria-hidden="true">{image ? <ImageIcon className="h-4 w-4"/> : <FileText className="h-4 w-4"/>}</span>
      <div className="min-w-0 flex-1 basis-[120px]"><p className="truncate text-sm font-medium" title={file.filename}>{file.filename}</p><p className="text-xs text-muted-foreground">{notificationFileSize(file.bytes)} · {image ? 'Image' : file.mime.includes('pdf') ? 'PDF document' : 'Word document'}</p></div>
      <Button type="button" size="sm" variant="outline" className="shrink-0" disabled={downloading} onClick={() => void download()}>
        {downloading ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin"/> : <Download className="mr-1.5 h-4 w-4"/>}Download
      </Button>
    </div>
    {image && <div className="overflow-hidden rounded-lg border border-border bg-background">
      {loading ? <div role="status" className="flex h-44 items-center justify-center gap-2 text-xs text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin"/>Loading image preview…</div>
        : failed || !previewUrl ? <div className="flex h-32 flex-col items-center justify-center gap-2"><p className="text-xs text-muted-foreground">Image preview unavailable</p><Button type="button" size="sm" variant="ghost" onClick={() => setRetryKey(value => value + 1)}><RefreshCcw className="mr-1.5 h-3.5 w-3.5"/>Retry preview</Button></div>
        : <button type="button" className="group relative block w-full cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label={`Expand image ${file.filename}`} onClick={() => void expand()}>
          {/* The signed file URL is short-lived and intentionally not passed to Next's image optimizer. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={previewUrl} alt={file.filename} loading="lazy" referrerPolicy="no-referrer" className="mx-auto max-h-60 w-full object-contain" onError={() => setPreview({ key: requestKey, url: null, failed: true })}/>
          <span className="absolute bottom-2 right-2 flex items-center gap-1 rounded-md bg-background/90 px-2 py-1 text-xs font-semibold text-foreground opacity-90 shadow"><Expand className="h-3.5 w-3.5"/> View</span>
        </button>}
    </div>}
    {image && <Dialog open={expanded} onOpenChange={setExpanded}>
      <DialogContent className="w-[calc(100vw-1rem)] max-w-4xl">
        <DialogHeader><DialogTitle>{file.filename}</DialogTitle><DialogDescription>Image preview · {notificationFileSize(file.bytes)}</DialogDescription></DialogHeader>
        {expandedUrl ? <div className="overflow-auto rounded-lg bg-muted/30">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={expandedUrl} alt={file.filename} referrerPolicy="no-referrer" className="mx-auto max-h-[65dvh] w-auto max-w-full object-contain"/>
        </div> : <div role="status" className="flex h-44 items-center justify-center"><Loader2 className="h-5 w-5 animate-spin"/></div>}
        <Button type="button" variant="outline" onClick={() => void download()}><Download className="mr-2 h-4 w-4"/>Download image</Button>
      </DialogContent>
    </Dialog>}
  </div>;
}

export function NotificationAttachments({ attachments }: { attachments: NotificationAttachment[] }) {
  if (!attachments.length) return null;
  return <div className="min-w-0 space-y-2" aria-label="Notification attachments">{attachments.map(file => <AttachmentItem key={file.id} file={file}/>)}</div>;
}
