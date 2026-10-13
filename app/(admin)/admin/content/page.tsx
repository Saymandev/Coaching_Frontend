'use client';

import { useState } from 'react';
import { useBatches } from '@/hooks/api/use-batches';
import { useContent } from '@/hooks/api/use-content';
import { 
  Plus, 
  Search, 
  FileText, 
  Video, 
  Link as LinkIcon, 
  ShieldCheck,
  ChevronRight,
  Layers,
  Zap,
  Trash2,
  Download,
  BookOpen,
  Play
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { CinemaTerminal } from '@/modules/content/components/cinema-terminal';
import { ResourceForm } from '@/modules/content/components/resource-form';
import { MatrixFilter, FilterField } from '@/components/shared/matrix-filter';
import { MatrixPagination } from '@/components/shared/matrix-pagination';
import { useDebounce } from '@/hooks/use-debounce';
import { useCourses } from '@/hooks/api/use-courses';

export default function ContentPage() {
  const [selectedBatchId, setSelectedBatchId] = useState<string | null>(null);
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [resourceType, setResourceType] = useState('all');
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(searchTerm, 500);
  
  const [activeVideo, setActiveVideo] = useState<{ title: string; url: string } | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  
  const { courses } = useCourses();
  const { batches, isLoading: isBatchesLoading } = useBatches();
  const { resources, pagination, isLoading: isContentLoading, isError, retry, addResource, deleteResource } = useContent({
    page,
    limit: 10,
    batchId: selectedBatchId || undefined,
    courseId: selectedCourseId || undefined,
    search: debouncedSearch,
    type: resourceType === 'all' ? undefined : resourceType
  });

  const contentFilterFields: FilterField[] = [
    {
      id: 'courseId',
      label: 'Curriculum',
      type: 'select',
      icon: BookOpen,
      options: courses?.map((c: any) => ({ label: c.title, value: c._id })) || []
    },
    {
      id: 'batchId',
      label: 'Batch',
      type: 'select',
      icon: Layers,
      options: batches?.filter((b: any) => !selectedCourseId || (b.course?._id || b.course) === selectedCourseId).map((b: any) => ({ label: b.name, value: b._id })) || []
    },
    {
      id: 'type',
      label: 'Resource Type',
      type: 'select',
      icon: FileText,
      options: [
        { label: 'Video Module', value: 'video' },
        { label: 'PDF Document', value: 'pdf' },
        { label: 'External Link', value: 'link' }
      ]
    }
  ];

  const handleFilterChange = (newFilters: Record<string, any>) => {
    if (newFilters.search !== undefined) setSearchTerm(newFilters.search);
    if (newFilters.courseId !== undefined) setSelectedCourseId(newFilters.courseId);
    if (newFilters.batchId !== undefined) setSelectedBatchId(newFilters.batchId);
    if (newFilters.type !== undefined) setResourceType(newFilters.type);
    setPage(1);
  };

  const handleCreateResource = async (data: any) => {
    return addResource.mutateAsync(data, {
      onSuccess: () => setIsFormOpen(false)
    });
  };

  const getIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'video': return <Video className="h-5 w-5" />;
      case 'pdf': return <FileText className="h-5 w-5" />;
      case 'link': return <LinkIcon className="h-5 w-5" />;
      default: return <BookOpen className="h-5 w-5" />;
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* BATCH Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b border-border/50 pb-8">
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-brand-500">
             <ShieldCheck className="h-4 w-4" />
             <span className="text-[10px] font-black uppercase tracking-[0.3em]">Module: Curriculum</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-black tracking-tighter uppercase italic leading-none">
            Content  <span className="text-brand-500 not-italic">Library</span>
          </h1>
          <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground uppercase tracking-widest bg-muted/50 py-1 px-3 rounded-full border border-border/50 w-fit">
            Curriculum Core <ChevronRight className="h-3 w-3" /> Digital Repository
          </div>
        </div>

      </div>
      
      <MatrixFilter 
        fields={contentFilterFields}
        onFilterChange={handleFilterChange}
        initialFilters={{
          search: searchTerm,
          courseId: selectedCourseId,
          batchId: selectedBatchId,
          type: resourceType
        }}
        placeholder="SCAN DIGITAL REPOSITORY..."
      />

      {!selectedBatchId ? (
        <div className="h-96 flex flex-col items-center justify-center border border-dashed border-border/50 rounded-[3rem] bg-muted/30 gap-6 text-center px-8 relative overflow-hidden">
           {/* HUD Background Decoration */}
           <div className="absolute inset-0 pointer-events-none opacity-[0.02]">
             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-brand-500 rounded-full blur-[100px]" />
           </div>

           <div className="h-20 w-20 rounded-[1.5rem] bg-muted/50 border border-border flex items-center justify-center group hover:rotate-12 transition-transform">
              <Layers className="h-8 w-8 text-brand-500/40 group-hover:text-brand-500 transition-colors" />
           </div>
           <div className="space-y-2 relative z-10">
              <h3 className="text-xl font-black uppercase italic tracking-tight">Repository Standby</h3>
              <p className="max-w-md text-[10px] font-bold text-muted-foreground/60 leading-relaxed uppercase tracking-[0.2em] mx-auto">
                Select a target cohort from the BATCH controller to initialize the digital curriculum repository and announcement matrix.
              </p>
           </div>
        </div>
      ) : (
        <div className="space-y-8 animate-in slide-in-from-right-8 duration-500">
           {/* Primary Repository Matrix */}
           <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Resource Ledger */}
              <div className="lg:col-span-2 space-y-6">
                 <div className="flex items-center justify-between px-4">
                    <h3 className="text-xs font-black uppercase tracking-[0.4em] text-brand-500">Curriculum Resources</h3>
                    <Button 
                       onClick={() => setIsFormOpen(true)}
                       variant="ghost" 
                       className="h-8 gap-2 text-[9px] font-black uppercase tracking-widest hover:bg-brand-500 hover:text-black"
                    >
                       <Plus className="h-3 w-3" /> Append Matrix
                    </Button>
                 </div>

                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {isContentLoading ? (
                      Array(4).fill(0).map((_, i) => (
                        <div key={i} className="h-40 rounded-3xl bg-muted/50 border border-border/50 animate-pulse" />
                      ))
                    ) : isError ? (
                      <div role="alert" className="col-span-full rounded-2xl border border-border p-6 text-center space-y-3">
                        <p>Could not load resources. Please try again.</p>
                        <Button variant="outline" onClick={() => retry()}>Try again</Button>
                      </div>
                    ) : resources.length === 0 ? (
                      <div className="col-span-full p-12 text-center border border-dashed border-border/50 rounded-[2.5rem] bg-muted/30">
                         <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/40 text-center">No Digital Resources Synced</p>
                      </div>
                    ) : (
                      resources.map((res: any) => (
                        <div key={res._id} className="p-6 rounded-[2rem] bg-white/[0.03] border border-border hover:border-brand-500/30 transition-all group relative overflow-hidden">
                           <div className="flex justify-between items-start mb-4 relative z-10">
                              <div className="h-12 w-12 rounded-2xl bg-background/40 flex items-center justify-center group-hover:bg-brand-500 group-hover:text-black transition-all">
                                 {getIcon(res.type)}
                              </div>
                              <div className="flex gap-2">
                               {res.type === 'video' && (
                                   <Button 
                                      variant="ghost" 
                                      size="icon" 
                                      onClick={() => setActiveVideo({ title: res.title, url: res.fileUrl })}
                                      className="h-8 w-8 rounded-lg text-brand-500 hover:bg-brand-500 hover:text-black"
                                   >
                                      <Play className="h-4 w-4" />
                                   </Button>
                                 )}
                                 <Button variant="ghost" size="icon" aria-label={`Open ${res.title}`} onClick={() => {
                                   try { const url = new URL(res.fileUrl); if (['https:', 'http:'].includes(url.protocol)) window.open(url.href, '_blank', 'noopener,noreferrer'); } catch { /* Invalid resource URLs are not opened. */ }
                                 }} className="h-8 w-8 rounded-lg text-muted-foreground hover:bg-muted/50">
                                    <Download className="h-4 w-4" />
                                 </Button>
                                 <Button 
                                    variant="ghost" 
                                    size="icon" 
                                    aria-label={`Delete ${res.title}`}
                                    disabled={deleteResource.isPending}
                                    onClick={() => { if (window.confirm(`Delete "${res.title}"? This cannot be undone.`)) deleteResource.mutate(res._id); }}
                                    className="h-8 w-8 rounded-lg text-red-500/40 hover:bg-red-500 hover:text-white"
                                 >
                                    <Trash2 className="h-4 w-4" />
                                 </Button>
                              </div>
                           </div>
                           <div className="space-y-1 relative z-10">
                              <h4 className="text-sm font-semibold text-foreground break-words">{res.title}</h4>
                              <p className="text-[9px] font-bold text-muted-foreground uppercase line-clamp-2">{res.description}</p>
                           </div>
                        </div>
                      ))
                    )}
                 </div>

                 <MatrixPagination 
                   page={pagination?.page || 1}
                   totalPages={pagination?.totalPages || 1}
                   total={pagination?.total || 0}
                   onPageChange={setPage}
                   label="Resources"
                 />
              </div>

              {/* Engagement BATCH Overview */}
              <div className="space-y-6">
                 <div className="p-10 rounded-[3rem] bg-brand-500 text-black flex flex-col justify-between h-[350px] relative overflow-hidden group shadow-2xl shadow-brand-500/20">
                    <div className="absolute top-0 right-0 p-32 bg-muted rounded-full blur-2xl group-hover:scale-110 transition-transform" />
                    <div className="space-y-4 relative z-10">
                       <div className="h-12 w-12 rounded-2xl bg-background/20 flex items-center justify-center">
                          <Zap className="h-6 w-6" />
                       </div>
                       <h3 className="text-2xl font-black uppercase italic tracking-tighter leading-tight">Curriculum  Synchronization</h3>
                       <p className="text-[10px] font-bold uppercase tracking-widest leading-relaxed opacity-60">
                         All curriculum resources are currently synchronized with the cloud-based institutional repository. Student access is active.
                       </p>
                    </div>
                    <div className="relative z-10">
                       <span className="text-[9px] font-black uppercase tracking-widest opacity-60">Repository Status: PASS</span>
                    </div>
                 </div>
              </div>
           </div>
        </div>
      )}

      {activeVideo && (
        <CinemaTerminal 
          open={!!activeVideo}
          onOpenChange={(open) => !open && setActiveVideo(null)}
          title={activeVideo.title}
          videoUrl={activeVideo.url}
        />
      )}

      <ResourceForm 
         open={isFormOpen}
         onOpenChange={setIsFormOpen}
         onSubmit={handleCreateResource}
         isLoading={addResource.isPending}
         batches={batches || []}
      />
    </div>
  );
}
