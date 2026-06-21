'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Search, 
  User, 
  BookOpen, 
  Layers, 
  CreditCard, 
  LayoutDashboard,
  Settings,
  ShieldCheck,
  ChevronRight,
  TrendingUp,
  Award,
  Bell
} from 'lucide-react';
import { 
  Dialog, 
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription 
} from '@/components/ui/dialog';
import { useStudents } from '@/hooks/api/use-students';
import { useTeachers } from '@/hooks/api/use-teachers';
import { useCourses } from '@/hooks/api/use-courses';
import { useBatches } from '@/hooks/api/use-batches';
import { useDebounce } from '@/hooks/use-debounce';
import { cn } from '@/lib/utils';
import { useUIStore } from '@/store/use-ui-store';

export function CommandMenu() {
  const { isSearchOpen, setSearchOpen } = useUIStore();
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 300);
  const router = useRouter();

  const { students } = useStudents({ search: debouncedQuery });
  const { teachers } = useTeachers({ search: debouncedQuery });
  const { courses } = useCourses({ search: debouncedQuery });
  const { batches } = useBatches({ search: debouncedQuery });

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setSearchOpen(!isSearchOpen);
      }
    };
    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, []);

  const navigate = useCallback((path: string) => {
    router.push(path);
    setSearchOpen(false);
    setQuery('');
  }, [router, setSearchOpen]);

  const filteredStudents = (students || []).slice(0, 3);
  const filteredTeachers = (teachers || []).slice(0, 3);
  const filteredCourses = (courses || []).slice(0, 3);
  const filteredBatches = (batches || []).slice(0, 3);

  const navigationItems = [
    { name: 'Dashboard HQ', path: '/admin', icon: LayoutDashboard },
    { name: 'Personnel: Students', path: '/admin/students', icon: User },
    { name: 'Personnel: Teachers', path: '/admin/teachers', icon: User },
    { name: 'Curriculum Forge', path: '/admin/courses', icon: BookOpen },
    { name: 'Cohort Matrix', path: '/admin/batches', icon: Layers },
    { name: 'Financial Ledger', path: '/admin/payments', icon: CreditCard },
    { name: 'Intelligence HUD', path: '/admin/analytics', icon: TrendingUp },
    { name: 'Broadcast Tower', path: '/admin/notifications', icon: Bell },
    { name: 'Academy Settings', path: '/admin/settings', icon: Settings },
  ].filter(item => item.name.toLowerCase().includes(query.toLowerCase()));

  return (
    <>
      <Dialog open={isSearchOpen} onOpenChange={setSearchOpen}>
        <DialogContent className="max-w-2xl bg-card/95 backdrop-blur-2xl border-border/50 p-0 overflow-hidden rounded-[2.5rem] shadow-[0_0_100px_rgba(16,185,129,0.1)]">
          <div className="sr-only">
            <DialogHeader>
              <DialogTitle>Institutional Command Terminal</DialogTitle>
              <DialogDescription>Execute scan student, teacher, course, or administrative protocols across the matrix.</DialogDescription>
            </DialogHeader>
          </div>
          <div className="relative">
            <div className="flex items-center px-6 h-20 border-b border-border/50">
              <Search className="h-5 w-5 text-brand-500 mr-4 shrink-0" />
              <input 
                autoFocus
                placeholder="EXECUTE SCAN: Student, Teacher, Course, or Protocol..."
                className="w-full bg-transparent border-none outline-none text-sm font-black uppercase tracking-widest placeholder:text-muted-foreground/30 py-4"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <div className="flex items-center gap-2 px-3 py-1 bg-muted/50 border border-border rounded-lg text-[9px] font-black text-muted-foreground uppercase tracking-widest">
                <span>ESC</span> TO ABORT
              </div>
            </div>

            <div className="max-h-[450px] overflow-y-auto p-4 custom-scrollbar">
              {query && (
                <div className="space-y-6">
                  {/* Results: Students */}
                  {filteredStudents.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="px-4 text-[9px] font-black uppercase tracking-[0.4em] text-brand-500/60">Personnel: Students</h4>
                      {filteredStudents.map((s: any) => (
                        <button 
                          key={s._id}
                          onClick={() => navigate(`/admin/students`)}
                          className="w-full flex items-center gap-4 p-4 rounded-2xl hover:bg-muted/50 transition-all text-left group border border-transparent hover:border-border/50"
                        >
                          <div className="h-10 w-10 rounded-xl bg-background/40 flex items-center justify-center border border-border/50 text-brand-500">
                             <User className="h-4 w-4" />
                          </div>
                          <div className="flex-1">
                             <div className="text-[11px] font-black uppercase tracking-widest text-white/90">{s.fullName}</div>
                             <div className="text-[9px] font-bold text-muted-foreground uppercase">{s.studentId}</div>
                          </div>
                          <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:translate-x-1 transition-transform" />
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Results: Teachers */}
                  {filteredTeachers.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="px-4 text-[9px] font-black uppercase tracking-[0.4em] text-brand-500/60">Personnel: Teachers</h4>
                      {filteredTeachers.map((t: any) => (
                        <button 
                          key={t._id}
                          onClick={() => navigate(`/admin/teachers`)}
                          className="w-full flex items-center gap-4 p-4 rounded-2xl hover:bg-muted/50 transition-all text-left group border border-transparent hover:border-border/50"
                        >
                          <div className="h-10 w-10 rounded-xl bg-background/40 flex items-center justify-center border border-border/50 text-blue-500">
                             <ShieldCheck className="h-4 w-4" />
                          </div>
                          <div className="flex-1">
                             <div className="text-[11px] font-black uppercase tracking-widest text-white/90">{t.fullName}</div>
                             <div className="text-[9px] font-bold text-muted-foreground uppercase">{t.subject} Specialist</div>
                          </div>
                          <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:translate-x-1 transition-transform" />
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Results: Courses */}
                  {filteredCourses.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="px-4 text-[9px] font-black uppercase tracking-[0.4em] text-brand-500/60">Curriculum Frameworks</h4>
                      {filteredCourses.map((c: any) => (
                        <button 
                          key={c._id}
                          onClick={() => navigate(`/admin/courses`)}
                          className="w-full flex items-center gap-4 p-4 rounded-2xl hover:bg-muted/50 transition-all text-left group border border-transparent hover:border-border/50"
                        >
                          <div className="h-10 w-10 rounded-xl bg-background/40 flex items-center justify-center border border-border/50 text-amber-500">
                             <BookOpen className="h-4 w-4" />
                          </div>
                          <div className="flex-1">
                             <div className="text-[11px] font-black uppercase tracking-widest text-white/90">{c.title}</div>
                             <div className="text-[9px] font-bold text-muted-foreground uppercase">৳{c.price || 0} Investment</div>
                          </div>
                          <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:translate-x-1 transition-transform" />
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Results: Batches */}
                  {filteredBatches.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="px-4 text-[9px] font-black uppercase tracking-[0.4em] text-brand-500/60">Active Cohort Arrays</h4>
                      {filteredBatches.map((b: any) => (
                        <button 
                          key={b._id}
                          onClick={() => navigate(`/admin/batches`)}
                          className="w-full flex items-center gap-4 p-4 rounded-2xl hover:bg-muted/50 transition-all text-left group border border-transparent hover:border-border/50"
                        >
                          <div className="h-10 w-10 rounded-xl bg-background/40 flex items-center justify-center border border-border/50 text-purple-500">
                             <Layers className="h-4 w-4" />
                          </div>
                          <div className="flex-1">
                             <div className="text-[11px] font-black uppercase tracking-widest text-white/90">{b.name}</div>
                             <div className="text-[9px] font-bold text-muted-foreground uppercase">{b.course?.title || 'Standalone Cohort'}</div>
                          </div>
                          <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:translate-x-1 transition-transform" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* General Navigation / Protocols */}
              <div className="space-y-2 pt-4">
                <h4 className="px-4 text-[9px] font-black uppercase tracking-[0.4em] text-muted-foreground/40">Institutional Protocols</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {navigationItems.map((item) => (
                    <button 
                      key={item.path}
                      onClick={() => navigate(item.path)}
                      className="flex items-center gap-3 p-3 rounded-xl hover:bg-muted/50 transition-all text-left group border border-transparent hover:border-border/50"
                    >
                      <div className="h-8 w-8 rounded-lg bg-muted/50 flex items-center justify-center group-hover:text-brand-500 transition-colors">
                         <item.icon className="h-4 w-4" />
                      </div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground group-hover:text-foreground transition-colors">{item.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-border/50 flex items-center justify-between text-[8px] font-black uppercase tracking-widest text-muted-foreground/40">
               <div className="flex gap-4">
                  <span>ENTER TO SELECT</span>
                  <span>↑↓ TO NAVIGATE</span>
               </div>
               <div className="flex items-center gap-2">
                  <ShieldCheck className="h-3 w-3" /> SECURITY LEVEL: ADMIN
               </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
