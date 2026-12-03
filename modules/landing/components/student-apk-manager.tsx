'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Download, Loader2, RefreshCw, UploadCloud } from 'lucide-react';
import api from '@/lib/api-client';
import { MAX_STUDENT_APK_BYTES, parseApkStatus, STUDENT_APK_PATH, type StudentApkStatus } from '@/lib/student-apk';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';

export function StudentApkManager() {
  const [status,setStatus]=useState<StudentApkStatus|null>(null);
  const [loading,setLoading]=useState(true);
  const [file,setFile]=useState<File|null>(null);
  const [confirmed,setConfirmed]=useState(false);
  const [progress,setProgress]=useState<number|null>(null);
  const [error,setError]=useState('');
  const inputRef=useRef<HTMLInputElement>(null);
  const {toast}=useToast();

  const refresh=useCallback(async()=>{
    setLoading(true);setError('');
    try {const response=await api.get('/student-app/status');setStatus(parseApkStatus(response.data));}
    catch {setStatus(null);setError('Could not load APK storage status. Check the backend deployment.');}
    finally {setLoading(false);}
  },[]);
  useEffect(()=>{void refresh();},[refresh]);

  const publish=async()=>{
    if (!file || !confirmed || !status?.configured || progress!==null) return;
    setError('');setProgress(0);
    try {
      const body=new FormData();body.append('file',file);
      const response=await api.post('/student-app/publish',body,{onUploadProgress:event=>{if(event.total)setProgress(Math.min(99,Math.round(event.loaded/event.total*100)));}});
      const next=parseApkStatus({configured:true,release:response.data});
      if (!next.release) throw new Error('Invalid release response');
      setStatus(next);setFile(null);setConfirmed(false);
      if(inputRef.current)inputRef.current.value='';
      toast({title:'Student APK published',description:'The permanent website download link now serves this release.'});
    } catch {
      setError('Publish could not be confirmed. Refresh the release status before retrying. A rejected upload does not replace the active APK.');
    } finally {setProgress(null);}
  };
  const busy=progress!==null;
  const release=status?.release;
  return <Card>
    <CardHeader><CardTitle>Student App — APK releases</CardTitle><CardDescription>Publish the signed Android production APK. Students always use the same website download link.</CardDescription></CardHeader>
    <CardContent className="space-y-5">
      <div className="flex flex-wrap items-center gap-3"><a href="/download-app" target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-emerald-600 underline dark:text-emerald-400">/download-app</a><a href={STUDENT_APK_PATH} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-emerald-600 underline dark:text-emerald-400">{STUDENT_APK_PATH}</a><Button type="button" size="sm" variant="outline" disabled={loading||busy} onClick={refresh}><RefreshCw className={`mr-2 size-4 ${loading?'animate-spin':''}`}/>Refresh</Button></div>
      {loading ? <p role="status" className="text-sm text-muted-foreground">Checking persistent storage…</p> : status?.configured===false ? <p role="status" className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm">Persistent APK storage is not configured. Ask the server administrator to mount the APK volume and set STUDENT_APK_STORAGE_DIR.</p> : status?.configured && !release ? <p role="status" className="rounded-lg border bg-muted/40 p-3 text-sm">No APK published yet.</p> : null}
      {release && <div className="space-y-2 rounded-xl border bg-muted/30 p-4"><p className="font-semibold">Current release</p><p className="text-sm text-muted-foreground">{(release.size/1048576).toFixed(1)} MB · {new Date(release.publishedAt).toLocaleString()}</p><p className="break-all font-mono text-xs">SHA-256: {release.sha256}</p><Button type="button" variant="outline" size="sm" asChild><a href={STUDENT_APK_PATH}><Download className="mr-2 size-4"/>Download current APK</a></Button></div>}
      <div className="space-y-3 rounded-xl border p-4">
        <label className="block text-sm font-semibold" htmlFor="student-apk-upload">Signed production APK (max. 500 MiB)</label>
        <Input id="student-apk-upload" ref={inputRef} type="file" accept=".apk,application/vnd.android.package-archive" disabled={loading||busy||!status?.configured} onChange={event=>{
          const candidate=event.target.files?.[0]||null;setConfirmed(false);setError('');
          if(candidate && (!candidate.name.toLowerCase().endsWith('.apk')||candidate.size<=0||candidate.size>MAX_STUDENT_APK_BYTES)){setFile(null);event.target.value='';setError('Choose an APK file no larger than 500 MiB.');return;}
          setFile(candidate);
        }}/>
        {file && <><p className="break-all text-sm text-muted-foreground">{file.name} · {(file.size/1048576).toFixed(1)} MB</p><label className="flex items-start gap-2 text-sm"><input type="checkbox" className="mt-1 size-4" checked={confirmed} disabled={busy} onChange={event=>setConfirmed(event.target.checked)}/><span>I verified the production package and existing signing certificate before publishing. This replaces the current public release.</span></label></>}
        {busy && <div role="status" className="space-y-1"><progress max={100} value={progress} className="h-2 w-full"/><p className="text-xs text-muted-foreground">{progress===99?'Validating and publishing…':`Uploading ${progress}%`}</p></div>}
        <Button type="button" disabled={loading||busy||!status?.configured||!file||!confirmed} onClick={publish}>{busy?<Loader2 className="mr-2 size-4 animate-spin"/>:<UploadCloud className="mr-2 size-4"/>}{busy?'Publishing…':'Publish APK'}</Button>
      </div>
      {error && <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm">{error}</p>}
      <p className="text-xs text-muted-foreground">Only administrators can publish. Verify the signing certificate and package identity using the Android SDK; the server checks APK structure and integrity, not the signer. New releases do not require a website redeploy.</p>
    </CardContent>
  </Card>;
}
