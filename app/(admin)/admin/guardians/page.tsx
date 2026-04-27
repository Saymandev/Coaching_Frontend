'use client';

import { useState } from 'react';
import { useGuardians } from '@/hooks/api/use-guardians';
import { Guardian, GuardianFormData } from '@/types/guardian';
import { GuardianTable } from '@/modules/guardian/components/guardian-table';
import { GuardianForm } from '@/modules/guardian/components/guardian-form';
import { Button } from '@/components/ui/button';
import { Users } from 'lucide-react';

import { MatrixFilter, FilterField } from '@/components/shared/matrix-filter';
import { MatrixPagination } from '@/components/shared/matrix-pagination';
import { useDebounce } from '@/hooks/use-debounce';
import { ShieldCheck, UserCheck } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function GuardiansPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(searchTerm, 500);

  const { 
    guardians, 
    pagination,
    isLoading, 
    createGuardian, 
    updateGuardian, 
    deleteGuardian 
  } = useGuardians({ 
    page,
    limit: 10,
    search: debouncedSearch,
    isActive: statusFilter === 'all' ? undefined : statusFilter === 'true'
  });

  const guardianFilterFields: FilterField[] = [
    {
      id: 'isActive',
      label: 'Access Status',
      type: 'select',
      icon: UserCheck,
      options: [
        { label: 'Active Node', value: 'true' },
        { label: 'Revoked Access', value: 'false' }
      ]
    }
  ];

  const handleFilterChange = (newFilters: Record<string, any>) => {
    if (newFilters.search !== undefined) setSearchTerm(newFilters.search);
    if (newFilters.isActive !== undefined) setStatusFilter(newFilters.isActive);
    setPage(1);
  };

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedGuardian, setSelectedGuardian] = useState<Guardian | null>(null);
  const [isDeletingId, setIsDeletingId] = useState<string | undefined>();

  const handleOpenCreate = () => {
    setSelectedGuardian(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (guardian: Guardian) => {
    setSelectedGuardian(guardian);
    setIsFormOpen(true);
  };

  const handleDelete = async (id: string) => {
    setIsDeletingId(id);
    await deleteGuardian.mutateAsync(id);
    setIsDeletingId(undefined);
  };

  const handleSubmit = async (data: GuardianFormData) => {
    try {
      if (selectedGuardian) {
        const updateData = { ...data };
        if (!updateData.password) {
          delete updateData.password;
        }
        await updateGuardian.mutateAsync({ id: selectedGuardian._id, data: updateData });
      } else {
        await createGuardian.mutateAsync(data);
      }
      setIsFormOpen(false);
    } catch (error) {
      // Error is handled in the hook via toast
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-4xl font-black uppercase tracking-tighter italic">
            Guardian <span className="text-emerald-500">Node</span>
          </h1>
          <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60 mt-1">
            Oversee and recalibrate student connectivity protocols.
          </p>
        </div>
        <Button 
          onClick={handleOpenCreate}
          className="h-12 px-6 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-black text-[11px] font-black uppercase tracking-[0.3em] transition-all shadow-xl shadow-emerald-500/20"
        >
          <Users className="mr-2 h-4 w-4" /> Synthesize Guardian
        </Button>
      </div>

      <MatrixFilter 
        fields={guardianFilterFields}
        onFilterChange={handleFilterChange}
        initialFilters={{
          search: searchTerm,
          isActive: statusFilter
        }}
        placeholder="SCAN GUARDIAN NODE..."
      />

      <GuardianTable 
        guardians={guardians} 
        isLoading={isLoading} 
        onEdit={handleOpenEdit} 
        onDelete={handleDelete}
        isDeletingId={isDeletingId}
      />

      <MatrixPagination 
        page={pagination?.page || 1}
        totalPages={pagination?.totalPages || 1}
        total={pagination?.total || 0}
        onPageChange={setPage}
        label="Records"
      />

      <GuardianForm 
        open={isFormOpen} 
        onOpenChange={setIsFormOpen} 
        onSubmit={handleSubmit}
        initialData={selectedGuardian}
        isLoading={createGuardian.isPending || updateGuardian.isPending}
      />
    </div>
  );
}
