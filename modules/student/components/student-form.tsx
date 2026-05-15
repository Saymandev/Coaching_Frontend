'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { studentSchema, StudentFormValues, Student } from '@/types/student';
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
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { ImageUpload } from '@/components/image-upload';
import { Loader2, Save, Zap, Shield, UserPlus } from 'lucide-react';
import { useEffect } from 'react';

import { useGuardians } from '@/hooks/api/use-guardians';

interface StudentFormProps {
  initialData?: Student | null;
  onSubmit: (data: StudentFormValues) => void;
  isLoading?: boolean;
}

export const StudentForm = ({ initialData, onSubmit, isLoading }: StudentFormProps) => {
  const { guardians } = useGuardians();
  const form = useForm({
    resolver: zodResolver(studentSchema),
    defaultValues: {
      fullName: '',
      email: '',
      phoneNumber: '',
      studentId: '',
      omrRoll: '',
      type: 'school',
      institutionName: '',
      guardianName: '',
      guardianPhone: '',
      guardianRelation: '',
      sscRoll: '',
      sscRegistration: '',
      hscRoll: '',
      hscRegistration: '',
      board: '',
      avatarUrl: '',
      password: '',
      guardian: '',
      createGuardianProfile: false,
      guardianEmail: '',
      guardianPassword: '',
    },
  });

  useEffect(() => {
    if (initialData) {
      form.reset({
        fullName: initialData.user?.fullName || initialData.fullName,
        email: initialData.user?.email || initialData.email,
        phoneNumber: initialData.user?.phoneNumber || initialData.phoneNumber,
        studentId: initialData.studentId,
        omrRoll: initialData.omrRoll,
        type: initialData.type,
        institutionName: initialData.institutionName,
        guardianName: initialData.guardianName,
        guardianPhone: initialData.guardianPhone,
        guardianRelation: initialData.guardianRelation,
        sscRoll: initialData.sscRoll,
        sscRegistration: initialData.sscRegistration,
        hscRoll: initialData.hscRoll,
        hscRegistration: initialData.hscRegistration,
        board: initialData.board,
        avatarUrl: initialData.user?.avatarUrl || initialData.avatarUrl,
        guardian: (initialData as any).guardian?._id || (initialData as any).guardian || '',
      });
    }
  }, [initialData, form]);

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-10">
        
        {/* Section 1: Core Identity */}
        <div className="space-y-6">
          <div className="flex items-center gap-3 border-b border-white/5 pb-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-500">Core Identity Protocol</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField
              control={form.control}
              name="fullName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Full Legal Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter student name..." {...field} value={field.value || ""} className="bg-white/5 border-white/10 rounded-xl h-12 focus:border-emerald-500/50" />
                  </FormControl>
                  <FormMessage className="text-[10px] uppercase font-bold" />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="avatarUrl"
              render={({ field }) => (
                <FormItem className="md:col-span-2">
                  <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Personnel Identity Image</FormLabel>
                  <FormControl>
                    <ImageUpload 
                      value={field.value || ''} 
                      onChange={field.onChange} 
                    />
                  </FormControl>
                  <FormMessage className="text-[10px] uppercase font-bold" />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Institutional Email</FormLabel>
                  <FormControl>
                    <Input type="email" placeholder="example@academy.com" {...field} value={field.value || ""} className="bg-white/5 border-white/10 rounded-xl h-12 focus:border-emerald-500/50" />
                  </FormControl>
                  <FormMessage className="text-[10px] uppercase font-bold" />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="phoneNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Contact Sequence</FormLabel>
                  <FormControl>
                    <Input placeholder="+880..." {...field} value={field.value || ""} className="bg-white/5 border-white/10 rounded-xl h-12 focus:border-emerald-500/50" />
                  </FormControl>
                  <FormMessage className="text-[10px] uppercase font-bold" />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="omrRoll"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">OMR Roll Number</FormLabel>
                  <FormControl>
                    <Input placeholder="Auto-generates if empty..." {...field} value={field.value || ""} className="bg-white/5 border-white/10 rounded-xl h-12 focus:border-emerald-500/50" />
                  </FormControl>
                  <FormMessage className="text-[10px] uppercase font-bold" />
                </FormItem>
              )}
            />
          </div>
        </div>

        {/* Section 2: Board Academic Matrix */}
        <div className="space-y-6">
          <div className="flex items-center gap-3 border-b border-white/5 pb-2">
            <span className="h-2 w-2 rounded-full bg-blue-500" />
            <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-500">Board Academic Matrix</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
            <FormField
              control={form.control}
              name="board"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Education Board</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                    <FormControl>
                      <SelectTrigger className="bg-white/5 border-white/10 rounded-xl h-12 focus:border-blue-500/50 uppercase text-[10px] font-bold">
                        <SelectValue placeholder="Select Board" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent className="bg-black border-white/10">
                      {['Dhaka', 'Rajshahi', 'Chittagong', 'Sylhet', 'Cumilla', 'Barisal', 'Jessore', 'Dinajpur', 'Mymensingh', 'Madrasah', 'Technical'].map(b => (
                        <SelectItem key={b} value={b} className="uppercase text-[10px] font-bold">{b} Board</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="sscRoll"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">SSC Roll</FormLabel>
                  <FormControl>
                    <Input placeholder="Roll..." {...field} className="bg-white/5 border-white/10 rounded-xl h-12 focus:border-blue-500/50" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="sscRegistration"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">SSC Registration</FormLabel>
                  <FormControl>
                    <Input placeholder="Reg..." {...field} className="bg-white/5 border-white/10 rounded-xl h-12 focus:border-blue-500/50" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="hscRoll"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">HSC Roll</FormLabel>
                  <FormControl>
                    <Input placeholder="Roll..." {...field} className="bg-white/5 border-white/10 rounded-xl h-12 focus:border-blue-500/50" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="hscRegistration"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">HSC Registration</FormLabel>
                  <FormControl>
                    <Input placeholder="Reg..." {...field} className="bg-white/5 border-white/10 rounded-xl h-12 focus:border-blue-500/50" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="institutionName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Origin Institution</FormLabel>
                  <FormControl>
                    <Input placeholder="School/College..." {...field} value={field.value || ""} className="bg-white/5 border-white/10 rounded-xl h-12 focus:border-blue-500/50" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>

        {/* Section 3: Guardian Oversight */}
        <div className="space-y-6">
          <div className="flex items-center gap-3 border-b border-white/5 pb-2">
            <span className="h-2 w-2 rounded-full bg-amber-500" />
            <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-amber-500">Guardian Oversight Liaison</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField
              control={form.control}
              name="guardian"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-[10px] font-black uppercase tracking-widest text-emerald-500">Linked Guardian User</FormLabel>
                  <Select 
                    onValueChange={(val) => {
                      field.onChange(val);
                      if (val !== 'none') {
                        form.setValue('createGuardianProfile', false);
                      }
                    }} 
                    defaultValue={field.value} 
                    value={field.value}
                  >
                    <FormControl>
                      <SelectTrigger className="bg-emerald-500/5 border-emerald-500/20 rounded-xl h-12 focus:border-emerald-500 text-[10px] font-bold">
                        <SelectValue placeholder="Registered Guardian..." />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent className="bg-black border-white/10">
                      <SelectItem value="none" className="text-[10px] font-black uppercase tracking-widest opacity-40 italic">No User Linked</SelectItem>
                      {guardians.map((g: any) => (
                        <SelectItem key={g._id} value={g._id} className="text-[10px] font-bold uppercase">
                          {g.fullName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {!initialData && (
              <div className="space-y-4">
                <FormField
                  control={form.control}
                  name="createGuardianProfile"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-xl border border-white/5 bg-white/[0.02] p-4">
                      <div className="space-y-0.5">
                        <FormLabel className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                          <UserPlus className="h-3 w-3 text-amber-500" />
                          Create Guardian Account?
                        </FormLabel>
                        <p className="text-[8px] font-bold text-muted-foreground uppercase">Enable portal access for parent</p>
                      </div>
                      <FormControl>
                        <button
                          type="button"
                          onClick={() => {
                            field.onChange(!field.value);
                            if (!field.value) form.setValue('guardian', 'none');
                          }}
                          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${field.value ? 'bg-amber-500' : 'bg-white/10'}`}
                        >
                          <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${field.value ? 'translate-x-6' : 'translate-x-1'}`} />
                        </button>
                      </FormControl>
                    </FormItem>
                  )}
                />

                {form.watch('createGuardianProfile') && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 animate-in fade-in slide-in-from-top-2 duration-300">
                    <FormField
                      control={form.control}
                      name="guardianEmail"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-[10px] font-black uppercase tracking-widest text-amber-500/70">Guardian Email</FormLabel>
                          <FormControl>
                            <Input placeholder="guardian@example.com" {...field} value={field.value || ""} className="bg-amber-500/5 border-amber-500/10 rounded-xl h-11 text-xs focus:border-amber-500/50" />
                          </FormControl>
                          <FormMessage className="text-[9px]" />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="guardianPassword"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-[10px] font-black uppercase tracking-widest text-amber-500/70">Guardian Password</FormLabel>
                          <FormControl>
                            <Input type="password" placeholder="Min 6 chars..." {...field} value={field.value || ""} className="bg-amber-500/5 border-amber-500/10 rounded-xl h-11 text-xs focus:border-amber-500/50" />
                          </FormControl>
                          <FormMessage className="text-[9px]" />
                        </FormItem>
                      )}
                    />
                  </div>
                )}
              </div>
            )}
            <div className="p-4 rounded-xl bg-amber-500/5 border border-amber-500/10 flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4">
               <Zap className="h-5 w-5 text-amber-500 shrink-0" />
               <p className="text-[8px] md:text-[9px] font-medium text-amber-500/60 uppercase leading-relaxed">Diagnostic metrics synchronization protocols enabled upon guardian linkage.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 md:gap-6 pt-2 md:pt-4">
            <FormField
              control={form.control}
              name="guardianName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Guardian Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Parent/Guardian..." {...field} value={field.value || ""} className="bg-white/5 border-white/10 rounded-xl h-12 focus:border-amber-500/50" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="guardianRelation"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Relationship</FormLabel>
                  <FormControl>
                    <Input placeholder="Father/Mother/Other..." {...field} value={field.value || ""} className="bg-white/5 border-white/10 rounded-xl h-12 focus:border-amber-500/50" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="guardianPhone"
              render={({ field }) => (
                <FormItem className="sm:col-span-2 md:col-span-1">
                  <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Liaison Contact</FormLabel>
                  <FormControl>
                    <Input placeholder="+880..." {...field} value={field.value || ""} className="bg-white/5 border-white/10 rounded-xl h-12 focus:border-amber-500/50" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>

        {!initialData && (
          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Security Phrase</FormLabel>
                <FormControl>
                  <Input type="password" placeholder="Min 6 characters..." {...field} value={field.value || ""} className="bg-white/5 border-white/10 rounded-xl h-12 focus:border-emerald-500/50" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        )}

        <div className="flex justify-end pt-4">
          <Button 
            type="submit" 
            disabled={isLoading}
            className="w-full md:w-auto bg-emerald-500 hover:bg-emerald-600 text-black font-black uppercase tracking-widest h-12 md:h-14 px-8 rounded-xl gap-3 shadow-xl shadow-emerald-500/20"
          >
            {isLoading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <Save className="h-5 w-5" />
            )}
            {initialData ? 'Update Identity' : 'Recruit Personnel'}
          </Button>
        </div>
      </form>
    </Form>
  );
};
