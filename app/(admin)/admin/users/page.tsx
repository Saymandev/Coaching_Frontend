'use client';

import { useState } from 'react';
import { useUsers } from '@/hooks/api/use-users';
import { User, UserFormData } from '@/services/user-service';
import { UserTable } from '@/modules/admin/components/user-table';
import { UserForm } from '@/modules/admin/components/user-form';
import { Button } from '@/components/ui/button';
import { UserPlus, ShieldAlert } from 'lucide-react';

export default function UsersManagementPage() {
  const { 
    users, 
    isLoading, 
    createUser, 
    updateUser, 
    deleteUser 
  } = useUsers();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isDeletingId, setIsDeletingId] = useState<string | undefined>();

  const handleOpenCreate = () => {
    setSelectedUser(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (user: User) => {
    setSelectedUser(user);
    setIsFormOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to expunge this identity? This action is irreversible.')) {
        setIsDeletingId(id);
        await deleteUser.mutateAsync(id);
        setIsDeletingId(undefined);
    }
  };

  const handleSubmit = async (data: UserFormData) => {
    try {
      if (selectedUser) {
        const updateData = { ...data };
        if (!updateData.password) {
          delete updateData.password;
        }
        await updateUser.mutateAsync({ id: selectedUser._id, data: updateData });
      } else {
        await createUser.mutateAsync(data);
      }
      setIsFormOpen(false);
    } catch (error) {
      // Error is handled in the hook via toast
    }
  };

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="h-2 w-2 rounded-full bg-blue-500 animate-pulse" />
            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-blue-500/60">Institutional Ledger</span>
          </div>
          <h1 className="text-5xl font-black uppercase tracking-tighter italic leading-none">
            Identity <span className="text-blue-500 text-stroke">Nexus</span>
          </h1>
          <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground/50 mt-3 max-w-xl leading-relaxed">
            Centralized terminal for personnel synthesis, role recalibration, and institutional access control across all academy nodes.
          </p>
        </div>
        <Button 
          onClick={handleOpenCreate}
          className="h-14 px-8 rounded-2xl bg-blue-500 hover:bg-blue-600 text-black text-[11px] font-black uppercase tracking-[0.3em] transition-all shadow-2xl shadow-blue-500/20 active:scale-95 group"
        >
          <UserPlus className="mr-3 h-5 w-5 transition-transform group-hover:rotate-12" /> Synthesize Identity
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-6">
        <UserTable 
          users={users} 
          isLoading={isLoading} 
          onEdit={handleOpenEdit} 
          onDelete={handleDelete}
          isDeletingId={isDeletingId}
        />
      </div>

      <UserForm 
        open={isFormOpen} 
        onOpenChange={setIsFormOpen} 
        onSubmit={handleSubmit}
        initialData={selectedUser}
        isLoading={createUser.isPending || updateUser.isPending}
      />

      <div className="p-6 rounded-[2rem] bg-red-500/5 border border-red-500/10 flex items-start gap-4">
        <ShieldAlert className="h-6 w-6 text-red-500 shrink-0" />
        <div>
           <h4 className="text-[10px] font-black uppercase tracking-widest text-red-500 mb-1">Security Advisory</h4>
           <p className="text-[10px] text-muted-foreground leading-relaxed font-medium uppercase tracking-wider"> Identities created here have immediate access to their respective institutional terminals. Ensure all metadata parameters are verified before synthesis.</p>
        </div>
      </div>
    </div>
  );
}
