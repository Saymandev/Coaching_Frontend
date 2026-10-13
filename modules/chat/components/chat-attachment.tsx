'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api-client';
import { Button } from '@/components/ui/button';

function legacyUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : undefined;
  } catch { return undefined; }
}

export function ChatAttachment({ fileUrl, type, name }: { fileUrl?: string; type: string; name: string }) {
  const [url, setUrl] = useState<string>();
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    let objectUrl: string | undefined;
    setUrl(undefined); setFailed(false);
    if (!fileUrl?.startsWith('chat-attachment:')) {
      const legacy = legacyUrl(fileUrl || '');
      setUrl(legacy); setFailed(!legacy);
      return;
    }
    const id = fileUrl.slice('chat-attachment:'.length);
    if (!/^[a-f0-9]{24}$/i.test(id)) { setFailed(true); return; }
    void api.get(`/chat/attachments/${id}`, { responseType: 'blob' }).then(({ data }) => {
      if (!active) return;
      objectUrl = URL.createObjectURL(data);
      setUrl(objectUrl);
    }).catch(() => { if (active) setFailed(true); });
    return () => { active = false; if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [fileUrl, attempt]);

  if (failed) return <div className="text-xs"><p>Attachment unavailable or access denied.</p><Button variant="ghost" size="sm" onClick={() => setAttempt(value => value + 1)}>Try again</Button></div>;
  if (!url) return <p className="text-xs" role="status">Loading attachment…</p>;
  if (type === 'image') return <a href={url} target="_blank" rel="noopener noreferrer"><img src={url} alt={name} className="max-w-full rounded-xl border border-border" /></a>;
  if (type === 'voice') return <audio src={url} controls preload="metadata" className="max-w-full" />;
  return <a href={url} download={name} target="_blank" rel="noopener noreferrer" className="block break-all rounded-xl border border-border p-3 text-sm underline">{name || 'Download attachment'}</a>;
}
