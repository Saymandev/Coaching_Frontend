'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  Users, 
  MessageSquare, 
  BookOpen, 
  HelpCircle,
  Settings,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Zap,
  Briefcase,
  Layers,
  Video,
  Printer,
  X
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useUIStore } from '@/store/use-ui-store';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/store/use-auth-store';
import { useMobileSidebar } from '@/hooks/use-mobile-sidebar';

const navItems = [
  { icon: LayoutDashboard, label: 'Command Terminal', href: '/teacher/dashboard' },
  { icon: Users, label: 'STUDENT Hub', href: '/teacher/students' },
  { icon: Briefcase, label: 'Academic Evaluation', href: '/teacher/batches' },
  { icon: Video, label: 'Live Operations', href: '/teacher/live-sessions' },
  { icon: BookOpen, label: 'Curriculum Master', href: '/teacher/courses' },
  { icon: HelpCircle, label: 'Doubt Protocol', href: '/teacher/doubts' },
  { icon: MessageSquare, label: 'Handshake Matrix', href: '/teacher/chat' },
  { icon: Layers, label: 'Asset Repository', href: '/teacher/resources' },
  { icon: Printer, label: 'OMR Scan', href: '/teacher/offline-exams' },
];

export function TeacherSidebar() {
  const pathname = usePathname();
  const { isSidebarOpen, toggleSidebar } = useUIStore();
  const { logout } = useAuthStore();

  useMobileSidebar();

  return (
    <aside 
      className={cn(
        "fixed left-0 top-0 h-screen bg-[#050505] border-r border-border/50 transition-all duration-500 ease-in-out z-50 overflow-hidden group/sidebar",
        isSidebarOpen ? "w-[280px]" : "w-[80px]",
        "lg:translate-x-0",
        !isSidebarOpen ? "-translate-x-full lg:translate-x-0" : "translate-x-0"
      )}
    >
      {/* HUD Background Effects */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.02]">
         <div className="absolute top-0 right-0 w-full h-full bg-[radial-gradient(circle_at(100%_0%),#10b981,transparent_50%)]" />
      </div>

      <div className="relative h-full flex flex-col p-4">
        {/* Logo Section */}
        <div className="flex items-center justify-between px-2 mb-10 h-12">
          <div className="flex items-center gap-4">
            <div className="h-10 w-10 bg-brand-500 rounded-2xl flex items-center justify-center shadow-lg shadow-brand-500/20 shrink-0">
               <Briefcase className="text-black h-5 w-5" />
            </div>
            <div className={cn(
              "flex flex-col transition-all duration-300",
              !isSidebarOpen && "opacity-0 invisible translate-x-[-10px]"
            )}>
              <span className="text-sm font-black uppercase italic tracking-tighter leading-none">Mentor <span className="text-brand-500">Node</span></span>
              <span className="text-[8px] font-bold text-muted-foreground uppercase tracking-[0.3em] mt-1">Institutional Expert</span>
            </div>
          </div>

          {/* Mobile Close Button */}
          {isSidebarOpen && (
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={toggleSidebar}
              className="h-10 w-10 rounded-xl hover:bg-muted/50 lg:hidden shrink-0 text-muted-foreground hover:text-foreground"
            >
              <X className="h-5 w-5" />
            </Button>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-2">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => {
                  if (window.innerWidth < 1024) {
                    toggleSidebar();
                  }
                }}
                className={cn(
                  "flex items-center gap-4 px-3 py-3 rounded-2xl transition-all duration-300 group/item relative",
                  isActive 
                    ? "bg-brand-500/10 text-brand-500" 
                    : "text-muted-foreground hover:bg-white/[0.03] hover:text-foreground"
                )}
              >
                {isActive && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-brand-500 rounded-full" />
                )}
                <item.icon className={cn(
                  "h-5 w-5 shrink-0 transition-transform duration-300 group-hover/item:scale-110",
                  isActive && "animate-in zoom-in-75"
                )} />
                <span className={cn(
                  "text-[10px] font-black uppercase tracking-[0.2em] transition-all duration-300",
                  !isSidebarOpen && "opacity-0 invisible translate-x-[-10px]"
                )}>
                  {item.label}
                </span>
              </Link>
            );
          })}
        </nav>

        {/* Footer Actions */}
        <div className="space-y-4 pt-4 border-t border-border/50">
          <button
            onClick={logout}
            className="flex items-center gap-4 px-3 py-3 w-full rounded-2xl text-muted-foreground hover:bg-red-500/5 hover:text-red-500 transition-all duration-300"
          >
            <LogOut className="h-5 w-5 shrink-0" />
            <span className={cn(
              "text-[10px] font-black uppercase tracking-[0.2em] transition-all duration-300",
              !isSidebarOpen && "opacity-0 invisible translate-x-[-10px]"
            )}>
              Decommission
            </span>
          </button>

          <Button 
            variant="ghost" 
            size="icon" 
            onClick={toggleSidebar}
            className="h-10 w-full hover:bg-muted/50 border border-border/50 rounded-xl hidden md:flex"
          >
            {isSidebarOpen ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
          </Button>
        </div>
      </div>
    </aside>
  );
}
