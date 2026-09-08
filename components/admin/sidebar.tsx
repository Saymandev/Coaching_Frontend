'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useUIStore } from '@/store/use-ui-store';
import { navigationItems } from '@/lib/navigation';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, LogOut, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/api/use-auth';
import { useSettings } from '@/hooks/api/use-settings';
import { useMobileSidebar } from '@/hooks/use-mobile-sidebar';

export const Sidebar = () => {
  const pathname = usePathname();
  const { isSidebarOpen, toggleSidebar } = useUIStore();
  const { logout, isLoggingOut } = useAuth();
  const { settings } = useSettings();

  useMobileSidebar();

  const brandNameSetting = settings?.find((s: any) => s.key === 'INSTITUTION_NAME');
  let brandName = brandNameSetting?.value || 'Zahid Admission Care';
  if (brandName === 'Zahid Caching') brandName = 'Zahid Admission Care';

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
        "fixed left-0 top-0 h-screen bg-background border-r border-border/50 z-50 flex flex-col transition-all duration-300 ease-in-out",
        !isSidebarOpen && "items-center",
        "lg:translate-x-0",
        !isSidebarOpen ? "-translate-x-full lg:translate-x-0" : "translate-x-0"
      )}
    >
      {/* Brand Header */}
      <div className="p-6 flex items-center justify-between h-20">
        <AnimatePresence>
          {isSidebarOpen && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex items-center gap-2"
            >
              <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 overflow-hidden bg-white/5"><img src="/logo.png" alt="Logo" className="w-full h-full object-contain p-1" /></div>
              <span className="text-lg font-black tracking-tighter uppercase italic truncate">{brandName}</span>
            </motion.div>
          )}
        </AnimatePresence>
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleSidebar}
          className="h-8 w-8 hover:bg-muted/50"
        >
          <ChevronLeft className={cn("h-4 w-4 transition-transform", !isSidebarOpen && "rotate-180")} />
        </Button>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden p-4 space-y-8 scrollbar-hide">
        {navigationItems.map((section, idx) => (
          <div key={idx} className="space-y-2">
            {isSidebarOpen && section.name !== 'Dashboard' && (
              <h3 className="px-4 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/50">
                {section.name}
              </h3>
            )}
            
            <div className="space-y-1">
              {section.items ? (
                section.items.map((item) => (
                  <SidebarLink key={item.href} item={item} isOpen={isSidebarOpen} isActive={pathname === item.href} />
                ))
              ) : (
                <SidebarLink item={section} isOpen={isSidebarOpen} isActive={pathname === section.href} />
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Footer Actions */}
      <div className="p-4 border-t border-border/50">
        <Button 
          variant="ghost" 
          onClick={() => logout()}
          disabled={isLoggingOut}
          className={cn("w-full justify-start gap-4 h-12 rounded-xl text-red-500 hover:text-red-400 hover:bg-red-500/5", !isSidebarOpen && "justify-center px-0")}
        >
           <LogOut className="h-5 w-5 shrink-0" />
           {isSidebarOpen && <span className="text-xs font-bold uppercase tracking-widest">{isLoggingOut ? 'Terminating...' : 'LOGOUT'}</span>}
        </Button>
      </div>
    </motion.aside>
  );
};

const SidebarLink = ({ item, isOpen, isActive }: { item: any, isOpen: boolean, isActive: boolean }) => {
  return (
    <Link
      href={item.href}
      className={cn(
        "flex items-center gap-4 px-4 h-11 rounded-xl transition-all group relative",
        isActive 
          ? "bg-muted/50 text-brand-500 font-bold" 
          : "text-muted-foreground hover:bg-muted/50 hover:text-foreground",
        !isOpen && "justify-center px-0"
      )}
    >
      <item.icon className={cn("h-5 w-5 shrink-0", isActive && "text-brand-500")} />
      {isOpen && (
        <span className="text-[11px] font-bold uppercase tracking-widest truncate">
          {item.name}
        </span>
      )}
      {!isOpen && (
        <div className="absolute left-14 bg-background border border-border px-3 py-1.5 rounded-lg text-[10px] uppercase font-bold tracking-widest opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity z-50 whitespace-nowrap shadow-2xl">
          {item.name}
        </div>
      )}
    </Link>
  );
};
