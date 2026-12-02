'use client';

import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { MessageCircle, QrCode, RefreshCw, Send, Eye, Loader2 } from 'lucide-react';
import api from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';

type Configuration = { enabled: boolean; recipient: string; schedule: string; timezone: string; configured: boolean; status: string };
type Delivery = { _id: string; date: string; state: 'waiting' | 'sending' | 'accepted' | 'uncertain'; updatedAt: string; recipientLast4?: string; reason?: string };
const statusText: Record<string, string> = { WORKING: 'Connected', SCAN_QR_CODE: 'Scan QR to connect', STARTING: 'Connecting', STOPPED: 'Disconnected', FAILED: 'Reconnect required', NOT_STARTED: 'Not connected', NOT_CONFIGURED: 'Server setup required', UNAVAILABLE: 'Service unavailable' };
const stateText: Record<string, string> = { waiting: 'Waiting for connection', sending: 'Attempt started — verify if stuck', accepted: 'Accepted by WAHA', uncertain: 'Verify manually' };
const root = '/whatsapp-report';
const errorMessage = (error: unknown) => {
  const value = error as { response?: { data?: { message?: unknown } } };
  return typeof value?.response?.data?.message === 'string' ? value.response.data.message : 'Could not complete the request. Please try again.';
};

export function DailyWhatsappReport() {
  const client = useQueryClient();
  const { toast } = useToast();
  const [recipient, setRecipient] = useState('');
  const [enabled, setEnabled] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const config = useQuery({ queryKey: ['whatsapp-report-settings'], queryFn: async () => (await api.get<Configuration>(root + '/settings')).data, retry: false });
  const status = useQuery({ queryKey: ['whatsapp-report-status'], queryFn: async () => (await api.get<Pick<Configuration, 'configured' | 'status'>>(root + '/status')).data, enabled: !!config.data?.configured, refetchInterval: connecting ? 3000 : 30000, retry: false });
  const connectionStatus = status.data?.status || config.data?.status || 'NOT_CONFIGURED';
  const connected = connectionStatus === 'WORKING';
  const qr = useQuery({ queryKey: ['whatsapp-report-qr'], queryFn: async () => (await api.get<{image: string}>(root + '/qr')).data, enabled: connecting && connectionStatus === 'SCAN_QR_CODE', refetchInterval: 10000, staleTime: 0, gcTime: 0, retry: false });
  const history = useQuery({ queryKey: ['whatsapp-report-history'], queryFn: async () => (await api.get<Delivery[]>(root + '/history')).data, retry: false, refetchInterval: 30000 });
  const preview = useQuery({ queryKey: ['whatsapp-report-preview'], queryFn: async () => (await api.get<{date:string;text:string}>(root + '/preview')).data, enabled: previewOpen, retry: false, staleTime: 0 });
  useEffect(() => {
    if (config.data && !dirty) { setRecipient(config.data.recipient); setEnabled(config.data.enabled); }
  }, [config.data, dirty]);
  useEffect(() => {
    if (connected) setConnecting(false);
  }, [connected]);
  const refresh = () => {
    void client.invalidateQueries({ queryKey: ['whatsapp-report-settings'] });
    void client.invalidateQueries({ queryKey: ['whatsapp-report-status'] });
    void client.invalidateQueries({ queryKey: ['whatsapp-report-history'] });
  };
  const save = useMutation({
    mutationFn: async () => (await api.post<Configuration>(root + '/settings', { recipient, enabled })).data,
    onSuccess: data => { client.setQueryData(['whatsapp-report-settings'], data); setDirty(false); refresh(); toast({ title: 'Report settings saved' }); },
    onError: error => toast({ title: 'Could not save settings', description: errorMessage(error), variant: 'destructive' }),
  });
  const connect = useMutation({
    mutationFn: async () => (await api.post(root + '/connect')).data,
    onSuccess: () => { setConnecting(true); refresh(); },
    onError: error => toast({ title: 'Could not connect WhatsApp', description: errorMessage(error), variant: 'destructive' }),
  });
  const test = useMutation({
    mutationFn: async () => (await api.post(root + '/test')).data,
    onSuccess: () => { toast({ title: 'Test accepted by WAHA', description: 'Confirm the message arrived on the recipient phone.' }); refresh(); },
    onError: error => toast({ title: 'Test message not confirmed', description: errorMessage(error), variant: 'destructive' }),
  });

  return <Card className="rounded-2xl border-border bg-card">
    <CardHeader>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-emerald-500/10 p-2.5 text-emerald-600"><MessageCircle className="h-5 w-5" /></div>
          <div><CardTitle>Daily WhatsApp report</CardTitle><CardDescription className="mt-1">Send yesterday’s verified payment totals to one authorized recipient.</CardDescription></div>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${config.data?.enabled ? 'bg-emerald-500/10 text-emerald-600' : 'bg-muted text-muted-foreground'}`}>{config.data?.enabled ? 'Enabled' : 'Disabled'}</span>
      </div>
    </CardHeader>
    <CardContent className="space-y-5">
      {config.isLoading ? <p className="text-sm text-muted-foreground"><Loader2 className="mr-2 inline h-4 w-4 animate-spin" />Loading report settings…</p> : config.isError ? <div role="alert" className="text-sm text-destructive">Report settings are unavailable. <Button variant="link" onClick={() => config.refetch()}>Retry</Button></div> : <>
        {!config.data?.configured && <p role="status" className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-3 text-sm">Server setup required: deploy the private WAHA Core service and configure backend credentials. Sending remains off until enabled.</p>}
        <div className="grid gap-4 md:grid-cols-2">
          <section className="space-y-3 rounded-xl border p-4">
            <div className="flex items-center justify-between gap-2"><h3 className="font-semibold">Sender connection</h3><span className={`text-xs font-medium ${connected ? 'text-emerald-600' : 'text-muted-foreground'}`}>{statusText[connectionStatus] || connectionStatus}</span></div>
            <p className="text-sm text-muted-foreground">Link a dedicated reporting WhatsApp number. Scan using WhatsApp → Linked devices. The recipient does not need to connect.</p>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" disabled={!config.data?.configured || connected || connect.isPending} onClick={() => connect.mutate()}><QrCode className="mr-1 h-4 w-4" />{connect.isPending ? 'Connecting…' : 'Connect WhatsApp'}</Button>
              <Button variant="ghost" onClick={refresh}><RefreshCw className="mr-1 h-4 w-4" />Refresh</Button>
            </div>
            {connecting && connectionStatus === 'SCAN_QR_CODE' && <div className="space-y-2">
              {qr.data?.image && <div className="mx-auto w-fit rounded-lg bg-white p-3"><img src={qr.data.image} alt="Scan this private WhatsApp pairing QR" width={200} height={200} className="h-auto max-w-full" /></div>}
              {qr.isError && <p className="text-sm text-muted-foreground">QR expired or unavailable. Refresh or reconnect.</p>}
              <Button variant="outline" size="sm" onClick={() => qr.refetch()}>Refresh QR</Button>
              <Button variant="ghost" size="sm" onClick={() => setConnecting(false)}>Hide QR</Button>
            </div>}
          </section>
          <section className="space-y-3 rounded-xl border p-4">
            <h3 className="font-semibold">Recipient &amp; schedule</h3>
            <Label htmlFor="whatsapp-report-recipient">Recipient WhatsApp number</Label>
            <Input id="whatsapp-report-recipient" type="tel" value={recipient} placeholder="017XXXXXXXX" onChange={e => { setRecipient(e.target.value); setDirty(true); }} />
            <div className="rounded-lg bg-muted/40 p-3 text-sm"><span className="font-medium">12:05 AM daily</span><p className="text-xs text-muted-foreground">Asia/Dhaka · Previous calendar day · Starts the next day after enabling.</p></div>
            <label className="flex items-center gap-3 text-sm"><input type="checkbox" role="switch" checked={enabled} onChange={e => { setEnabled(e.target.checked); setDirty(true); }} disabled={!connected && !enabled} className="h-5 w-5 accent-emerald-600" />Enable automatic reports</label>
            <Button onClick={() => save.mutate()} disabled={!dirty || save.isPending || (enabled && !connected)}>{save.isPending ? 'Saving…' : 'Save report settings'}</Button>
          </section>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" onClick={() => setPreviewOpen(v => !v)}><Eye className="mr-1 h-4 w-4" />{previewOpen ? 'Hide report preview' : 'Preview yesterday’s report'}</Button>
          <Button variant="outline" disabled={!connected || !config.data?.recipient || dirty || test.isPending} onClick={() => test.mutate()}><Send className="mr-1 h-4 w-4" />{test.isPending ? 'Sending…' : 'Send connection test'}</Button>
        </div>
        {previewOpen && <section className="rounded-lg border bg-muted/20 p-4">{preview.isLoading ? <p className="text-sm">Loading preview…</p> : preview.isError ? <p role="alert" className="text-sm text-destructive">Could not load report preview.</p> : <pre className="whitespace-pre-wrap break-words font-sans text-sm">{preview.data?.text}</pre>}</section>}
        <section className="space-y-2"><h3 className="font-semibold">Recent reports</h3>
          {history.isError ? <p className="text-sm text-muted-foreground">Delivery history unavailable.</p> : !history.data?.length ? <p className="text-sm text-muted-foreground">No scheduled report attempts yet.</p> : <div className="divide-y rounded-xl border">
            {history.data.map(item => <div key={item._id} className="flex flex-wrap items-center justify-between gap-2 p-3 text-sm"><div><p className="font-medium">{item.date}</p>{item.recipientLast4 && <p className="text-xs text-muted-foreground">Recipient ending {item.recipientLast4}</p>}</div><div className="text-right"><p>{stateText[item.state] || item.state}</p>{item.reason && <p className="text-xs text-muted-foreground">{item.reason}</p>}</div></div>)}
          </div>}
        </section>
        <p className="text-xs text-muted-foreground">WAHA is unofficial. A disconnected session can delay reports. Accepted is not proof of delivery. Uncertain attempts are not automatically resent to prevent duplicates. Reports exclude pending, refunded and deleted payments and do not include student data.</p>
      </>}
    </CardContent>
  </Card>;
}
