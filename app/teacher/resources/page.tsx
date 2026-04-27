'use client';

import { 
  Layers, 
  Search, 
  Plus, 
  FileText, 
  Video, 
  Link as LinkIcon, 
  FileCode,
  MoreVertical,
  ArrowUpRight,
  ChevronRight,
  ShieldCheck,
  Zap,
  Globe
} from 'lucide-react';
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";

import { useSession } from '@/hooks/api/use-session';
import { useTeacherProfile } from '@/hooks/api/use-teacher';
import { useBatches } from '@/hooks/api/use-batches';
import { ResourceService } from '@/services/learner-nexus-service';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { ResourceForm } from '@/modules/content/components/resource-form';
import { useToast } from '@/hooks/use-toast';

export default function TeacherResourcesPage() {
  const { user } = useSession();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Fetch teacher profile
  const { data: profile, isLoading: isProfileLoading } = useTeacherProfile();

  // Fetch batches to get IDs for resource fetching
  const { batches = [], isLoading: isBatchesLoading } = useBatches({ 
    teacher: profile?._id 
  });

  // Fetch resources for all assigned batches
  const { data: resources = [], isLoading: isResourcesLoading } = useQuery({
    queryKey: ['teacher-resources', batches?.map(b => b._id)],
    queryFn: async () => {
      if (!batches || batches.length === 0) return [];
      const allResources = await Promise.all(
        batches.map(b => ResourceService.getBatchResources(b._id))
      );
      // Flatten and remove duplicates
      return allResources.flat().filter((v, i, a) => a.findIndex(t => t._id === v._id) === i);
    },
    enabled: !!batches && batches.length > 0
  });

  const deployResource = useMutation({
    mutationFn: (data: any) => ResourceService.createResource(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacher-resources'] });
      setIsModalOpen(false);
      toast({
        title: "Asset Injected",
        description: "Institutional repository has been synchronized with the new curriculum node.",
      });
    }
  });

  const isLoading = isProfileLoading || isBatchesLoading || isResourcesLoading;

  const filteredResources = resources.filter((asset: any) => 
    asset.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getIcon = (type: string) => {
    const t = type.toLowerCase();
    if (t.includes('pdf')) return <FileText className="h-6 w-6 text-red-500" />;
    if (t.includes('video') || t.includes('mp4')) return <Video className="h-6 w-6 text-emerald-500" />;
    if (t.includes('doc') || t.includes('word')) return <FileCode className="h-6 w-6 text-blue-500" />;
    if (t.includes('link') || t.includes('http')) return <Globe className="h-6 w-6 text-purple-500" />;
    return <Layers className="h-6 w-6" />;
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Resource HUD Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-emerald-500">
             <Layers className="h-4 w-4" />
             <span className="text-[10px] font-black uppercase tracking-[0.3em]">Institutional Repository: Mentor Assets</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-black tracking-tighter uppercase italic leading-none">
            Curriculum <br/> <span className="text-emerald-500 not-italic">Asset Library</span>
          </h1>
          <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground uppercase tracking-widest bg-white/5 py-1 px-3 rounded-full border border-white/5 w-fit">
            Academic Nodes <ChevronRight className="h-3 w-3" /> Storage Matrix
          </div>
        </div>

        <Button 
          onClick={() => setIsModalOpen(true)}
          className="h-14 px-8 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-black text-[10px] font-black uppercase tracking-[0.3em] transition-all gap-3 shadow-xl shadow-emerald-500/20"
        >
           Deploy New Asset <Plus className="h-4 w-4" />
        </Button>
      </div>

      <div className="relative group max-w-2xl">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-emerald-500 transition-colors" />
        <input 
          placeholder="SEARCH ASSETS BY NAME OR PROTOCOL..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-white/5 border border-white/10 focus:border-emerald-500/40 rounded-2xl h-14 pl-12 pr-6 outline-none transition-all text-[9px] font-black tracking-widest placeholder:text-muted-foreground/30 uppercase"
        />
      </div>

      {/* Asset Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {isLoading ? (
          Array(8).fill(0).map((_, i) => (
            <Card key={i} className="bg-[#0a0a0a] border-white/5 rounded-3xl p-6 space-y-4">
               <Skeleton className="h-12 w-12 rounded-2xl bg-white/5" />
               <div className="space-y-2">
                  <Skeleton className="h-4 w-3/4 bg-white/5" />
                  <Skeleton className="h-3 w-1/2 bg-white/5" />
               </div>
               <Skeleton className="h-10 w-full rounded-xl bg-white/5" />
            </Card>
          ))
        ) : filteredResources.length === 0 ? (
          <div className="col-span-full py-20 text-center border border-dashed border-white/10 rounded-[3rem]">
             <ShieldCheck className="h-10 w-10 text-muted-foreground/20 mx-auto mb-4" />
             <p className="text-xs font-black uppercase tracking-widest text-muted-foreground/40">No matching assets detected in the repository</p>
          </div>
        ) : (
          filteredResources.map((asset: any) => (
            <Card key={asset._id} className="bg-[#0a0a0a] border-white/5 rounded-3xl overflow-hidden group hover:border-emerald-500/30 transition-all duration-500 p-6 space-y-4 relative">
               <div className="flex justify-between items-start">
                  <div className="h-12 w-12 rounded-2xl bg-white/5 flex items-center justify-center border border-white/10 group-hover:scale-110 transition-transform">
                     {getIcon(asset.type || 'file')}
                  </div>
                  <DropdownMenu>
                     <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg hover:bg-white/5">
                           <MoreVertical className="h-4 w-4 text-muted-foreground" />
                        </Button>
                     </DropdownMenuTrigger>
                     <DropdownMenuContent className="bg-black border-white/10 rounded-xl w-48">
                        <DropdownMenuItem className="p-3 text-[10px] font-black uppercase tracking-widest focus:bg-white/5 cursor-pointer">
                           Deploy to Batch
                        </DropdownMenuItem>
                        <DropdownMenuItem className="p-3 text-[10px] font-black uppercase tracking-widest focus:bg-white/5 cursor-pointer">
                           Modify Asset
                        </DropdownMenuItem>
                        <DropdownMenuItem className="p-3 text-[10px] font-black uppercase tracking-widest focus:bg-red-500/10 text-red-500 cursor-pointer">
                           Archive Node
                        </DropdownMenuItem>
                     </DropdownMenuContent>
                  </DropdownMenu>
               </div>

               <div className="space-y-1">
                  <h3 className="text-xs font-black uppercase tracking-tight truncate leading-tight group-hover:text-emerald-500 transition-colors">
                     {asset.title}
                  </h3>
                  <div className="flex items-center justify-between">
                     <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">{asset.type}</span>
                     <span className="text-[9px] font-bold text-muted-foreground/40 uppercase tracking-widest italic">{new Date(asset.createdAt).toLocaleDateString()}</span>
                  </div>
               </div>

               <a href={asset.url} target="_blank" rel="noopener noreferrer">
                 <Button className="w-full h-10 rounded-xl bg-white/[0.03] hover:bg-emerald-500 hover:text-black border border-white/10 text-[8px] font-black uppercase tracking-[0.2em] transition-all">
                    Preview Node
                 </Button>
               </a>
            </Card>
          ))
        )}
      </div>

      <ResourceForm 
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        onSubmit={deployResource.mutate}
        isLoading={deployResource.isPending}
        batches={batches}
      />
    </div>
  );
}
