'use client';

import { useState } from 'react';
import { useBatches } from '@/hooks/api/use-batches';
import { useDebounce } from '@/hooks/use-debounce';
import { Batch, BatchFormData } from '@/types/batch';
import { BatchTable } from '@/modules/batch/components/batch-table';
import { BatchForm } from '@/modules/batch/components/batch-form';
import { Button } from '@/components/ui/button';
import { TableProperties, Search } from 'lucide-react';

export default function BatchesPage() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedBatch, setSelectedBatch] = useState<Batch | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isDeletingId, setIsDeletingId] = useState<string | undefined>(undefined);
  const debouncedSearch = useDebounce(searchTerm, 500);

  const { 
    batches, 
    isLoading, 
    createBatch, 
    updateBatch, 
    deleteBatch 
  } = useBatches({ search: debouncedSearch });

  const handleOpenCreate = () => {
    setSelectedBatch(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (batch: Batch) => {
    setSelectedBatch(batch);
    setIsFormOpen(true);
  };

  const handleDelete = async (id: string) => {
    setIsDeletingId(id);
    await deleteBatch.mutateAsync(id);
    setIsDeletingId(undefined);
  };

  const handleSubmit = async (data: BatchFormData) => {
    try {
      if (selectedBatch) {
        await updateBatch.mutateAsync({ id: selectedBatch._id, data });
      } else {
        await createBatch.mutateAsync(data);
      }
      setIsFormOpen(false);
    } catch (error) {
      // Error is handled via toast in hook
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b border-white/5 pb-8">
        <div>
          <h1 className="text-3xl md:text-5xl font-black uppercase tracking-tighter italic">
            Cohort <span className="text-emerald-500">Matrix</span>
          </h1>
          <p className="text-[10px] md:text-xs font-bold uppercase tracking-widest text-muted-foreground/60 mt-1">
            Map students and educators to active learning arrays.
          </p>
        </div>
        <Button 
          onClick={handleOpenCreate}
          className="h-12 md:h-14 px-6 md:px-8 rounded-xl md:rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-black text-[10px] md:text-[11px] font-black uppercase tracking-[0.3em] transition-all shadow-xl shadow-emerald-500/20 w-full md:w-auto"
        >
          <TableProperties className="mr-2 h-4 w-4" /> Synthesize Cohort
        </Button>
      </div>

      {/* Cohort Search HUD */}
      <div className="relative group">
         <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-emerald-500 transition-colors" />
         <input 
           placeholder="SCAN COHORT MATRIX..."
           className="w-full bg-white/5 border border-white/10 focus:border-emerald-500/40 rounded-xl md:rounded-2xl h-12 md:h-14 pl-12 pr-6 outline-none transition-all text-[9px] md:text-[10px] font-black tracking-widest placeholder:text-muted-foreground/30 uppercase"
           value={searchTerm}
           onChange={(e) => setSearchTerm(e.target.value)}
         />
      </div>

      <BatchTable 
        batches={batches || []} 
        isLoading={isLoading} 
        onEdit={handleOpenEdit} 
        onDelete={handleDelete}
        isDeletingId={isDeletingId}
      />

      <BatchForm 
        open={isFormOpen} 
        onOpenChange={setIsFormOpen} 
        onSubmit={handleSubmit}
        initialData={selectedBatch}
        isLoading={createBatch.isPending || updateBatch.isPending}
      />
    </div>
  );
}
