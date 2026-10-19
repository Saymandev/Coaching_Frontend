'use client';

import { useState } from 'react';

import { ChevronLeft } from 'lucide-react';

import { ChatSidebar } from '@/modules/chat/components/chat-sidebar';
import { ChatWindow } from '@/modules/chat/components/chat-window';

import { useChat } from '@/hooks/api/use-chat';
import { useTeachers } from '@/hooks/api/use-teachers';
import { useSession } from '@/hooks/api/use-session';

import { Teacher } from '@/types/teacher';

import { NexusTalkRequestModal } from '@/modules/student/components/nexus-talk-request-modal';

import {
  MessageSquare,
  Activity,
  Zap,
  ShieldAlert,
  ShieldX,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

import { cn } from '@/lib/utils';
import { useChatSidebarStore } from '@/store/use-chat-sidebar-store';

export default function StudentChatPage() {
  const [selectedId, setSelectedId] =
    useState<string | null>(null);

  /* ---------------------------------------------------------
     DATA
  --------------------------------------------------------- */

  const {
    conversations,
    isLoading: isConvLoading,
    unreadCounts,
  } = useChat();

  const {
    teachers,
    isLoading: isTeachersLoading,
  } = useTeachers();

  const { user } = useSession();
  const { isSidebarOpen } = useChatSidebarStore();

  const selectedConversation =
    conversations?.find(
      (conversation) => conversation.id === selectedId,
    );

  /* ---------------------------------------------------------
     RESTRICTION
  --------------------------------------------------------- */

  const isRestricted = Boolean(
    user?.isChatRestricted &&
      user.chatRestrictedUntil &&
      new Date(user.chatRestrictedUntil) > new Date(),
  );

  /* ---------------------------------------------------------
     TEACHER DATA
  --------------------------------------------------------- */

  const teacherList =
    teachers?.map((teacher: Teacher) => ({
      id: teacher._id,
      fullName:
        (teacher.user as any)?.fullName ||
        'Faculty Member',
      image:
        (teacher.user as any)?.image,
      subject:
        teacher.specialization?.join(', ') ||
        'Faculty Specialist',
    })) || [];

  /* ---------------------------------------------------------
     RENDER
  --------------------------------------------------------- */

  return (
    <div
      className="
        flex
        h-[calc(100dvh-100px)]
        w-full
        flex-col
        gap-3
        overflow-hidden
        px-2
        pb-3
        sm:h-[calc(100dvh-110px)]
        sm:gap-5
        sm:px-3
        sm:pb-5
        md:px-4
        lg:h-[calc(100dvh-140px)]
        lg:gap-6
        lg:px-0
      "
    >
      {/* =====================================================
          PAGE HEADER
      ===================================================== */}

      <header
        className="
          flex
          flex-col
          gap-3
          px-1
          sm:gap-4
          sm:px-2
          md:flex-row
          md:items-center
          md:justify-between
        "
      >
        {/* Title */}

        <div className="min-w-0">
          <h1
            className="
              break-words
              text-lg
              font-black
              uppercase
              italic
              leading-none
              tracking-tighter
              sm:text-xl
              md:text-3xl
            "
          >
            Communication{' '}
            <span className="text-brand-700 dark:text-brand-500">
              Matrix
            </span>
          </h1>

          <div className="mt-1.5 flex items-center gap-2">
            <Activity className="h-2.5 w-2.5 shrink-0 text-brand-700 dark:text-brand-500 sm:h-3 sm:w-3" />

            <p
              className="
                text-[8px]
                font-bold
                uppercase
                tracking-[0.18em]
                text-muted-foreground
                sm:text-[9px]
                md:text-[10px]
                md:tracking-[0.2em]
              "
            >
              Grid Operational
            </p>
          </div>
        </div>

        {/* Request button */}

        <div className="w-full md:w-auto">
          <NexusTalkRequestModal
            teachers={teacherList}
          />
        </div>
      </header>

      {/* =====================================================
          RESTRICTION NOTICE
      ===================================================== */}

      {isRestricted && (
        <div
          className="
            mx-0
            flex
            flex-col
            gap-3
            rounded-2xl
            border
            border-red-500/20
            bg-red-500/10
            p-3
            sm:rounded-[1.5rem]
            sm:p-4
            md:mx-2
            md:flex-row
            md:items-center
            md:justify-between
            md:gap-4
            md:rounded-[2rem]
            md:p-6
          "
        >
          <div className="flex min-w-0 items-center gap-3 sm:gap-4 md:gap-6">
            <div
              className="
                flex
                h-9
                w-9
                shrink-0
                items-center
                justify-center
                rounded-xl
                border
                border-red-500/20
                bg-red-500/10
                sm:h-11
                sm:w-11
                sm:rounded-2xl
                md:h-14
                md:w-14
              "
            >
              <ShieldX className="h-4 w-4 text-red-700 dark:text-red-500 sm:h-5 sm:w-5 md:h-6 md:w-6" />
            </div>

            <div className="min-w-0 space-y-0.5">
              <h3
                className="
                  truncate
                  text-[10px]
                  font-black
                  uppercase
                  italic
                  tracking-tight
                  text-red-700 dark:text-red-500
                  sm:text-xs
                  md:text-lg
                "
              >
                Communications Lockdown
              </h3>

              <p
                className="
                  break-words
                  text-[7px]
                  font-bold
                  uppercase
                  leading-relaxed
                  tracking-[0.12em]
                  text-muted-foreground dark:text-muted-foreground/50
                  sm:text-[8px]
                  md:text-[10px]
                  md:tracking-[0.2em]
                  md:text-muted-foreground
                "
              >
                Outgoing transmissions are currently suspended.
              </p>
            </div>
          </div>

          <Badge
            variant="outline"
            className="
              self-start
              border-red-500/20
              px-3
              py-1
              text-[7px]
              font-black
              uppercase
              tracking-widest
              text-red-700 dark:text-red-500
              md:self-auto
              md:px-4
              md:text-[8px]
            "
          >
            Access Denied
          </Badge>
        </div>
      )}

      {/* =====================================================
          CHAT APPLICATION
      ===================================================== */}

      <div
        className="
          relative
          flex
          min-h-0
          flex-1
          overflow-hidden
          rounded-[1.25rem]
          border
          border-border dark:border-border/50
          bg-background/20
          shadow-2xl
          backdrop-blur-3xl
          sm:rounded-[1.75rem]
          md:rounded-[2rem]
          lg:rounded-[2.5rem]
          xl:rounded-[3rem]
        "
      >
        {/* ===================================================
            SIDEBAR
        =================================================== */}

        <aside
          className={cn(
            `
              min-h-0
              w-full
              shrink-0
              border-r
              border-border dark:border-border/50
              bg-background/30
              transition-all
              duration-300
            `,
            selectedId
              ? 'hidden md:flex'
              : 'flex',
            isSidebarOpen
              ? 'md:w-72 lg:w-80'
              : 'md:hidden',
          )}
        >
          <div className="flex min-h-0 w-full">
            <ChatSidebar
              conversations={
                conversations || []
              }
              selectedId={
                selectedId || undefined
              }
              onSelect={setSelectedId}
              isLoading={
                isConvLoading ||
                isTeachersLoading
              }
              unreadCounts={
                unreadCounts
              }
            />
          </div>
        </aside>

        {/* ===================================================
            CHAT AREA
        =================================================== */}

        <main
          className={cn(
            `
              min-h-0
              min-w-0
              flex-1
              flex-col
            `,
            !selectedId
              ? 'hidden md:flex'
              : 'flex',
          )}
        >
          {selectedId &&
          selectedConversation ? (
            <div className="flex min-h-0 flex-1 flex-col">

              {/* ---------------------------------------------
                  MOBILE CHAT HEADER
              --------------------------------------------- */}

              <div
                className="
                  flex
                  h-12
                  shrink-0
                  items-center
                  gap-2
                  border-b
                  border-border dark:border-border/50
                  bg-background/60
                  px-2
                  backdrop-blur-xl
                  sm:h-14
                  sm:px-3
                  md:hidden
                "
              >
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() =>
                    setSelectedId(null)
                  }
                  className="
                    h-9
                    w-9
                    shrink-0
                    rounded-full
                  "
                >
                  <ChevronLeft className="h-5 w-5" />
                </Button>

                <div className="min-w-0 flex-1">
                  <span
                    className="
                      block
                      truncate
                      text-[9px]
                      font-black
                      uppercase
                      tracking-[0.15em]
                      text-foreground
                      sm:text-[10px]
                      sm:tracking-widest
                    "
                  >
                    {selectedConversation.name}
                  </span>
                </div>
              </div>

              {/* ---------------------------------------------
                  MESSAGE WINDOW
              --------------------------------------------- */}

              <div className="min-h-0 flex-1 flex flex-col">
                <ChatWindow
                  conversation={
                    selectedConversation
                  }
                />
              </div>
            </div>
          ) : (
            /* =================================================
               EMPTY STATE
            ================================================= */

            <div
              className="
                relative
                flex
                min-h-0
                flex-1
                items-center
                justify-center
                overflow-hidden
                bg-background
                px-4
                py-8
                sm:px-8
                md:px-12
              "
            >
              {/* Background decoration */}

              <div className="pointer-events-none absolute inset-0 opacity-[0.02]">
                <div
                  className="
                    absolute
                    left-1/2
                    top-1/2
                    h-64
                    w-64
                    -translate-x-1/2
                    -translate-y-1/2
                    rounded-full
                    bg-brand-500
                    blur-[100px]
                    sm:h-[400px]
                    sm:w-[400px]
                    sm:blur-[130px]
                    md:h-[500px]
                    md:w-[500px]
                    md:blur-[150px]
                  "
                />
              </div>

              <div
                className="
                  relative
                  z-10
                  flex
                  w-full
                  max-w-lg
                  flex-col
                  items-center
                  space-y-6
                  text-center
                  sm:space-y-8
                "
              >
                {/* Icon */}

                <div
                  className="
                    group
                    flex
                    h-20
                    w-20
                    items-center
                    justify-center
                    rounded-[1.5rem]
                    border
                    border-brand-500/10
                    bg-brand-500/5
                    transition-all
                    hover:scale-105
                    sm:h-24
                    sm:w-24
                    sm:rounded-[2rem]
                    md:h-32
                    md:w-32
                    md:rounded-[2.5rem]
                  "
                >
                  <div className="relative">
                    <MessageSquare
                      className="
                        h-9
                        w-9
                        text-brand-700 dark:text-brand-500/20
                        transition-all
                        group-hover:text-brand-500
                        sm:h-11
                        sm:w-11
                        md:h-14
                        md:w-14
                      "
                    />

                    <div
                      className="
                        absolute
                        -right-2
                        -top-2
                        flex
                        h-5
                        w-5
                        animate-bounce
                        items-center
                        justify-center
                        rounded-full
                        bg-brand-500
                        sm:h-6
                        sm:w-6
                      "
                    >
                      <Zap className="h-2.5 w-2.5 text-black sm:h-3 sm:w-3" />
                    </div>
                  </div>
                </div>

                {/* Heading */}

                <div className="space-y-3 sm:space-y-4">
                  <h2
                    className="
                      text-xl
                      font-black
                      uppercase
                      italic
                      leading-tight
                      tracking-tighter
                      sm:text-2xl
                      md:text-3xl
                    "
                  >
                    Grid{' '}
                    <span className="text-brand-700 dark:text-brand-500">
                      Synchronization
                    </span>{' '}
                    Needed
                  </h2>

                  <p
                    className="
                      mx-auto
                      max-w-md
                      text-[8px]
                      font-bold
                      uppercase
                      leading-[1.8]
                      tracking-[0.16em]
                      text-muted-foreground
                      opacity-60
                      sm:text-[9px]
                      sm:tracking-[0.2em]
                      md:text-[11px]
                      md:tracking-[0.25em]
                    "
                  >
                    Select a Batch Channel or
                    initialize a Quantum Signal
                    to establish a specialized
                    communication link with
                    institutional faculty.
                  </p>
                </div>

                {/* Feature indicators */}

                <div
                  className="
                    grid
                    w-full
                    max-w-md
                    grid-cols-3
                    gap-2
                    pt-2
                    sm:gap-4
                    sm:pt-4
                    md:gap-8
                    md:pt-8
                  "
                >
                  {/* Feature 1 */}

                  <div className="flex min-w-0 flex-col items-center gap-2 sm:gap-3">
                    <div
                      className="
                        flex
                        h-9
                        w-9
                        shrink-0
                        items-center
                        justify-center
                        rounded-lg
                        border
                        border-border dark:border-border/50
                        bg-muted/50
                        sm:h-10
                        sm:w-10
                        sm:rounded-xl
                      "
                    >
                      <Activity className="h-3.5 w-3.5 text-brand-700 dark:text-brand-500/40 sm:h-4 sm:w-4" />
                    </div>

                    <span
                      className="
                        text-center
                        text-[6px]
                        font-black
                        uppercase
                        leading-tight
                        tracking-[0.12em]
                        text-muted-foreground dark:text-muted-foreground/40
                        sm:text-[8px]
                        sm:tracking-widest
                        md:text-[10px]
                      "
                    >
                      Real-time Hook
                    </span>
                  </div>

                  {/* Feature 2 */}

                  <div className="flex min-w-0 flex-col items-center gap-2 sm:gap-3">
                    <div
                      className="
                        flex
                        h-9
                        w-9
                        shrink-0
                        items-center
                        justify-center
                        rounded-lg
                        border
                        border-border dark:border-border/50
                        bg-muted/50
                        sm:h-10
                        sm:w-10
                        sm:rounded-xl
                      "
                    >
                      <Zap className="h-3.5 w-3.5 text-brand-700 dark:text-brand-500/40 sm:h-4 sm:w-4" />
                    </div>

                    <span
                      className="
                        text-center
                        text-[6px]
                        font-black
                        uppercase
                        leading-tight
                        tracking-[0.12em]
                        text-muted-foreground dark:text-muted-foreground/40
                        sm:text-[8px]
                        sm:tracking-widest
                        md:text-[10px]
                      "
                    >
                      100ms Latency
                    </span>
                  </div>

                  {/* Feature 3 */}

                  <div className="flex min-w-0 flex-col items-center gap-2 sm:gap-3">
                    <div
                      className="
                        flex
                        h-9
                        w-9
                        shrink-0
                        items-center
                        justify-center
                        rounded-lg
                        border
                        border-border dark:border-border/50
                        bg-muted/50
                        sm:h-10
                        sm:w-10
                        sm:rounded-xl
                      "
                    >
                      <ShieldAlert className="h-3.5 w-3.5 text-brand-700 dark:text-brand-500/40 sm:h-4 sm:w-4" />
                    </div>

                    <span
                      className="
                        text-center
                        text-[6px]
                        font-black
                        uppercase
                        leading-tight
                        tracking-[0.12em]
                        text-muted-foreground dark:text-muted-foreground/40
                        sm:text-[8px]
                        sm:tracking-widest
                        md:text-[10px]
                      "
                    >
                      Secure Tunnel
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}