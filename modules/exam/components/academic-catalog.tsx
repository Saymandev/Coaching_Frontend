'use client';

import { useMemo, useState, type ReactNode } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ChevronRight, ChevronDown, Check, Folder, FolderOpen, Plus, Search, Pencil, Archive, RotateCcw } from 'lucide-react';
import api from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { HistoricalFolderImport } from './historical-folder-import';

export type CatalogKind = 'subject' | 'paper' | 'chapter';
export type CatalogNode = { id: string; kind: CatalogKind; parentId: string | null; name: string; value: string; archived: boolean };
export type Catalog = { revision: number; nodes: CatalogNode[] };
export type CatalogPath = { subject: string; paper: string; chapter: string; folderId?: string };
type Edit = { action: 'create' | 'rename'; kind: CatalogKind; parentId?: string | null; id?: string };
const endpoint = '/question-bank/academic-catalog';
const active = (nodes: CatalogNode[], n: CatalogNode): boolean => !n.archived && (!n.parentId || nodes.some(p => p.id === n.parentId && active(nodes, p)));
const nextKind = (kind: CatalogKind): CatalogKind | undefined => kind === 'subject' ? 'paper' : kind === 'paper' ? 'chapter' : undefined;
const errorText = (e: unknown) => {
  const msg = (e as { response?: { data?: { message?: unknown } } })?.response?.data?.message;
  return typeof msg === 'string' ? msg : 'Could not update catalog. Refresh and retry.';
};

export function AcademicCatalog({ onBrowse, children }: { onBrowse?: (path: CatalogPath | null) => void; children?: ReactNode }) {
  const client = useQueryClient();
  const { data, isPending, isError, refetch } = useQuery<Catalog>({ queryKey: ['academic-catalog'], queryFn: async ({ signal }) => (await api.get(endpoint, { signal })).data, retry: 1 });
  const [showArchived, setShowArchived] = useState(false);
  const [showImport,setShowImport]=useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set());
  const [search, setSearch] = useState('');
  const [edit, setEdit] = useState<Edit | null>(null);
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const nodes = useMemo(() => data?.nodes ?? [], [data]);
  const node = nodes.find(n => n.id === selected);
  const { byId, activeIds, childrenByParent, visible } = useMemo(() => {
    const byId = new Map(nodes.map(n => [n.id, n]));
    const activeIds = new Set<string>();
    for (const n of nodes) {
      let current: CatalogNode | undefined = n;
      let valid = true;
      for (let depth = 0; current; depth++) {
        if (depth > 2 || current.archived) { valid = false; break; }
        if (!current.parentId) break;
        const parent = byId.get(current.parentId);
        if (!parent) { valid = false; break; }
        current = parent;
      }
      if (valid) activeIds.add(n.id);
    }
    const visible = nodes.filter(n => showArchived || activeIds.has(n.id));
    const childrenByParent = new Map<string | null, CatalogNode[]>();
    for (const n of visible) {
      const siblings = childrenByParent.get(n.parentId) ?? [];
      siblings.push(n);
      childrenByParent.set(n.parentId, siblings);
    }
    for (const siblings of childrenByParent.values()) siblings.sort((a,b)=>a.name.localeCompare(b.name));
    return {byId, activeIds, childrenByParent, visible};
  }, [nodes, showArchived]);
  const parents = (n: CatalogNode, source = nodes): CatalogNode[] => {
    const chain: CatalogNode[] = [];
    let current: CatalogNode | undefined = n;
    while (current && chain.length < 3) { chain.unshift(current); const parentId: string | null = current.parentId; current = source === nodes ? byId.get(parentId ?? '') : source.find(x => x.id === parentId); }
    return chain;
  };
  const pathFor = (n: CatalogNode, source = nodes): CatalogPath => {
    const p: CatalogPath = { subject: '', paper: '', chapter: '', folderId: n.id };
    for (const item of parents(n, source)) p[item.kind] = item.value;
    return p;
  };
  const term = search.trim().toLocaleLowerCase();
  const shown = term ? new Set(visible.filter(n => parents(n).some(p => p.name.toLocaleLowerCase().includes(term))).flatMap(n => parents(n).map(p => p.id))) : null;
  function selectNode(n: CatalogNode, source = nodes) {
    setSelected(n.id); setEdit(null); setMessage('');
    setExpanded(old => new Set([...old, ...parents(n, source).map(x => x.id)]));
    onBrowse?.(active(source, n) ? pathFor(n, source) : null);
  }
  async function save(action: object) {
    if (!data || busy) return;
    setBusy(true); setMessage('');
    try {
      const { data: next } = await api.post<Catalog>(endpoint, { ...action, revision: data.revision });
      client.setQueryData(['academic-catalog'], next);
      const previous = new Set(nodes.map(n => n.id));
      const created = next.nodes.find(n => !previous.has(n.id));
      const current = created ?? next.nodes.find(n => n.id === selected);
      if (current) selectNode(current, next.nodes);
      setEdit(null); setName(''); setMessage('Catalog updated.');
    } catch (e) { setMessage(errorText(e)); await refetch(); }
    finally { setBusy(false); }
  }
  function startEdit(value: Edit, initial = '') { setEdit(value); setName(initial); setMessage(''); }
  function toggle(id: string) { setExpanded(old => { const next = new Set(old); if (next.has(id)) next.delete(id); else next.add(id); return next; }); }
  function renderNodes(parentId: string | null, depth = 0): ReactNode {
    return (childrenByParent.get(parentId) ?? []).filter(n => !shown || shown.has(n.id)).map(n => {
      const hasChildren = (childrenByParent.get(n.id) ?? []).some(x => !shown || shown.has(x.id));
      const open = !!term || expanded.has(n.id);
      const isActive = activeIds.has(n.id);
      return <div key={n.id}>
        <div className={'flex items-center rounded-md transition-colors ' + (selected === n.id ? 'bg-primary/10 text-foreground ring-1 ring-inset ring-primary/20' : 'hover:bg-muted/70')} style={{ paddingLeft: depth * 14 }}>
          {hasChildren ? <button type="button" aria-label={(open ? 'Collapse ' : 'Expand ') + n.name} aria-expanded={open} onClick={() => toggle(n.id)} className="flex h-9 w-7 shrink-0 items-center justify-center text-muted-foreground">{open ? <ChevronDown className="h-3.5 w-3.5"/> : <ChevronRight className="h-3.5 w-3.5"/>}</button> : <span className="w-7 shrink-0"/>}
          <button type="button" disabled={busy} aria-pressed={selected === n.id} onClick={() => selectNode(n)} className="flex min-w-0 flex-1 items-center gap-2 py-2 pr-2 text-left text-sm">
            {open && hasChildren ? <FolderOpen className="h-4 w-4 shrink-0 text-muted-foreground"/> : <Folder className="h-4 w-4 shrink-0 text-muted-foreground"/>}
            <span className={'min-w-0 flex-1 break-words '+(selected === n.id ? 'font-semibold' : '')}>{n.name}</span>
            {!isActive && <span className="text-[10px] text-muted-foreground">Archived</span>}{selected === n.id && <Check aria-hidden="true" className="h-4 w-4 shrink-0 text-primary"/>}
          </button>
        </div>
        {depth < 2 && open && renderNodes(n.id, depth + 1)}
      </div>;
    });
  }
  const childKind = node ? nextKind(node.kind) : undefined;
  const editable = node && activeIds.has(node.id);
  return <div className="space-y-4">
    <header className="flex flex-wrap items-center justify-between gap-3">
      <div><h2 className="text-lg font-semibold tracking-tight">Academic folders</h2><p className="text-sm text-muted-foreground">Organize and reuse your questions by subject, paper and chapter.</p></div>
      <div className="flex flex-wrap gap-2"><Button type="button" variant="outline" size="sm" disabled={busy||!data} onClick={()=>setShowImport(v=>!v)}>{showImport?"Hide historical import":"Import confirmed folders"}</Button><Button type="button" size="sm" disabled={busy || !data} onClick={() => startEdit({ action: 'create', kind: 'subject', parentId: null })}><Plus className="mr-1.5 h-4 w-4"/>New subject</Button></div>
    </header>
    {showImport&&data&&<HistoricalFolderImport catalog={data} onClose={()=>setShowImport(false)}/>}
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(240px,280px)_minmax(0,1fr)]">
      <aside className="min-w-0 overflow-hidden rounded-xl border bg-card lg:sticky lg:top-4">
        <div className="space-y-3 border-b p-3">
          <div className="flex items-center justify-between"><span className="text-sm font-semibold">Folders</span><span className="text-xs tabular-nums text-muted-foreground">{visible.filter(n => n.kind === 'subject').length} subjects</span></div>
          <div className="relative"><Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground"/><Input className="pl-9" aria-label="Search academic folders" placeholder="Search folders..." value={search} onChange={e => setSearch(e.target.value)}/></div>
          <label className="flex items-center gap-2 text-xs text-muted-foreground"><input type="checkbox" checked={showArchived} onChange={e => setShowArchived(e.target.checked)}/>Show archived</label>
        </div>
        <div className="max-h-[45vh] min-h-32 overflow-auto p-2 lg:max-h-[65vh]">
          {isPending && <div className="space-y-2 p-2">{[1,2,3,4,5].map(i => <Skeleton key={i} className="h-8 w-full"/>)}</div>}
          {isError && <p role="alert" className="p-2 text-sm">Could not load folders. <Button type="button" variant="outline" size="sm" onClick={() => void refetch()}>Retry</Button></p>}
          {renderNodes(null)}
          {!isPending && !isError && (!visible.length || (shown && !shown.size)) && <p className="p-4 text-center text-sm text-muted-foreground">{term ? 'No matching folders.' : 'Create a subject to get started.'}</p>}
        </div>
      </aside>
      <div className="min-w-0 space-y-3">
        <section className="rounded-xl border bg-card p-4">
          {node ? <>
            <div className="flex flex-wrap items-center gap-1 text-xs text-muted-foreground">{parents(node).map((n,i) => <span key={n.id} className="flex items-center gap-1">{i>0 && <ChevronRight className="h-3 w-3"/>}{n.name}</span>)}</div>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
              <div><h3 className="text-lg font-semibold">{node.name}</h3><p className="text-xs text-muted-foreground capitalize">{node.kind} · {editable ? 'Active' : 'Archived'}</p></div>
              <div className="flex flex-wrap gap-2">
                {childKind && editable && <Button type="button" size="sm" disabled={busy} onClick={() => startEdit({ action: 'create', kind: childKind, parentId: node.id })}><Plus className="mr-1 h-4 w-4"/>New {childKind}</Button>}
                <Button type="button" size="sm" variant="outline" disabled={busy} onClick={() => startEdit({ action: 'rename', kind: node.kind, id: node.id }, node.name)}><Pencil className="mr-1 h-3.5 w-3.5"/>Rename</Button>
                <Button type="button" size="sm" variant="outline" disabled={busy || (!node.archived && !editable)} onClick={() => { if (node.archived || window.confirm('Archive this folder and hide its descendants? No questions will be deleted.')) void save({ action: node.archived ? 'restore' : 'archive', id: node.id }); }}>{node.archived ? <RotateCcw className="mr-1 h-3.5 w-3.5"/> : <Archive className="mr-1 h-3.5 w-3.5"/>}{node.archived ? 'Restore' : 'Archive'}</Button>
              </div>
            </div>
          </> : <p className="text-sm text-muted-foreground">Select a folder to browse its questions, or create a subject.</p>}
          {edit && <div className="mt-3 space-y-2 rounded-lg border bg-muted/30 p-3"><label className="block text-sm font-medium">{edit.action === 'create' ? 'New' : 'Rename'} {edit.kind}<Input className="mt-1" value={name} maxLength={edit.kind === 'chapter' ? 200 : 100} onChange={e => setName(e.target.value)} onKeyDown={e => {if(e.key==='Enter'){e.preventDefault();if(name.trim())void save({...edit,name});}}}/></label><div className="flex gap-2"><Button type="button" size="sm" disabled={busy || !name.trim()} onClick={() => void save({ ...edit, name })}>{busy ? 'Saving…' : 'Save'}</Button><Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => setEdit(null)}>Cancel</Button></div></div>}
          {message && <p role="status" className="mt-2 text-sm text-muted-foreground">{message}</p>}
        </section>
        {editable && children}
      </div>
    </div>
  </div>;
}
