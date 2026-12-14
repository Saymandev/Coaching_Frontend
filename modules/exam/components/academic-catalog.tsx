'use client';

import { useState, type ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Folder, FolderOpen, Plus } from 'lucide-react';
import api from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export type CatalogKind = 'subject' | 'paper' | 'chapter';
export type CatalogNode = { id: string; kind: CatalogKind; parentId: string | null; name: string; value: string; archived: boolean };
export type Catalog = { revision: number; nodes: CatalogNode[] };
export type CatalogPath = { subject: string; paper: string; chapter: string; folderId?: string };
type Edit = { action: 'create' | 'rename'; kind: CatalogKind; parentId?: string | null; id?: string };
const endpoint = '/question-bank/academic-catalog';
const active = (nodes: CatalogNode[], n: CatalogNode): boolean => !n.archived && (!n.parentId || nodes.some(p => p.id === n.parentId && active(nodes, p)));
const errorText = (e: unknown) => {
  const msg = (e as { response?: { data?: { message?: unknown } } })?.response?.data?.message;
  return typeof msg === 'string' ? msg : 'Could not update catalog. Refresh and retry.';
};
const nextKind = (kind: CatalogKind): CatalogKind | undefined => kind === 'subject' ? 'paper' : kind === 'paper' ? 'chapter' : undefined;

export function AcademicCatalog({ onBrowse }: { onBrowse?: (path: CatalogPath) => void }) {
  const { data, isPending, isError, refetch } = useQuery<Catalog>({ queryKey: ['academic-catalog'], queryFn: async ({ signal }) => (await api.get(endpoint, { signal })).data, retry: 1 });
  const [showArchived, setShowArchived] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [edit, setEdit] = useState<Edit | null>(null);
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const nodes = data?.nodes ?? [];
  const node = nodes.find(n => n.id === selected);
  const visible = nodes.filter(n => showArchived || active(nodes, n));
  const pathFor = (n: CatalogNode): CatalogPath => {
    const p: CatalogPath = { subject: '', paper: '', chapter: '', folderId:n.id };
    let cursor: CatalogNode | undefined = n;
    while (cursor) { p[cursor.kind] = cursor.value; const parentId: string | null = cursor.parentId; cursor = nodes.find(x => x.id === parentId); }
    return p;
  };
  async function save(action: object) {
    if (!data || busy) return;
    setBusy(true); setMessage('');
    try {
      await api.post(endpoint, { ...action, revision: data.revision });
      await refetch(); setEdit(null); setName(''); setMessage('Catalog updated.');
    } catch (e) { setMessage(errorText(e)); await refetch(); }
    finally { setBusy(false); }
  }
  function startEdit(value: Edit, initial = '') { setEdit(value); setName(initial); setMessage(''); }
  function renderNodes(parentId: string | null, depth = 0): ReactNode {
    return visible.filter(n => n.parentId === parentId).sort((a, b) => a.name.localeCompare(b.name)).map(n => (
      <div key={n.id} className={depth > 0 ? 'ml-4 border-l pl-2' : ''}>
        <button type="button" aria-pressed={selected === n.id} onClick={() => { setSelected(n.id); setEdit(null); setMessage(''); }} className={'flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm hover:bg-muted ' + (selected === n.id ? 'bg-muted font-medium' : '')}>
          {selected === n.id ? <FolderOpen className="h-4 w-4 shrink-0 text-amber-600" /> : <Folder className="h-4 w-4 shrink-0 text-amber-600" />}
          <span className="min-w-0 flex-1 break-words">{n.name}</span>
          <span className="text-xs text-muted-foreground">{active(nodes, n) ? n.kind : 'Archived'}</span>
        </button>
        {depth < 2 && renderNodes(n.id, depth + 1)}
      </div>
    ));
  }
  return <section className="space-y-4 rounded-xl border bg-card p-4">
    <header className="flex flex-wrap items-center justify-between gap-3">
      <div><h2 className="text-lg font-semibold">Academic folders</h2><p className="text-sm text-muted-foreground">Manage subjects, papers and chapters. Historical exams and results are not modified.</p></div>
      <Button type="button" size="sm" disabled={busy || !data} onClick={() => startEdit({ action: 'create', kind: 'subject', parentId: null })}><Plus className="mr-1 h-4 w-4" />New subject</Button>
    </header>
    {isPending && <p role="status" className="text-sm">Loading folders…</p>}
    {isError && <p role="alert" className="text-sm">Could not load folders. <Button type="button" variant="outline" size="sm" onClick={() => void refetch()}>Retry</Button></p>}
    <div className="grid gap-4 md:grid-cols-2">
      <div className="space-y-2 rounded-lg border p-2">
        <label className="flex items-center gap-2 px-2 text-xs"><input type="checkbox" checked={showArchived} onChange={e => setShowArchived(e.target.checked)} />Show archived</label>
        <div className="max-h-96 overflow-auto">{renderNodes(null)}{!visible.length && !isPending && !isError && <p className="p-4 text-sm text-muted-foreground">No folders yet. Create a subject to start.</p>}</div>
      </div>
      <div className="space-y-3 rounded-lg border p-3">
        {node ? <>
          <h3 className="font-semibold">{node.name}</h3>
          <p className="text-xs text-muted-foreground">Classification value: {node.value}</p>
          <div className="flex flex-wrap gap-2">
            {nextKind(node.kind) && active(nodes, node) && <Button type="button" size="sm" disabled={busy} onClick={() => startEdit({ action: 'create', kind: nextKind(node.kind)!, parentId: node.id })}>New {nextKind(node.kind)}</Button>}
            <Button type="button" size="sm" variant="outline" disabled={busy} onClick={() => startEdit({ action: 'rename', kind: node.kind, id: node.id }, node.name)}>Rename</Button>
            <Button type="button" size="sm" variant="outline" disabled={busy || (!node.archived && !active(nodes, node))} onClick={() => { if (node.archived || window.confirm('Archive this folder and hide its descendants from active selection? No questions will be deleted.')) void save({ action: node.archived ? 'restore' : 'archive', id: node.id }); }}>{node.archived ? 'Restore' : 'Archive'}</Button>
            {onBrowse && active(nodes, node) && <Button type="button" size="sm" variant="outline" onClick={() => onBrowse(pathFor(node))}>Browse questions</Button>}
          </div>
        </> : <p className="text-sm text-muted-foreground">Select a folder to manage it.</p>}
        {edit && <div className="space-y-2 border-t pt-3">
          <label className="block text-sm font-medium">{edit.action === 'create' ? 'New' : 'Rename'} {edit.kind}<Input className="mt-1" value={name} maxLength={edit.kind === 'chapter' ? 200 : 100} onChange={e => setName(e.target.value)} /></label>
          <div className="flex gap-2"><Button type="button" size="sm" disabled={busy || !name.trim()} onClick={() => void save({ ...edit, name })}>{busy ? 'Saving…' : 'Save'}</Button><Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => setEdit(null)}>Cancel</Button></div>
        </div>}
        {message && <p role="status" className="text-sm">{message}</p>}
      </div>
    </div>
  </section>;
}
