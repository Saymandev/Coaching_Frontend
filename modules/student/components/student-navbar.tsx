
'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { useStudents } from '@/hooks/api/use-students';
import { useUIStore } from '@/store/use-ui-store';
import { useAuthStore } from '@/store/use-auth-store';
import { useGamification } from '@/hooks/api/use-gamification';

import {
  Bell,
  Search,
  Menu,
  User,
  Settings,
  LogOut,
  Zap,
  Cpu,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from '@/components/ui/avatar';

import { cn } from '@/lib/utils';
import { ThemeToggle } from '@/components/theme-toggle';
import { NotificationPanel } from '@/modules/notification/components/notification-panel';

type StudentNavbarUser = {
  fullName?: string;
  email?: string;
  avatarUrl?: string;
};

export const StudentNavbar = () => {
  const { studentMe, isMeLoading } = useStudents();

  const {
    syndicate,
    isLoading: isGamificationLoading,
  } = useGamification();

  const router = useRouter();

  const {
    isSidebarOpen,
    toggleSidebar,
  } = useUIStore();

  const user = studentMe?.user as StudentNavbarUser | undefined;

  const firstName =
    user?.fullName?.split(' ')[0] ||
    'Learner';

  return (
    <header
      className={cn(
        `
          sticky
          top-0
          z-50
          w-full
          border-b
          border-border dark:border-border/50
          bg-background/75
          backdrop-blur-xl
          transition-all
          duration-300
        `,
        isSidebarOpen &&
          `
            lg:bg-background/75
          `,
      )}
    >
      <div
        className="
          mx-auto
          flex
          h-14
          w-full
          max-w-[1700px]
          items-center
          justify-between
          gap-2
          px-2
          sm:h-16
          sm:gap-3
          sm:px-4
          md:h-18
          md:px-6
          lg:h-20
          lg:px-8
          xl:px-10
        "
      >
        {/* ======================================================
            LEFT SIDE
        ====================================================== */}

        <div
          className="
            flex
            min-w-0
            flex-1
            items-center
            gap-2
            sm:gap-3
            md:gap-5
            lg:max-w-xl
          "
        >
          {/* Mobile menu */}

          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={toggleSidebar}
            aria-label={
              isSidebarOpen
                ? 'Close navigation menu'
                : 'Open navigation menu'
            }
            className="
              h-11 w-11
              shrink-0
              rounded-xl
              border
              border-border/40
              bg-muted/20
              hover:bg-muted/50
              lg:hidden
            "
          >
            <Menu className="h-5 w-5" />
          </Button>

          {/* Search */}

          <div
            className="
              relative
              hidden
              min-w-0
              flex-1
              sm:block
            "
          >
            <Search
              className="
                absolute
                left-3
                top-1/2
                h-3.5
                w-3.5
                -translate-y-1/2
                text-muted-foreground dark:text-muted-foreground/60
                md:h-4
                md:w-4
              "
            />

            <Input
              placeholder="Search curriculum, lessons, or intelligence..."
              className="
                h-10
                w-full
                rounded-xl
                border-border dark:border-border/50
                bg-muted/30
                pl-9
                text-[9px]
                transition-all
                placeholder:text-muted-foreground/40
                focus:bg-muted
                md:h-11
                md:pl-10
                md:text-xs
              "
            />
          </div>

          <Link href="/dashboard" className="min-w-0 truncate text-sm font-semibold sm:hidden">Student dashboard</Link>
        </div>

        {/* ======================================================
            RIGHT SIDE
        ====================================================== */}

        <div
          className="
            flex
            shrink-0
            items-center
            gap-1.5
            sm:gap-2
            md:gap-3
            lg:gap-4
          "
        >
          {/* ====================================================
              COGNITIVE LEVEL
          ==================================================== */}

          {!isMeLoading &&
            !isGamificationLoading &&
            studentMe && (
              <div
                className="
                  hidden
                  items-center
                  gap-3
                  rounded-xl
                  border
                  border-brand-500/10
                  bg-brand-500/5
                  px-3
                  py-2
                  transition-all
                  hover:bg-brand-500/10
                  lg:flex
                "
              >
                <div className="flex flex-col items-end">
                  <span className="text-[7px] font-black uppercase tracking-widest text-brand-700 dark:text-brand-500/50">
                    Cognitive Level
                  </span>

                  <span className="text-xs font-black tracking-tighter text-brand-700 dark:text-brand-400">
                    Lv. {syndicate?.level || 1}
                  </span>
                </div>

                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500/20">
                  <Cpu className="h-4 w-4 text-brand-700 dark:text-brand-400" />
                </div>
              </div>
            )}

          {/* ====================================================
              THEME
          ==================================================== */}

          <div className="shrink-0">
            <ThemeToggle />
          </div>

          {/* ====================================================
              NOTIFICATIONS
          ==================================================== */}

          <NotificationPanel />

          {/* ====================================================
              PROFILE
          ==================================================== */}

          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                className="
                  h-11 sm:h-auto
                  shrink-0
                  rounded-xl
                  p-1
                  transition-all
                  hover:bg-muted/50
                  sm:rounded-2xl
                "
              >
                <div className="flex items-center gap-2 sm:gap-3 sm:pr-1">
                  {/* Avatar */}

                  <Avatar
                    className="
                      h-9
                      w-9
                      rounded-lg
                      border
                      border-border
                      sm:h-10
                      sm:w-10
                      sm:rounded-xl
                    "
                  >
                    <AvatarImage
                      src={
                        user?.avatarUrl
                      }
                      alt={
                        user?.fullName ||
                        'Student'
                      }
                    />

                    <AvatarFallback
                      className="
                        rounded-lg
                        bg-brand-500/10
                        text-[10px]
                        font-bold
                        uppercase
                        text-brand-700 dark:text-brand-500
                        sm:rounded-xl
                        sm:text-xs
                      "
                    >
                      {user?.fullName?.charAt(
                        0,
                      ) || 'S'}
                    </AvatarFallback>
                  </Avatar>

                  {/* Desktop user text */}

                  <div className="hidden min-w-0 flex-col items-start text-left md:flex">
                    <span
                      className="
                        max-w-24
                        truncate
                        text-[10px]
                        font-black
                        uppercase
                        leading-none
                        tracking-widest
                        lg:max-w-32
                      "
                    >
                      {firstName}
                    </span>

                    <span
                      className="
                        mt-1
                        text-[8px]
                        font-bold
                        uppercase
                        tracking-widest
                        text-muted-foreground dark:text-muted-foreground/40
                      "
                    >
                      Student Portal
                    </span>
                  </div>
                </div>
              </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent
              side="bottom"
              align="end"
              sideOffset={8}
              collisionPadding={12}
              className="
                w-[calc(100vw-1.5rem)]
                max-w-60
                overflow-hidden
                rounded-2xl
                border-border
                bg-card
                p-1.5
                sm:rounded-2xl
                sm:p-2
              "
            >
              {/* Identity */}

              <DropdownMenuLabel className="px-3 py-3 sm:px-4">
                <div className="min-w-0">
                  <span
                    className="
                      block
                      text-[9px]
                      font-black
                      uppercase
                      tracking-widest
                      sm:text-xs
                    "
                  >
                    Account Identity
                  </span>

                  <span
                    className="
                      mt-1
                      block
                      truncate
                      text-[8px]
                      text-muted-foreground
                      sm:text-[9px]
                    "
                  >
                    {user?.email ||
                      'No email available'}
                  </span>
                </div>
              </DropdownMenuLabel>

              <DropdownMenuSeparator className="bg-muted/50" />

              {/* Profile */}

              <Link href="/profile">
                <DropdownMenuItem
                  className="
                    flex
                    cursor-pointer
                    items-center
                    gap-3
                    rounded-xl
                    px-3
                    py-2.5
                    focus:bg-muted/50
                    sm:px-4
                    sm:py-3
                  "
                >
                  <User className="h-4 w-4 shrink-0 text-brand-700 dark:text-brand-500" />

                  <span className="text-[9px] font-black uppercase tracking-widest sm:text-[10px]">
                    My Profile
                  </span>
                </DropdownMenuItem>
              </Link>

              {/* Preferences */}

              <DropdownMenuItem
                className="
                  flex
                  cursor-pointer
                  items-center
                  gap-3
                  rounded-xl
                  px-3
                  py-2.5
                  focus:bg-muted/50
                  sm:px-4
                  sm:py-3
                "
              >
                <Settings className="h-4 w-4 shrink-0 text-blue-700 dark:text-blue-500" />

                <span className="text-[9px] font-black uppercase tracking-widest sm:text-[10px]">
                  Preferences
                </span>
              </DropdownMenuItem>

              <DropdownMenuSeparator className="bg-muted/50" />

              {/* Logout */}

              <DropdownMenuItem
                className="
                  flex
                  cursor-pointer
                  items-center
                  gap-3
                  rounded-xl
                  px-3
                  py-2.5
                  text-red-500/80
                  focus:bg-red-500/10
                  sm:px-4
                  sm:py-3
                "
                onClick={() => {
                  useAuthStore
                    .getState()
                    .logout();

                  window.location.href =
                    '/login';
                }}
              >
                <LogOut className="h-4 w-4 shrink-0" />

                <span className="text-[9px] font-black uppercase tracking-widest sm:text-[10px]">
                  Logout System
                </span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
};

