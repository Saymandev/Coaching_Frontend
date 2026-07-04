'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useUIStore } from '@/store/use-ui-store';
import { useAuthStore } from '@/store/use-auth-store';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LayoutGrid, 
  CreditCard,
  History,
  ShieldCheck,
  ChevronLeft, 
  LogOut, 
  Zap,
  TrendingUp,
  AlertCircle,
  FileText,
  UserCheck
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useMobileSidebar } from '@/hooks/use-mobile-sidebar';

const accountantNavItems = [
  {
    name: 'Fiscal Command',
    items: [
      { name: 'Revenue Hub', href: '/accountant/dashboard', icon: LayoutGrid },
      { name: 'Verify Signals', href: '/accountant/payments', icon: UserCheck },
      { name: 'Strategic Admissions', href: '/accountant/enrollments', icon: Zap },
    ]
  },
  {
    name: 'Audits',
    items: [
      { name: 'Defaulters Audit', href: '/accountant/defaulters', icon: AlertCircle },
      { name: 'Invoices', href: '/accountant/invoices', icon: FileText },
    ]
  },
  {
    name: 'Analysis',
    items: [
      { name: 'Revenue Trends', href: '/accountant/trends', icon: TrendingUp },
      { name: 'Log History', href: '/accountant/history', icon: History },
    ]
  }
];

export const AccountantSidebar = () => {
  const pathname = usePathname();
  const { isSidebarOpen, toggleSidebar } = useUIStore();

  useMobileSidebar();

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
        "fixed left-0 top-0 h-screen bg-[#050505] border-r border-border/50 z-50 flex flex-col transition-all duration-500 ease-in-out shadow-[10px_0_30px_rgba(0,0,0,0.5)] print:hidden",
        !isSidebarOpen && "items-center",
        "lg:translate-x-0",
        !isSidebarOpen ? "-translate-x-full lg:translate-x-0" : "translate-x-0"
      )}
    >
      {/* Brand Header */}
      <div className="p-6 flex items-center justify-between h-20 relative overflow-hidden">
        {isSidebarOpen && (
           <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 blur-[50px] rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none" />
        )}
        
        <AnimatePresence>
          {isSidebarOpen && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex items-center gap-3"
            >
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-400 to-indigo-600 flex items-center justify-center shadow-[0_0_15px_rgba(59,130,246,0.3)]">
                <ShieldCheck className="text-foreground h-5 w-5" />
              </div>
              <div className="flex flex-col">
                <span className="text-[15px] font-black tracking-tighter uppercase italic leading-none text-foreground">Accountant</span>
                <span className="text-[10px] font-bold text-blue-500 uppercase tracking-[0.2em] leading-none mt-1">Terminal</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleSidebar}
          className="h-8 w-8 hover:bg-muted/50 border border-border/50 rounded-lg"
        >
          <ChevronLeft className={cn("h-4 w-4 transition-transform duration-500", !isSidebarOpen && "rotate-180")} />
        </Button>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden p-4 space-y-8 custom-scrollbar-blue">
        {accountantNavItems.map((section, idx) => (
          <div key={idx} className="space-y-3">
            {isSidebarOpen && (
              <h3 className="px-4 text-[9px] font-black uppercase tracking-[0.4em] text-muted-foreground/30">
                {section.name}
              </h3>
            )}
            
            <div className="space-y-1">
              {section.items.map((item) => (
                <AccountantSidebarLink 
                  key={item.href} 
                  item={item} 
                  isOpen={isSidebarOpen} 
                  isActive={pathname === item.href} 
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Footer Connectivity */}
      <div className="p-4 border-t border-border/50 bg-muted/30">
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
             {isSidebarOpen && <span className="text-[10px] font-black uppercase tracking-widest leading-none">Terminate Link</span>}
          </Button>

          {isSidebarOpen && (
             <div className="px-4 py-3 rounded-2xl bg-muted/50 border border-border/50 mt-2">
                <div className="flex items-center gap-2 mb-1">
                   <Zap className="h-3 w-3 text-blue-500 animate-pulse" />
                   <span className="text-[8px] font-black uppercase tracking-widest text-blue-500/60">Treasury Synchronized</span>
                </div>
                <p className="text-[8px] text-muted-foreground font-medium leading-relaxed">Monitoring all active financial records.</p>
             </div>
          )}
        </div>
      </div>
    </motion.aside>
  );
};

const AccountantSidebarLink = ({ item, isOpen, isActive }: { item: any, isOpen: boolean, isActive: boolean }) => {
  return (
    <Link
      href={item.href}
      className={cn(
        "flex items-center gap-4 px-4 h-11 rounded-[1.2rem] transition-all group relative overflow-hidden",
        isActive 
          ? "bg-blue-500 text-white font-bold shadow-[0_10px_20px_rgba(59,130,246,0.2)]" 
          : "text-muted-foreground hover:bg-white/[0.03] hover:text-foreground",
        !isOpen && "justify-center px-0 h-12 w-12"
      )}
    >
      {isActive && (
         <motion.div 
           layoutId="link-active-bg-accountant"
           className="absolute inset-0 bg-blue-500 z-0" 
         />
      )}
      
      <item.icon className={cn("h-5 w-5 shrink-0 relative z-10", isActive ? "text-foreground" : "group-hover:text-blue-400")} />
      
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
