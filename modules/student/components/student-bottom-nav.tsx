'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutGrid, 
  Rocket, 
  BarChart3, 
  User 
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

const navItems = [
  { name: 'Home', href: '/dashboard', icon: LayoutGrid },
  { name: 'Classes', href: '/courses', icon: Rocket },
  { name: 'Exams', href: '/courses/exams', icon: BarChart3 },
  { name: 'Profile', href: '/profile', icon: User },
];

export const StudentBottomNav = () => {
  const pathname = usePathname();

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 lg:hidden">
      {/* Premium Glassmorphism background */}
      <div className="absolute inset-0 bg-background/80 backdrop-blur-xl border-t border-border/50" />
      
      <div className="relative flex items-center justify-around px-2 py-3 pb-[calc(12px+env(safe-area-inset-bottom))]">
        {navItems.map((item) => {
          // Special logic for classes to not highlight when on exams
          const isActive = pathname === item.href || 
            (item.href !== '/courses' && item.href !== '/dashboard' && pathname.startsWith(item.href)) ||
            (item.href === '/courses' && pathname.startsWith('/courses') && !pathname.includes('exams'));

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "relative flex flex-col items-center justify-center w-16 h-12 gap-1 rounded-xl transition-all",
                isActive ? "text-brand-500" : "text-muted-foreground hover:text-foreground"
              )}
            >
              {isActive && (
                <motion.div 
                  layoutId="bottom-nav-active"
                  className="absolute inset-0 bg-brand-500/10 rounded-xl"
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                />
              )}
              <item.icon className={cn("h-5 w-5 relative z-10 transition-transform", isActive && "scale-110")} />
              <span className="text-[9px] font-black uppercase tracking-widest relative z-10 mt-0.5">
                {item.name}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
};
