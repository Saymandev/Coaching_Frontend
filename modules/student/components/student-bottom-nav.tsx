'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import {
  LayoutGrid,
  Rocket,
  BarChart3,
  FileText,
  User,
} from 'lucide-react';

import { motion } from 'framer-motion';

import { cn } from '@/lib/utils';

const navItems = [
  {
    name: 'Home',
    href: '/dashboard',
    icon: LayoutGrid,
  },
  {
    name: 'Classes',
    href: '/courses',
    icon: Rocket,
  },
  {
    name: 'Exams',
    href: '/courses/exams',
    icon: BarChart3,
  },
  {
    name: 'Results',
    href: '/courses/reports',
    icon: FileText,
  },
  {
    name: 'Profile',
    href: '/profile',
    icon: User,
  },
];

export const StudentBottomNav = () => {
  const pathname = usePathname();

  const getIsActive = (href: string) => {
    /* Home */

    if (href === '/dashboard') {
      return pathname === '/dashboard';
    }

    /* Classes
       Do not highlight Classes while inside Exams */
    if (href === '/courses') {
      return (
        pathname === '/courses' ||
        (
          pathname.startsWith('/courses/') &&
          !pathname.startsWith('/courses/exams') &&
          !pathname.startsWith('/courses/reports') &&
          !pathname.startsWith('/courses/practice') &&
          !pathname.startsWith('/courses/academic-leaderboard')
        )
      );
    }

    /* Exams */

    if (href === '/courses/exams') {
      return (
        pathname === '/courses/exams' ||
        pathname.startsWith('/courses/exams/') ||
        pathname === '/courses/practice' || pathname.startsWith('/courses/practice/')
      );
    }

    if (href === '/courses/reports') {
      return pathname === href || pathname.startsWith(href + '/') ||
        pathname === '/courses/academic-leaderboard' || pathname.startsWith('/courses/academic-leaderboard/');
    }

    /* Profile */

    if (href === '/profile') {
      return (
        pathname === '/profile' ||
        pathname.startsWith('/profile/')
      );
    }

    return false;
  };

  return (
    <nav
      aria-label="Student navigation"
      className="
        fixed
        inset-x-0
        bottom-0
        z-50
        lg:hidden
      "
    >
      {/* Glass background */}

      <div
        className="
          absolute
          inset-0
          border-t
          border-border dark:border-border/50
          bg-background/85
          shadow-[0_-10px_30px_rgba(0,0,0,0.18)]
          backdrop-blur-2xl
        "
      />

      {/* Optional top glow */}

      <div
        className="
          pointer-events-none
          absolute
          -top-px
          left-1/2
          h-px
          w-1/2
          -translate-x-1/2
          bg-brand-500/20
          blur-sm
        "
      />

      <div
        className="
          relative
          mx-auto
          flex
          w-full
          max-w-md
          items-center
          justify-between
          gap-1
          px-2
          pt-2
          pb-[calc(0.5rem+env(safe-area-inset-bottom))]
          sm:max-w-lg
          sm:px-4
        "
      >
        {navItems.map((item) => {
          const isActive = getIsActive(item.href);

          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={
                isActive
                  ? 'page'
                  : undefined
              }
              className={cn(
                `
                  relative
                  flex
                  min-w-0
                  flex-1
                  items-center
                  justify-center
                  rounded-2xl
                  px-1
                  py-2
                  transition-all
                  duration-200
                  active:scale-95
                  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring
                `,
                isActive
                  ? 'text-brand-700 dark:text-brand-500'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {/* Active background */}

              {isActive && (
                <motion.div
                  layoutId="student-bottom-nav-active"
                  className="
                    absolute
                    inset-0
                    rounded-2xl
                    border
                    border-brand-500/10
                    bg-brand-500/10
                  "
                  transition={{
                    type: 'spring',
                    stiffness: 350,
                    damping: 28,
                  }}
                />
              )}

              {/* Active top indicator */}

              {isActive && (
                <motion.div
                  layoutId="student-bottom-nav-indicator"
                  className="
                    absolute
                    left-1/2
                    top-0
                    h-0.5
                    w-7
                    -translate-x-1/2
                    rounded-full
                    bg-brand-500
                    shadow-[0_0_10px_rgba(16,185,129,0.5)]
                  "
                  transition={{
                    type: 'spring',
                    stiffness: 350,
                    damping: 28,
                  }}
                />
              )}

              {/* Content */}

              <span
                className="
                  relative
                  z-10
                  flex
                  min-h-[42px]
                  w-full
                  flex-col
                  items-center
                  justify-center
                  gap-1
                "
              >
                <Icon
                  className={cn(
                    `
                      h-5
                      w-5
                      shrink-0
                      transition-transform
                      duration-200
                      sm:h-5
                      sm:w-5
                    `,
                    isActive &&
                      'scale-110',
                  )}
                  strokeWidth={
                    isActive ? 2.5 : 2
                  }
                />

                <span
                  className={cn(
                    `
                      max-w-full
                      truncate
                      text-xs
                      font-medium
                      leading-none
                      tracking-normal
                      sm:text-xs
                      sm:tracking-normal
                    `,
                    isActive
                      ? 'text-brand-700 dark:text-brand-500'
                      : 'text-muted-foreground',
                  )}
                >
                  {item.name}
                </span>
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};