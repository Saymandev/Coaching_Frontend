import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { useUIStore } from '@/store/use-ui-store';

export const useMobileSidebar = () => {
  const pathname = usePathname();
  const { setSidebarOpen } = useUIStore();

  useEffect(() => {
    const handleResize = () => {
      if (typeof window !== 'undefined' && window.innerWidth < 1024) {
        setSidebarOpen(false);
      }
    };
    
    // Close on mount and on pathname change if on mobile
    handleResize();
  }, [pathname, setSidebarOpen]);
};
