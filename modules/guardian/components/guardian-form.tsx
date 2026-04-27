'use client';

import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Guardian, GuardianFormData, guardianSchema } from '@/types/guardian';
import { useDebounce } from '@/hooks/use-debounce';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription 
} from '@/components/ui/dialog';
import { 
  Form, 
  FormControl, 
  FormField, 
  FormItem, 
  FormLabel, 
  FormMessage 
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Loader2, Users, Zap, Search } from 'lucide-react';
import { useStudents } from '@/hooks/api/use-students';
import { ScrollArea } from '@/components/ui/scroll-area'
import { Checkbox } from '@/components/ui/checkbox';
import { cn } from '@/lib/utils';

interface GuardianFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: GuardianFormData & { studentIds?: string[] }) => void;
  initialData?: Guardian | null;
  isLoading?: boolean;
}

export function GuardianForm({ open, onOpenChange, onSubmit, initialData, isLoading }: GuardianFormProps) {
  const [studentSearch, setStudentSearch] = useState('');
  const debouncedSearch = useDebounce(studentSearch, 500);
  const { students } = useStudents({ search: debouncedSearch });
  const resetLock = useRef(false);
  
  const form = useForm<GuardianFormData & { studentIds?: string[] }>({
    resolver: zodResolver(guardianSchema),
    defaultValues: {
      fullName: '',
      email: '',
      phoneNumber: '',
      password: '',
      role: 'guardian',
      studentIds: []
    },
  });

  // Fetch currently linked students when editing to ensure they are loaded
  const { students: linkedStudents } = useStudents(
    initialData?._id ? { guardianId: initialData._id } : { enabled: false }
  );

  const [selectedWards, setSelectedWards] = useState<any[]>([]);

  useEffect(() => {
    if (open && !resetLock.current) {
      // 1. Initialize Linked Wards from initial query
      if (initialData && linkedStudents.length > 0) {
         setSelectedWards(linkedStudents);
         const studentIds = linkedStudents.map((s: any) => s._id);
         
         form.reset({
           fullName: initialData.fullName || '',
           email: initialData.email || '',
           phoneNumber: initialData.phoneNumber || '',
           password: '',
           role: 'guardian',
           studentIds: studentIds
         });
         
         resetLock.current = true;
      } else if (!initialData) {
         // Create mode initialization
         setSelectedWards([]);
         form.reset({
           fullName: '',
           email: '',
           phoneNumber: '',
           password: '',
           role: 'guardian',
           studentIds: []
         });
         resetLock.current = true;
      }
    }
    
    if (!open) {
      resetLock.current = false;
    }
  }, [open, initialData, linkedStudents, form]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[95vw] sm:max-w-[700px] border-white/5 bg-[#0a0a0a] shadow-2xl p-0 overflow-hidden rounded-[1.5rem] md:rounded-[2.5rem] backdrop-blur-2xl">
        <DialogHeader className="p-6 md:p-10 pb-4 relative">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-amber-500 to-transparent opacity-50" />
          <DialogTitle className="text-2xl md:text-4xl font-black uppercase italic tracking-tighter flex items-center gap-3">
            <Users className="h-6 w-6 md:h-8 md:w-8 text-amber-500" />
            {initialData ? 'Recalibrate' : 'Synthesize'} <span className="text-amber-500 text-stroke">Guardian</span>
          </DialogTitle>
          <DialogDescription className="text-[9px] md:text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground/40 mt-1 md:mt-2">
            {initialData 
              ? 'Modify the metadata parameters and ward linkages.' 
              : 'Synthesize a new guardian connection and link wards.'}
          </DialogDescription>
        </DialogHeader>

        <div className="px-6 md:px-10 pb-6 md:pb-10 max-h-[80vh] overflow-y-auto no-scrollbar">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 pt-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-5">
                <FormField
                  control={form.control}
                  name="fullName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Identity Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Full Name..." {...field} className="h-11 md:h-12 rounded-xl bg-white/5 border-white/10 focus:border-amber-500/50 uppercase text-[10px] font-bold" />
                      </FormControl>
                      <FormMessage className="text-[9px] uppercase font-bold text-red-400" />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Contact Email</FormLabel>
                      <FormControl>
                        <Input type="email" placeholder="email@domain.com" disabled={!!initialData} {...field} className="h-11 md:h-12 rounded-xl bg-white/5 border-white/10 focus:border-amber-500/50 text-[10px] font-bold" />
                      </FormControl>
                      <FormMessage className="text-[9px] uppercase font-bold text-red-400" />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="phoneNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Contact Sequence</FormLabel>
                      <FormControl>
                        <Input placeholder="+880..." {...field} className="h-11 md:h-12 rounded-xl bg-white/5 border-white/10 focus:border-amber-500/50 text-[10px] font-bold" />
                      </FormControl>
                      <FormMessage className="text-[9px] uppercase font-bold text-red-400" />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">
                        {initialData ? 'Security Override' : 'Security Matrix Password'}
                      </FormLabel>
                      <FormControl>
                        <Input type="password" placeholder="••••••••" {...field} className="h-11 md:h-12 rounded-xl bg-white/5 border-white/10 focus:border-amber-500/50 text-[10px] font-bold" />
                      </FormControl>
                      <FormMessage className="text-[9px] uppercase font-bold text-red-400" />
                    </FormItem>
                  )}
                />
              </div>

              {/* Discovery-First Ward Linkage Terminal */}
              <FormField
                control={form.control}
                name="studentIds"
                render={({ field }) => (
                  <FormItem className="space-y-4">
                    <div className="flex items-center justify-between">
                       <FormLabel className="text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] text-amber-500">Ward Linkage Protocol</FormLabel>
                       <span className="text-[8px] md:text-[9px] font-bold text-muted-foreground/40 uppercase tracking-widest">{field.value?.length || 0} Linked</span>
                    </div>

                    <FormControl>
                      <div className="space-y-4">
                        {/* Identity Intelligence Input */}
                        <div className="relative group">
                          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground group-focus-within:text-amber-500 transition-colors" />
                          <Input 
                            placeholder="SEARCH PERSONNEL..." 
                            value={studentSearch}
                            onChange={(e) => setStudentSearch(e.target.value)}
                            className="h-11 md:h-12 pl-12 rounded-xl bg-white/5 border-white/10 text-[9px] font-black uppercase tracking-widest focus:border-amber-500/50 transition-all placeholder:text-muted-foreground/20"
                          />
                        </div>

                        <ScrollArea className="h-[200px] md:h-[250px] w-full rounded-2xl border border-white/5 bg-white/[0.02] p-3 md:p-4">
                          <div className="grid grid-cols-1 gap-4">
                            {/* Discovery Results Matrix */}
                            {studentSearch.length >= 2 && (
                              <div className="space-y-3">
                                <div className="flex items-center gap-2 px-1">
                                   <Search className="h-3 w-3 text-amber-500" />
                                   <span className="text-[8px] font-black uppercase tracking-[0.2em] text-amber-500/60">Discovery Results</span>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 md:gap-3 pb-4 border-b border-white/5">
                                  {students.filter(s => !field.value?.includes(s._id)).length === 0 ? (
                                    <p className="text-[9px] font-bold text-muted-foreground/30 p-4 text-center uppercase tracking-widest italic">No new personnel</p>
                                  ) : (
                                    students.filter(s => !field.value?.includes(s._id)).map((student: any) => (
                                      <StudentSelectionItem 
                                        key={student._id} 
                                        student={student} 
                                        isSelected={false}
                                        onToggle={() => {
                                          const next = [...(field.value || []), student._id];
                                          field.onChange(next);
                                        }}
                                      />
                                    ))
                                  )}
                                </div>
                              </div>
                            )}

                            {/* Linked Personnel Matrix */}
                            <div className="space-y-3">
                               <div className="flex items-center gap-2 px-1">
                                  <Users className="h-3 w-3 text-emerald-500" />
                                  <span className="text-[8px] font-black uppercase tracking-[0.2em] text-emerald-500/60">Linked Personnel</span>
                               </div>
                               <div className="grid grid-cols-1 md:grid-cols-2 gap-2 md:gap-3">
                                 {field.value?.length === 0 ? (
                                   <p className="text-[9px] font-bold text-muted-foreground/30 p-6 md:p-8 text-center uppercase tracking-widest border-2 border-dashed border-white/5 rounded-2xl">No ward links</p>
                                 ) : (
                                   field.value?.map((id: string) => {
                                     // Combine current search results with already linked students to find the metadata
                                     const allAvailableStudents = [...students, ...(linkedStudents || [])];
                                     const student = allAvailableStudents.find(s => s._id === id);
                                     return (
                                       <StudentSelectionItem 
                                         key={id} 
                                         student={student || { _id: id, fullName: 'Identifying...', studentId: 'ID#' }} 
                                         isSelected={true}
                                         onToggle={() => {
                                           const next = (field.value || []).filter(sid => sid !== id);
                                           field.onChange(next);
                                         }}
                                       />
                                     );
                                   })
                                 )}
                               </div>
                            </div>
                          </div>
                        </ScrollArea>
                        
                        <div className="flex items-center gap-2 px-2">
                           <Zap className="h-3 w-3 text-amber-500 animate-pulse" />
                           <p className="text-[7px] md:text-[8px] font-black uppercase tracking-widest text-amber-500/40">Linked students will be Professionally anchored.</p>
                        </div>
                      </div>
                    </FormControl>
                    <FormMessage className="text-[9px] uppercase font-bold text-red-400" />
                  </FormItem>
                )}
              />

              <div className="flex justify-end pt-2 md:pt-4">
                 <Button 
                   type="submit" 
                   disabled={isLoading}
                   className="h-12 md:h-14 px-8 md:px-10 rounded-xl md:rounded-[1.2rem] bg-amber-500 hover:bg-amber-600 text-black text-[11px] md:text-[12px] font-black uppercase tracking-[0.2em] transition-all shadow-2xl shadow-amber-500/20 active:scale-95 w-full md:w-auto"
                 >
                   {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : (initialData ? 'Update Record' : 'Synthesize Guardian')}
                 </Button>
              </div>
            </form>
          </Form>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function StudentSelectionItem({ student, isSelected, onToggle }: { student: any, isSelected: boolean, onToggle: () => void }) {
  return (
    <div 
      onClick={onToggle}
      className={cn(
        "flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all active:scale-95",
        isSelected 
          ? "bg-amber-500/10 border-amber-500/40 text-amber-500 shadow-lg shadow-amber-500/5" 
          : "bg-white/5 border-white/5 hover:bg-white/10 text-muted-foreground"
      )}
    >
       <Checkbox 
         checked={isSelected}
         className={cn(
           "h-4 w-4 border-white/20",
           isSelected && "border-amber-500 data-[state=checked]:bg-amber-500 data-[state=checked]:text-black"
         )}
       />
       <div className="flex flex-col overflow-hidden">
          <span className="text-[11px] font-bold truncate leading-none mb-1">
            {student.fullName || student.user?.fullName || 'Node...'}
          </span>
          <span className="text-[9px] opacity-60 font-medium truncate uppercase tracking-tighter leading-none">
            {student.studentId || 'ID#...'}
          </span>
       </div>
    </div>
  );
}
