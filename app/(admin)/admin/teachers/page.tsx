'use client';

import { useState } from 'react';
import { useTeachers } from '@/hooks/api/use-teachers';
import { useDebounce } from '@/hooks/use-debounce';
import { Teacher, TeacherFormData, teacherSchema } from '@/types/teacher';
import { TeacherTable } from '@/modules/teacher/components/teacher-table';
import { TeacherForm } from '@/modules/teacher/components/teacher-form';
import { ChatRestrictionModal } from '@/modules/chat/components/chat-restriction-modal';
import { Button } from '@/components/ui/button';
import { Plus, Search } from 'lucide-react';
import * as z from 'zod';

export default function TeachersPage() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState<Teacher | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isDeletingId, setIsDeletingId] = useState<string | undefined>(undefined);
  const [restrictionTarget, setRestrictionTarget] = useState<{ id: string; name: string } | null>(null);
  const debouncedSearch = useDebounce(searchTerm, 500);

  const { 
    teachers, 
    isLoading, 
    createTeacher, 
    updateTeacher, 
    deleteTeacher,
    toggleChatRestriction
  } = useTeachers({ search: debouncedSearch });

  const handleOpenCreate = () => {
    setSelectedTeacher(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (teacher: Teacher) => {
    setSelectedTeacher(teacher);
    setIsFormOpen(true);
  };

  const handleDelete = async (id: string) => {
    setIsDeletingId(id);
    await deleteTeacher.mutateAsync(id);
    setIsDeletingId(undefined);
  };

  const handleToggleChat = (userId: string) => {
    const teacher = teachers.find(t => (t.user?._id || t.user) === userId);
    if (teacher?.user?.isChatRestricted) {
      toggleChatRestriction.mutate(userId);
    } else {
      setRestrictionTarget({ id: userId, name: teacher?.user.fullName || 'Personnel' });
    }
  };

  const handleSubmit = async (data: TeacherFormData) => {
    try {
      if (selectedTeacher) {
        // Prepare data for update (remove empty password)
        const updateData = { ...data };
        if (!updateData.password) {
          delete updateData.password;
        }
        await updateTeacher.mutateAsync({ id: selectedTeacher._id, data: updateData });
      } else {
        await createTeacher.mutateAsync(data);
      }
      setIsFormOpen(false);
    } catch (error) {
      // Error is handled in the hook via toast
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b border-white/5 pb-8">
        <div>
          <h1 className="text-3xl md:text-5xl font-black uppercase tracking-tighter italic">
            Educator <span className="text-emerald-500">Matrix</span>
          </h1>
          <p className="text-[10px] md:text-xs font-bold uppercase tracking-widest text-muted-foreground/60 mt-1">
            Oversee and recalibrate institutional teaching personnel.
          </p>
        </div>
        <Button 
          onClick={handleOpenCreate}
          className="h-12 md:h-14 px-6 md:px-8 rounded-xl md:rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-black text-[10px] md:text-[11px] font-black uppercase tracking-[0.3em] transition-all shadow-xl shadow-emerald-500/20 w-full md:w-auto"
        >
          <Plus className="mr-2 h-4 w-4" /> Recruit Personnel
        </Button>
      </div>

      {/* Educator Search HUD */}
      <div className="relative group">
         <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-emerald-500 transition-colors" />
         <input 
           placeholder="SCAN EDUCATOR MATRIX..."
           className="w-full bg-white/5 border border-white/10 focus:border-emerald-500/40 rounded-xl md:rounded-2xl h-12 md:h-14 pl-12 pr-6 outline-none transition-all text-[9px] md:text-[10px] font-black tracking-widest placeholder:text-muted-foreground/30 uppercase"
           value={searchTerm}
           onChange={(e) => setSearchTerm(e.target.value)}
         />
      </div>

      <TeacherTable 
        teachers={teachers || []} 
        isLoading={isLoading} 
        onEdit={handleOpenEdit} 
        onDelete={handleDelete}
        onToggleChat={handleToggleChat}
        isDeletingId={isDeletingId}
      />

      <TeacherForm 
        open={isFormOpen} 
        onOpenChange={setIsFormOpen} 
        onSubmit={handleSubmit}
        initialData={selectedTeacher}
        isLoading={createTeacher.isPending || updateTeacher.isPending}
      />

      {/* Protocol Modulation Matrix */}
      {restrictionTarget && (
        <ChatRestrictionModal 
          isOpen={!!restrictionTarget}
          onClose={() => setRestrictionTarget(null)}
          userId={restrictionTarget.id}
          userName={restrictionTarget.name}
        />
      )}
    </div>
  );
}
