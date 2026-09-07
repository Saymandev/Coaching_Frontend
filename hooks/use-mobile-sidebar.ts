import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { useUIStore } from '@/store/use-ui-store';

export const useMobileSidebar = () => {
  const pathname = usePathname();
  const { setSidebarOpen } = useUIStore();

  useEffect(() => {
    const handleResize = () => {
      if (typeof window !== 'undefined') {
        if (window.innerWidth < 1024) {
          setSidebarOpen(false);
        } else {
          setSidebarOpen(true);
        }
      }
    };
    
    // Close on mount and on pathname change if on mobile
    handleResize();

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [pathname, setSidebarOpen]);
};
