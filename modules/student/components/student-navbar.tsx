
'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { useStudents } from '@/hooks/api/use-students';
import { useNotifications } from '@/hooks/api/use-notifications';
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
import type { Notification } from '@/services/notification-service';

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

  const {
    notifications,
    unreadCount,
    markAllRead,
    markRead,
  } = useNotifications();
  const router = useRouter();

  const openNotification = (notification: Notification) => {
    if (!notification.isRead) markRead.mutate(notification._id);
    if (notification.actionUrl?.startsWith('/')) router.push(notification.actionUrl);
  };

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
          border-border/50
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
              h-10
              w-10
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
                text-muted-foreground/60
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
                border-border/50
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

          {/* Mobile search button */}

          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Search"
            className="
              h-10
              w-10
              shrink-0
              rounded-xl
              border
              border-border/40
              bg-muted/20
              hover:bg-muted/50
              sm:hidden
            "
          >
            <Search className="h-4 w-4" />
          </Button>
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
                  <span className="text-[7px] font-black uppercase tracking-widest text-brand-500/50">
                    Cognitive Level
                  </span>

                  <span className="text-xs font-black tracking-tighter text-brand-400">
                    Lv. {syndicate?.level || 1}
                  </span>
                </div>

                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500/20">
                  <Cpu className="h-4 w-4 text-brand-400" />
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

          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Notifications"
                className="
                  relative
                  h-10
                  w-10
                  shrink-0
                  rounded-xl
                  border
                  border-border/50
                  bg-muted/30
                  hover:border-border
                  hover:bg-muted/50
                  sm:h-11
                  sm:w-11
                "
              >
                <Bell
                  className={cn(
                    `
                      h-4
                      w-4
                      text-muted-foreground/70
                      transition-colors
                      group-hover:text-brand-400
                      sm:h-5
                      sm:w-5
                    `,
                    unreadCount > 0 &&
                      'animate-pulse',
                  )}
                />

                {unreadCount > 0 && (
                  <span
                    className="
                      absolute
                      right-2
                      top-2
                      h-1.5
                      w-1.5
                      rounded-full
                      border
                      border-black
                      bg-brand-500
                      shadow-[0_0_10px_rgba(16,185,129,0.5)]
                      sm:right-2.5
                      sm:top-2.5
                      sm:h-2
                      sm:w-2
                    "
                  />
                )}
              </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent
              align="end"
              sideOffset={8}
              className="
                w-[calc(100vw-1rem)]
                max-w-80
                overflow-hidden
                rounded-2xl
                border-border
                bg-card/95
                p-1.5
                shadow-2xl
                backdrop-blur-2xl
                sm:rounded-[2rem]
                sm:p-2
              "
            >
              {/* Header */}

              <div
                className="
                  flex
                  items-center
                  justify-between
                  gap-3
                  border-b
                  border-border/50
                  px-3
                  py-3
                  sm:px-4
                  sm:py-4
                "
              >
                <div className="min-w-0">
                  <span
                    className="
                      block
                      truncate
                      text-[9px]
                      font-black
                      uppercase
                      tracking-[0.18em]
                      text-brand-500
                      sm:text-[10px]
                      sm:tracking-[0.2em]
                    "
                  >
                    Transmission Center
                  </span>

                  <span
                    className="
                      mt-0.5
                      block
                      truncate
                      text-[7px]
                      font-bold
                      uppercase
                      text-muted-foreground
                      opacity-40
                      sm:text-[8px]
                      sm:text-[9px]
                    "
                  >
                    Intelligence Feeds
                  </span>
                </div>

                {unreadCount > 0 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      markAllRead.mutate()
                    }
                    className="
                      h-7
                      shrink-0
                      rounded-lg
                      px-2.5
                      text-[7px]
                      font-black
                      uppercase
                      tracking-widest
                      hover:bg-brand-500/10
                      hover:text-brand-500
                      sm:px-3
                      sm:text-[8px]
                    "
                  >
                    Sync All
                  </Button>
                )}
              </div>

              {/* Notifications */}

              <div className="max-h-[min(55vh,350px)] overflow-y-auto py-1.5 custom-scrollbar-emerald sm:py-2">
                {notifications.length ===
                0 ? (
                  <div className="px-5 py-10 text-center sm:px-8 sm:py-12">
                    <Zap className="mx-auto mb-4 h-7 w-7 text-muted-foreground/10 sm:h-8 sm:w-8" />

                    <p
                      className="
                        text-[8px]
                        font-bold
                        uppercase
                        leading-relaxed
                        tracking-[0.1em]
                        text-muted-foreground/40
                        sm:text-[9px]
                        sm:tracking-widest
                      "
                    >
                      The intelligence grid is
                      quiet. No incoming
                      transmissions detected.
                    </p>
                  </div>
                ) : (
                  notifications
                    .slice(0, 5)
                    .map((notif: Notification) => (
                      <DropdownMenuItem
                        key={notif._id}
                        onSelect={(event) => {
                          event.preventDefault();
                          openNotification(notif);
                        }}
                        className="
                          mb-1
                          flex
                          cursor-pointer
                          flex-col
                          items-start
                          gap-1
                          rounded-xl
                          border
                          border-transparent
                          p-3
                          transition-all
                          focus:border-border/50
                          focus:bg-muted/50
                          sm:rounded-2xl
                          sm:p-4
                        "
                      >
                        <div
                          className="
                            flex
                            w-full
                            min-w-0
                            items-center
                            gap-2
                          "
                        >
                          <div
                            className={cn(
                              `
                                h-1.5
                                w-1.5
                                shrink-0
                                rounded-full
                              `,
                              notif.isRead
                                ? 'bg-muted'
                                : `
                                  animate-pulse
                                  bg-brand-500
                                  shadow-[0_0_8px_rgba(16,185,129,0.4)]
                                `,
                            )}
                          />

                          <span
                            className="
                              min-w-0
                              flex-1
                              truncate
                              text-[8px]
                              font-black
                              uppercase
                              tracking-wider
                              sm:text-[9px]
                              md:text-[10px]
                            "
                          >
                            {notif.title}
                          </span>

                          <span
                            className="
                              shrink-0
                              text-[6px]
                              font-bold
                              uppercase
                              italic
                              text-muted-foreground/30
                              sm:text-[7px]
                              sm:text-[8px]
                            "
                          >
                            {new Date(
                              notif.createdAt,
                            ).toLocaleTimeString(
                              [],
                              {
                                hour: '2-digit',
                                minute: '2-digit',
                              },
                            )}
                          </span>
                        </div>

                        <p
                          className="
                            line-clamp-2
                            text-[8px]
                            font-bold
                            italic
                            leading-relaxed
                            text-muted-foreground/60
                            sm:text-[9px]
                            md:text-[10px]
                          "
                        >
                          {notif.message}
                        </p>
                      </DropdownMenuItem>
                    ))
                )}
              </div>

              <DropdownMenuSeparator className="bg-muted/50" />

              <DropdownMenuItem className="p-0">
                <Button
                  type="button"
                  variant="ghost"
                  className="
                    h-10
                    w-full
                    rounded-none
                    border-t
                    border-border/50
                    text-[8px]
                    font-black
                    uppercase
                    tracking-widest
                    hover:bg-muted/50
                    sm:h-12
                    sm:text-[9px]
                  "
                >
                  View All Notifications
                </Button>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* ====================================================
              PROFILE
          ==================================================== */}

          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                className="
                  h-auto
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
                        text-brand-500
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
                        text-muted-foreground/40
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
                  <User className="h-4 w-4 shrink-0 text-brand-500" />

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
                <Settings className="h-4 w-4 shrink-0 text-blue-500" />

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

