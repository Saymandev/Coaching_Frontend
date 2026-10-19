'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useUIStore } from '@/store/use-ui-store';
import { navigationItems } from '@/lib/navigation';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, LogOut, type LucideIcon } from 'lucide-react';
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

  const brandNameSetting = settings?.find((setting: { key: string; value?: unknown }) => setting.key === 'INSTITUTION_NAME');
  let brandName = typeof brandNameSetting?.value === 'string' ? brandNameSetting.value : 'Zahid Admission Care';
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
      <div className={cn("flex h-20 items-center", isSidebarOpen ? "justify-between p-6" : "justify-center p-3")}>
        <AnimatePresence>
          {isSidebarOpen && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex items-center gap-2"
            >
              <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 overflow-hidden bg-white/5"><img src="/logo.png?v=20261019" alt="Logo" className="w-full h-full object-contain p-1" /></div>
              <span className="text-lg font-black tracking-tighter uppercase italic truncate">{brandName}</span>
            </motion.div>
          )}
        </AnimatePresence>
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleSidebar}
          aria-label={isSidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
          title={isSidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
          className="h-10 w-10 shrink-0 rounded-xl hover:bg-muted/50"
        >
          <ChevronLeft className={cn("h-4 w-4 transition-transform", !isSidebarOpen && "rotate-180")} />
        </Button>
      </div>

      {/* Navigation */}
      <div className={cn("flex-1 overflow-y-auto overflow-x-hidden scrollbar-hide", isSidebarOpen ? "space-y-8 p-4" : "space-y-1 p-2")}>
        {navigationItems.map((section, idx) => (
          <div key={idx} className={cn(isSidebarOpen ? "space-y-2" : "space-y-1")}>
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
      <div className={cn("border-t border-border/50", isSidebarOpen ? "p-4" : "p-2")}>
        <Button 
          variant="ghost" 
          onClick={() => logout()}
          disabled={isLoggingOut}
        title="Logout"
        className={cn("w-full justify-start gap-4 h-12 rounded-xl text-red-500 hover:text-red-400 hover:bg-red-500/5", !isSidebarOpen && "justify-center px-0 h-11 w-11")}
        >
           <LogOut className="h-5 w-5 shrink-0" />
           {isSidebarOpen && <span className="text-xs font-bold uppercase tracking-widest">{isLoggingOut ? 'Terminating...' : 'LOGOUT'}</span>}
        </Button>
      </div>
    </motion.aside>
  );
};

type SidebarItem = { href: string; name: string; icon: LucideIcon };

const SidebarLink = ({ item, isOpen, isActive }: { item: SidebarItem, isOpen: boolean, isActive: boolean }) => {
  return (
    <Link
      href={item.href}
      title={!isOpen ? item.name : undefined}
      aria-label={item.name}
      className={cn(
        "flex items-center gap-4 px-4 h-11 rounded-xl transition-all group relative",
        isActive 
          ? "bg-muted/50 text-brand-500 font-bold" 
          : "text-muted-foreground hover:bg-muted/50 hover:text-foreground",
        !isOpen && "h-11 w-11 mx-auto justify-center px-0"
      )}
    >
      <item.icon className={cn("h-5 w-5 shrink-0", isActive && "text-brand-500")} />
      {isOpen && (
        <span className="text-[11px] font-bold uppercase tracking-widest truncate">
          {item.name}
        </span>
      )}
    </Link>
  );
};
