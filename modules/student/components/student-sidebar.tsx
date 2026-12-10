'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useUIStore } from '@/store/use-ui-store';
import { useAuthStore } from '@/store/use-auth-store';
import { useGamification } from '@/hooks/api/use-gamification';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutGrid,
  Video,
  BookOpen,
  FileText,
  HelpCircle,
  Award,
  Trophy,
  ChevronLeft,
  LogOut,
  ShieldCheck,
  Zap,
  MessageSquare,
  BarChart3,
  Rocket,
  CreditCard,
  MessageSquareHeart
} from 'lucide-react';
import { Button } from '@/components/ui/button';

const studentNavItems = [
  {
    name: 'Study',
    items: [
      { name: 'Dashboard', href: '/dashboard', icon: LayoutGrid },
      { name: 'My review', href: '/dashboard/reviews', icon: MessageSquareHeart },
      { name: 'Classes', href: '/courses', icon: BookOpen },
      { name: 'Study Material', href: '/explore', icon: Rocket },
      { name: 'Live classes', href: '/courses/live', icon: Video },
    ]
  },
  {
    name: 'Work',
    items: [
      { name: 'Exams', href: '/courses/exams', icon: BarChart3 },
      { name: 'Practice exams', href: '/courses/practice', icon: BookOpen },
      { name: 'Assignments', href: '/courses/assignments', icon: FileText },
      { name: 'Questions', href: '/courses/doubts', icon: HelpCircle },
      { name: 'Chat', href: '/chat', icon: MessageSquare },
    ]
  },
  {
    name: 'Reports',
    items: [
      { name: 'Achievements', href: '/courses/achievements', icon: Award },
      { name: 'Rank', href: '/courses/academic-leaderboard', icon: Trophy },
      { name: 'Results & Reports', href: '/courses/reports', icon: BarChart3 },
    ]
  },
  /*
  {
    name: 'Finance',
    items: [
      { name: 'Payment Portal', href: '/dashboard/payments', icon: CreditCard },
    ]
  }
  */
];

import { useMobileSidebar } from '@/hooks/use-mobile-sidebar';

export const StudentSidebar = () => {
  const pathname = usePathname();
  const { isSidebarOpen, toggleSidebar } = useUIStore();
  const { syndicate, isLoading: isGamificationLoading } = useGamification();

  useMobileSidebar();

  const currentLevel = syndicate?.level || 1;
  const currentXP = syndicate?.totalXP || syndicate?.xp || 0;
  // Dynamic threshold: Level * 1000
  const xpThreshold = currentLevel * 1000;
  const xpProgress = Math.min((currentXP / xpThreshold) * 100, 100);

  return (
    <motion.aside
      initial={false}
      animate={{
        width: isSidebarOpen ? 280 : 80,
        x: (typeof window !== 'undefined' && window.innerWidth < 1024)
          ? (isSidebarOpen ? 0 : -280)
          : 0
      }}
      className={cn(
        "fixed left-0 top-0 h-screen bg-background border-r border-border dark:border-border/50 z-50 flex flex-col transition-all duration-500 ease-in-out shadow-[10px_0_30px_rgba(0,0,0,0.5)]",
        !isSidebarOpen && "items-center",
        "lg:translate-x-0",
        !isSidebarOpen ? "-translate-x-full lg:translate-x-0" : "translate-x-0"
      )}
    >
      {/* Nexus Brand Header */}
      <div className="p-6 flex items-center justify-between h-20 relative overflow-hidden">
        {isSidebarOpen && (
           <div className="absolute top-0 right-0 w-32 h-32 bg-brand-500/5 blur-[50px] rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none" />
        )}

        <AnimatePresence>
          {isSidebarOpen && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex items-center gap-3"
            >
              <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 overflow-hidden bg-muted/30"><img src="/logo.png?v=20261019" alt="Logo" className="w-full h-full object-contain p-1" /></div>
              <div className="flex flex-col">
                <span className="text-[15px] font-black tracking-tighter uppercase italic leading-none">ZAHID ADMISSION</span>
                <span className="text-[10px] font-bold text-brand-700 dark:text-brand-500 uppercase tracking-[0.2em] leading-none mt-1">CARE</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleSidebar}
          className="h-8 w-8 hover:bg-muted/50 border border-border dark:border-border/50 rounded-lg"
        >
          <ChevronLeft className={cn("h-4 w-4 transition-transform duration-500", !isSidebarOpen && "rotate-180")} />
        </Button>
      </div>

      {/* Student XP HUD */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="px-6 mb-8"
          >
            <div className="p-5 rounded-3xl bg-muted/10 border border-border dark:border-border/50 relative group overflow-hidden">
               <div className="absolute top-0 right-0 p-8 -m-4 bg-brand-500/5 blur-2xl rounded-full group-hover:scale-150 transition-all duration-700" />

               <div className="relative z-10 space-y-4">
                  <div className="flex items-center justify-between">
                     <div className="flex flex-col">
                        <span className="text-[8px] font-black uppercase tracking-widest text-muted-foreground dark:text-muted-foreground/40 mb-1">XP Level</span>
                        <span className="text-xl font-black italic text-foreground tracking-tighter">Level {currentLevel}</span>
                     </div>
                     <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 overflow-hidden bg-muted/30"><img src="/logo.png?v=20261019" alt="Logo" className="w-full h-full object-contain p-1" /></div>
                  </div>

                  <div className="space-y-2">
                     <div className="flex items-center justify-between text-[8px] font-black uppercase tracking-widest">
                        <span className="text-muted-foreground dark:text-muted-foreground/30">Total XP</span>
                        <span className="text-brand-700 dark:text-brand-500">{currentXP} / {xpThreshold}</span>
                     </div>
                     <div className="h-1 w-full bg-muted/50 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${xpProgress}%` }}
                          className="h-full bg-gradient-to-r from-brand-500 to-brand-400"
                        />
                     </div>
                  </div>
               </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden p-4 space-y-8 custom-scrollbar-emerald">
        {studentNavItems.map((section, idx) => (
          <div key={idx} className="space-y-3">
            {isSidebarOpen && (
              <h3 className="px-4 text-[9px] font-black uppercase tracking-[0.4em] text-muted-foreground dark:text-muted-foreground/30">
                {section.name}
              </h3>
            )}

            <div className="space-y-1">
              {section.items.map((item) => (
                <StudentSidebarLink
                  key={item.href}
                  item={item}
                  isOpen={isSidebarOpen}
                  isActive={pathname === item.href || (item.href !== '/courses' && pathname.startsWith(item.href))}
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Footer Connectivity */}
      <div className="p-4 border-t border-border dark:border-border/50 bg-muted/30">
        <div className={cn("flex flex-col gap-2", !isSidebarOpen && "items-center")}>
          <Button
            variant="ghost"
            className={cn(
              "w-full justify-start gap-4 h-12 rounded-xl text-red-500/60 hover:text-red-400 hover:bg-red-500/5 transition-all",
              !isSidebarOpen && "justify-center px-0 h-10 w-10"
            )}
            onClick={() => {
              useAuthStore.getState().logout();
              window.location.href = '/login';
            }}
          >
             <LogOut className="h-5 w-5" />
             {isSidebarOpen && <span className="text-[10px] font-black uppercase tracking-widest leading-none">Logout</span>}
          </Button>

          {isSidebarOpen && (
             <div className="px-4 py-3 rounded-2xl bg-muted/50 border border-border dark:border-border/50 mt-2">
                <div className="flex items-center gap-2 mb-1">
                   <Zap className="h-3 w-3 text-brand-700 dark:text-brand-500 animate-pulse" />
                   <span className="text-[8px] font-black uppercase tracking-widest text-brand-700 dark:text-brand-500/60">Online</span>
                </div>
                <p className="text-[8px] text-muted-foreground font-medium leading-relaxed">Connected to Server</p>
             </div>
          )}
        </div>
      </div>
    </motion.aside>
  );
};

const StudentSidebarLink = ({ item, isOpen, isActive }: { item: any, isOpen: boolean, isActive: boolean }) => {
  return (
    <Link
      href={item.href}
      className={cn(
        "flex items-center gap-4 px-4 h-11 rounded-[1.2rem] transition-all group relative overflow-hidden",
        isActive
          ? "bg-brand-500 text-black font-bold shadow-[0_10px_20px_rgba(16,185,129,0.2)]"
          : "text-muted-foreground hover:bg-muted hover:text-foreground",
        !isOpen && "justify-center px-0 h-12 w-12"
      )}
    >
      {isActive && (
         <motion.div
           layoutId="link-active-bg"
           className="absolute inset-0 bg-brand-500 z-0"
         />
      )}

      <item.icon className={cn("h-5 w-5 shrink-0 relative z-10", isActive ? "text-black" : "group-hover:text-brand-400")} />

      {isOpen && (
        <span className="text-[11px] font-black uppercase tracking-widest truncate relative z-10">
          {item.name}
        </span>
      )}

      {/* Tooltip for collapsed state */}
      {!isOpen && (
        <div className="absolute left-16 bg-background border border-border px-3 py-2 rounded-xl text-[9px] uppercase font-black tracking-[0.2em] opacity-0 pointer-events-none group-hover:opacity-100 transition-all scale-75 group-hover:scale-100 z-50 whitespace-nowrap shadow-2xl">
          {item.name}
          <div className="absolute left-[-4px] top-1/2 -translate-y-1/2 w-2 h-2 bg-background border-l border-b border-border rotate-45" />
        </div>
      )}
    </Link>
  );
};

