'use client';

import { useState } from 'react';
import { MobileDashboardWelcome } from '@/modules/student/components/mobile-dashboard-welcome';
import { AppDownloadPrompt } from '@/modules/student/components/app-download-prompt';

import { useGamification } from '@/hooks/api/use-gamification';
import { useLiveClasses } from '@/hooks/api/use-live-classes';
import { useLearnerNexus } from '@/hooks/api/use-learner-nexus';
import { useResults } from '@/hooks/api/use-results';
import { useAssignments } from '@/hooks/api/use-assignments';
import { useExams } from '@/hooks/api/use-exams';
import { useAuthStore } from '@/store/use-auth-store';

import { NexusStatsHeader } from '@/modules/student/components/nexus-stats-header';
import { NexusUpcomingSessions } from '@/modules/student/components/nexus-upcoming-sessions';
import { NexusAchievementVault } from '@/modules/student/components/nexus-achievement-vault';
import { NexusWeeklyTimeline } from '@/modules/student/components/nexus-weekly-timeline';
import { NexusResumeEngine } from '@/modules/student/components/nexus-resume-engine';
import { NexusExamProtocol } from '@/modules/student/components/nexus-exam-protocol';

import { useRouter } from 'next/navigation';

import {
  Activity,
  FileText,
  History,
  Rocket,
  Target,
  ChevronRight,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';

import Link from 'next/link';

import { cn } from '@/lib/utils';

export default function StudentDashboard() {
  const { user } = useAuthStore();
  const router = useRouter();

  const {
    syndicate,
    isLoading: isGamificationLoading,
  } = useGamification();

  const {
    upcomingSessions,
    studentSessions,
    isStudentSessionsLoading,
  } = useLiveClasses();

  const {
    enrollments,
    isLoading: isNexusLoading,
  } = useLearnerNexus();

  const {
    assignments,
    isLoading: isAssignmentsLoading,
  } = useAssignments();

  const {
    ongoingExams,
    startExam,
  } = useExams({
    excludeAttended: true,
  });

  const {
    results,
    certificates,
    isLoading: isResultsLoading,
  } = useResults();

  const [page] = useState(1);

  const isLoading =
    isGamificationLoading ||
    isStudentSessionsLoading ||
    isNexusLoading ||
    isResultsLoading ||
    isAssignmentsLoading;

  /* ============================================================
     TACTICAL SUBTITLE
  ============================================================ */

  const getTacticalSubtitle = () => {
    const level = syndicate?.level || 1;

    if (level > 10) {
      return 'Strategic Commander: Neural link optimized. Elite BATCH clearance authorized.';
    }

    if (level > 5) {
      return 'Tactical Officer: Synchronization active. Standard orbital protocols engaged.';
    }

    return 'Authorized access granted to institutional matrix. Tactical protocols are operational within your BATCH.';
  };

  /* ============================================================
     WEEK RANGE
  ============================================================ */

  const getWeekRange = () => {
    const now = new Date();

    const dayOfWeek = now.getDay();

    const startOfWeek = new Date(now);

    startOfWeek.setDate(
      now.getDate() -
        (dayOfWeek === 0 ? 6 : dayOfWeek - 1),
    );

    startOfWeek.setHours(
      0,
      0,
      0,
      0,
    );

    const endOfWeek = new Date(
      startOfWeek,
    );

    endOfWeek.setDate(
      startOfWeek.getDate() + 6,
    );

    endOfWeek.setHours(
      23,
      59,
      59,
      999,
    );

    return {
      startOfWeek,
      endOfWeek,
    };
  };

  const {
    startOfWeek,
    endOfWeek,
  } = getWeekRange();

  /* ============================================================
     WEEKLY SESSION MAPPING
  ============================================================ */

  const allSessions =
    studentSessions || [];

  const thisWeekSessions =
    allSessions.filter(
      (session: any) => {
        const date = new Date(
          session.scheduledAt,
        );

        return (
          date >= startOfWeek &&
          date <= endOfWeek
        );
      },
    );

  const mappedSchedules =
    thisWeekSessions.map(
      (session: any) => {
        const date = new Date(
          session.scheduledAt,
        );

        return {
          day: date.toLocaleDateString(
            'en-US',
            {
              weekday: 'long',
            },
          ),
          time: date.toLocaleTimeString(
            'en-US',
            {
              hour: '2-digit',
              minute: '2-digit',
              hour12: false,
            },
          ),
          courseTitle:
            session.title,
          batchName:
            session.batch?.name ||
            'Class Segment',
        };
      },
    );

  /* ============================================================
     EXAM LAUNCH
  ============================================================ */

  const handleExamLaunch = (
    examId: string,
  ) => {
    startExam.mutate(
      {
        id: examId,
      },
      {
        onSuccess: (data) => {
          router.push(
            `/courses/exams/${data.attemptId}`,
          );
        },
      },
    );
  };

  return (
    <div
      className="
        mx-auto
        w-full
        max-w-[1400px]
        overflow-x-hidden
        space-y-6
        pb-10
        animate-in
        fade-in
        slide-in-from-bottom-4
        duration-1000
        sm:space-y-8
        sm:pb-14
        md:space-y-10
        lg:space-y-12
        lg:pb-20
      "
    >
      {/* ========================================================
          HERO
      ======================================================== */}

      <AppDownloadPrompt />
      <MobileDashboardWelcome name={user?.fullName} level={syndicate?.level || 1} xp={syndicate?.totalXP || syndicate?.xp || 0} />
      {enrollments.length > 0 && (
        <section aria-label="Your batches" className="rounded-2xl border border-brand-500/20 bg-brand-500/5 p-4 sm:p-5">
          <h2 className="text-sm font-bold uppercase tracking-wide text-muted-foreground">Your batch</h2>
          <div className="mt-2 flex flex-wrap gap-2">
            {Array.from(new Set<string>(enrollments.map((item: any) => item.batch?.name).filter((name: unknown): name is string => typeof name === 'string' && name.trim().length > 0))).map((name: string) => (
              <span key={name} className="rounded-full bg-card px-3 py-1.5 text-sm font-semibold text-foreground shadow-sm">{name}</span>
            ))}
          </div>
        </section>
      )}

      <section
        className="
          hidden sm:block
          group
          relative
          overflow-hidden
          rounded-[1.25rem]
          border
          border-border dark:border-border/50
          bg-background
          p-1
          shadow-2xl
          sm:rounded-[1.75rem]
          sm:p-1.5
          md:rounded-[2.5rem]
          lg:rounded-[3.5rem]
        "
      >
        {/* Grid */}

        <div
          className="
            pointer-events-none
            absolute
            inset-0
            bg-[url('/grid.svg')]
            bg-center
            opacity-[0.07]
            [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))]
            sm:opacity-10
          "
        />

        {/* Brand glow */}

        <div
          className="
            pointer-events-none
            absolute
            right-0
            top-0
            h-48
            w-48
            -translate-y-1/4
            translate-x-1/4
            rounded-full
            bg-brand-500/10
            blur-[80px]
            animate-pulse
            sm:h-72
            sm:w-72
            sm:blur-[110px]
            md:h-[400px]
            md:w-[400px]
            md:blur-[130px]
            lg:h-[500px]
            lg:w-[500px]
            lg:blur-[140px]
          "
        />

        {/* Blue glow */}

        <div
          className="
            pointer-events-none
            absolute
            bottom-0
            left-0
            h-40
            w-40
            -translate-x-1/4
            translate-y-1/4
            rounded-full
            bg-blue-500/5
            blur-[70px]
            sm:h-64
            sm:w-64
            sm:blur-[100px]
            lg:h-[400px]
            lg:w-[400px]
            lg:blur-[120px]
          "
        />

        <div
          className="
            relative
            rounded-[1.15rem]
            border
            border-border dark:border-border/50
            bg-muted/50
            p-4
            backdrop-blur-xl
            sm:rounded-[1.5rem]
            sm:p-6
            md:rounded-[2rem]
            md:p-8
            lg:rounded-[3.4rem]
            lg:p-14
            lg:backdrop-blur-3xl
          "
        >
          <div
            className="
              grid
              grid-cols-1
              items-center
              gap-6
              lg:grid-cols-2
              lg:gap-12
            "
          >
            {/* ==================================================
                HERO LEFT
            ================================================== */}

            <div
              className="
                relative
                z-10
                min-w-0
                space-y-5
                sm:space-y-6
                md:space-y-7
                lg:space-y-8
              "
            >
              <div className="space-y-3 md:space-y-4">
                {/* Status */}

                <div className="flex min-w-0 items-center gap-2">
                  <div className="h-1.5 w-1.5 shrink-0 animate-ping rounded-full bg-brand-500 shadow-[0_0_10px_rgba(16,185,129,0.8)] sm:h-2 sm:w-2" />

                  <span
                    className="
                      truncate
                      text-[7px] max-sm:text-xs
                      font-black
                      uppercase
                      italic
                      tracking-[0.2em]
                      text-brand-700 dark:text-brand-500/80
                      sm:text-[8px]
                      sm:tracking-[0.3em]
                      md:text-[10px]
                      md:tracking-[0.5em]
                    "
                  >
                    Phone Number: Synchronized
                  </span>
                </div>

                {/* Name */}

                <div className="space-y-1">
                  <h1
                    className="
                      break-words
                      text-3xl
                      font-black
                      uppercase
                      italic
                      leading-[0.9]
                      tracking-tighter
                      sm:text-4xl
                      md:text-5xl
                      lg:text-7xl
                    "
                  >
                    <span className="bg-gradient-to-r from-brand-400 to-brand-600 bg-clip-text text-transparent drop-shadow-2xl">
                      {user?.fullName?.split(
                        ' ',
                      )[0] || 'STUDENT'}
                    </span>
                  </h1>
                </div>

                {/* Subtitle */}

                <p
                  className="
                    hidden
                    max-w-sm
                    text-[8px] max-sm:text-xs
                    font-bold
                    uppercase
                    italic
                    leading-relaxed
                    tracking-[0.08em]
                    text-muted-foreground
                    decoration-brand-500/20
                    underline
                    underline-offset-8
                    sm:block
                    sm:text-[9px]
                    md:text-[11px]
                    md:tracking-wider
                  "
                >
                  {getTacticalSubtitle()}
                </p>

                {/* Mobile subtitle */}

                <p
                  className="
                    max-w-xl
                    text-[8px] max-sm:text-xs
                    font-bold
                    uppercase
                    leading-[1.7]
                    tracking-[0.08em]
                    text-muted-foreground dark:text-muted-foreground/70
                    sm:hidden
                  "
                >
                  {getTacticalSubtitle()}
                </p>
              </div>

              {/* =================================================
                  HERO ACTIONS
              ================================================= */}

              <div
                className="
                  flex
                  flex-col
                  gap-2.5
                  pt-1
                  sm:flex-row
                  sm:items-center
                  sm:gap-3
                  md:gap-4
                  md:pt-3
                "
              >
                {/* Primary */}

                <Link
                  href="/courses"
                  className="w-full sm:w-auto"
                >
                  <Button
                    className="
                      h-11
                      w-full
                      rounded-xl
                      bg-foreground
                      px-4
                      text-[8px] max-sm:text-xs
                      font-black
                      uppercase
                      tracking-[0.12em]
                      text-background
                      shadow-xl
                      shadow-foreground/5
                      transition-all
                      duration-500
                      hover:bg-brand-500
                      hover:text-black
                      sm:h-12
                      sm:w-auto
                      sm:px-6
                      sm:text-[9px]
                      md:h-14
                      md:px-10
                      md:text-[10px]
                      md:tracking-[0.2em]
                      lg:rounded-2xl
                    "
                  >
                    Enter Study Matrix

                    <Rocket className="ml-1.5 h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  </Button>
                </Link>

                {/* Secondary actions */}

                <div className="grid grid-cols-2 gap-2.5 sm:flex sm:gap-3">
                  <Link
                    href="/courses/live"
                    className="min-w-0"
                  >
                    <Button
                      variant="outline"
                      className="
                        h-11
                        w-full
                        rounded-xl
                        border-border
                        bg-muted/50
                        px-3
                        text-[7px] max-sm:text-xs
                        font-black
                        uppercase
                        tracking-[0.1em]
                        text-foreground
                        hover:bg-muted
                        sm:h-12
                        sm:w-auto
                        sm:px-5
                        sm:text-[8px]
                        md:h-14
                        md:px-7
                        md:text-[10px]
                        md:tracking-[0.15em]
                        lg:rounded-2xl
                        xl:px-10
                      "
                    >
                      Live Academy
                    </Button>
                  </Link>

                  <Link
                    href="/courses/exams/routine"
                    className="min-w-0"
                  >
                    <Button
                      variant="outline"
                      className="
                        h-11
                        w-full
                        rounded-xl
                        border-blue-500/20
                        bg-blue-500/5
                        px-3
                        text-[7px] max-sm:text-xs
                        font-black
                        uppercase
                        tracking-[0.1em]
                        text-blue-700 dark:text-blue-500
                        hover:bg-blue-500/10
                        sm:h-12
                        sm:w-auto
                        sm:px-5
                        sm:text-[8px]
                        md:h-14
                        md:px-7
                        md:text-[10px]
                        md:tracking-[0.15em]
                        lg:rounded-2xl
                        xl:px-10
                      "
                    >
                      Admit & Routine
                    </Button>
                  </Link>
                </div>
              </div>
            </div>

            {/* ==================================================
                HERO STATS
            ================================================== */}

            <div className="relative grid grid-cols-2 gap-2.5 sm:grid-cols-2 sm:gap-3 md:gap-4">
              {/* Background */}

              <div
                className="
                  pointer-events-none
                  absolute
                  inset-0
                  hidden
                  rounded-full
                  bg-brand-500/5
                  blur-3xl
                  lg:block
                "
              />

              {/* IQ */}

              <div
                className="
                  relative
                  flex
                  min-h-[100px]
                  flex-col
                  items-center
                  justify-center
                  gap-1
                  rounded-[1.1rem]
                  border
                  border-border dark:border-border/50
                  bg-muted/30
                  p-3
                  transition-all
                  duration-500
                  hover:border-brand-500/30
                  sm:min-h-[120px]
                  sm:rounded-[1.5rem]
                  sm:p-5
                  md:min-h-[150px]
                  md:rounded-[2rem]
                  md:p-7
                  lg:min-h-[170px]
                  lg:rounded-[2.5rem]
                  lg:p-8
                "
              >
                <div className="absolute right-2 top-1.5 text-[6px] max-sm:text-xs font-black uppercase tracking-widest text-brand-700 dark:text-brand-500/40 sm:right-3 sm:top-2 sm:text-[7px] md:right-4 md:text-[8px]">
                  IQ Index
                </div>

                <span className="text-2xl font-black italic text-brand-700 dark:text-brand-500 drop-shadow-[0_0_15px_rgba(16,185,129,0.3)] sm:text-3xl md:text-4xl">
                  {syndicate?.level ||
                    1}
                </span>

                <span className="text-[6px] max-sm:text-xs font-black uppercase tracking-[0.12em] text-muted-foreground dark:text-white/40 sm:text-[7px] md:text-[8px] md:tracking-[0.2em]">
                  Intelligence
                </span>
              </div>

              {/* XP */}

              <div
                className="
                  relative
                  flex
                  min-h-[100px]
                  flex-col
                  items-center
                  justify-center
                  gap-1
                  rounded-[1.1rem]
                  border
                  border-border dark:border-border/50
                  bg-muted/30
                  p-3
                  transition-all
                  duration-500
                  hover:border-amber-500/30
                  sm:min-h-[120px]
                  sm:rounded-[1.5rem]
                  sm:p-5
                  md:min-h-[150px]
                  md:rounded-[2rem]
                  md:p-7
                  lg:min-h-[170px]
                  lg:rounded-[2.5rem]
                  lg:p-8
                "
              >
                <div className="absolute right-2 top-1.5 text-[6px] max-sm:text-xs font-black uppercase tracking-widest text-amber-700 dark:text-amber-500/40 sm:right-3 sm:top-2 sm:text-[7px] md:right-4 md:text-[8px]">
                  Cognitive
                </div>

                <span className="max-w-full truncate text-2xl font-black italic text-amber-700 dark:text-amber-500 drop-shadow-[0_0_15px_rgba(245,158,11,0.3)] sm:text-3xl md:text-4xl">
                  {syndicate?.totalXP ||
                    syndicate?.xp ||
                    0}
                </span>

                <span className="text-[6px] max-sm:text-xs font-black uppercase tracking-[0.12em] text-muted-foreground dark:text-white/40 sm:text-[7px] md:text-[8px] md:tracking-[0.2em]">
                  Neural XP
                </span>
              </div>

              {/* Rank */}

              <div
                className="
                  relative
                  flex
                  min-h-[100px]
                  flex-col
                  items-center
                  justify-center
                  gap-1
                  rounded-[1.1rem]
                  border
                  border-border dark:border-border/50
                  bg-muted/30
                  p-3
                  transition-all
                  duration-500
                  hover:border-blue-500/30
                  sm:min-h-[120px]
                  sm:rounded-[1.5rem]
                  sm:p-5
                  md:min-h-[150px]
                  md:rounded-[2rem]
                  md:p-7
                  lg:min-h-[170px]
                  lg:rounded-[2.5rem]
                  lg:p-8
                "
              >
                <div className="absolute right-2 top-1.5 text-[6px] max-sm:text-xs font-black uppercase tracking-widest text-blue-700 dark:text-blue-500/40 sm:right-3 sm:top-2 sm:text-[7px] md:right-4 md:text-[8px]">
                  Position
                </div>

                <span className="text-2xl font-black italic text-blue-700 dark:text-blue-500 drop-shadow-[0_0_15px_rgba(59,130,246,0.3)] sm:text-3xl md:text-4xl">
                  #{syndicate?.globalRank ||
                    'N/A'}
                </span>

                <span className="text-[6px] max-sm:text-xs font-black uppercase tracking-[0.12em] text-muted-foreground dark:text-white/40 sm:text-[7px] md:text-[8px] md:tracking-[0.2em]">
                  XP Rank
                </span>
              </div>

              {/* Badges */}

              <div
                className="
                  relative
                  flex
                  min-h-[100px]
                  flex-col
                  items-center
                  justify-center
                  gap-1
                  rounded-[1.1rem]
                  border
                  border-border dark:border-border/50
                  bg-muted/30
                  p-3
                  transition-all
                  duration-500
                  hover:border-purple-500/30
                  sm:min-h-[120px]
                  sm:rounded-[1.5rem]
                  sm:p-5
                  md:min-h-[150px]
                  md:rounded-[2rem]
                  md:p-7
                  lg:min-h-[170px]
                  lg:rounded-[2.5rem]
                  lg:p-8
                "
              >
                <div className="absolute right-2 top-1.5 text-[6px] max-sm:text-xs font-black uppercase tracking-widest text-purple-700 dark:text-purple-500/40 sm:right-3 sm:top-2 sm:text-[7px] md:right-4 md:text-[8px]">
                  Merit
                </div>

                <span className="text-2xl font-black italic text-purple-700 dark:text-purple-500 drop-shadow-[0_0_15px_rgba(168,85,247,0.3)] sm:text-3xl md:text-4xl">
                  {syndicate?.badges
                    ?.length || 0}
                </span>

                <span className="text-[6px] max-sm:text-xs font-black uppercase tracking-[0.12em] text-muted-foreground dark:text-white/40 sm:text-[7px] md:text-[8px] md:tracking-[0.2em]">
                  Badges
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section aria-label="Learning overview" className="grid grid-cols-3 gap-2 sm:gap-4">
        {[
          { label: 'Exams', value: ongoingExams.length, href: '/courses/exams', color: 'text-brand-700 dark:text-brand-500' },
          { label: 'Assignments', value: assignments.length, href: '/courses/assignments', color: 'text-blue-700 dark:text-blue-500' },
          { label: 'Courses', value: enrollments.length, href: '/courses', color: 'text-purple-700 dark:text-purple-500' },
        ].map((item) => (
          <Link key={item.href} href={item.href} className="min-w-0 rounded-2xl border border-border bg-card px-2 py-4 text-center transition-colors hover:bg-muted sm:p-5">
            <p className={cn('text-2xl font-bold sm:text-3xl', item.color)}>{isLoading ? '—' : item.value}</p>
            <p className="mt-1 break-words text-xs font-medium text-muted-foreground sm:text-sm">{item.label}</p>
          </Link>
        ))}
      </section>

      {/* ==========================================================
          MOBILE EXAMS
      ========================================================== */}

      {ongoingExams.length > 0 && (
        <div className="block lg:hidden">
          <NexusExamProtocol
            activeExams={ongoingExams.slice(
              0,
              5,
            )}
            results={results}
            onLaunch={handleExamLaunch}
          />
        </div>
      )}

      {/* ==========================================================
          MAIN BODY
      ========================================================== */}

      <div
        className="
          grid
          grid-cols-1
          gap-6
          md:gap-8
          lg:grid-cols-[minmax(0,1fr)_320px]
          xl:grid-cols-[minmax(0,1fr)_360px]
        "
      >
        {/* ========================================================
            LEFT MAIN
        ======================================================== */}

        <main
          className="
            min-w-0
            space-y-6
            sm:space-y-8
            md:space-y-10
          "
        >
          {/* ======================================================
              CURRENT OPERATION PULSE
          ====================================================== */}

          <section className="space-y-4 sm:space-y-6">
            <div className="flex items-center justify-between gap-3 px-1 sm:px-2">
              <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                <Target className="h-4 w-4 shrink-0 text-brand-700 dark:text-brand-500 sm:h-5 sm:w-5" />

                <h2
                  className="
                    truncate
                    text-sm
                    font-black
                    uppercase
                    italic
                    tracking-tighter
                    sm:text-base
                    md:text-lg
                  "
                >
                  Continue{' '}
                  <span className="text-brand-700 dark:text-brand-500">
                    learning
                  </span>
                </h2>
              </div>

              <Link
                href="/courses"
                className="
                  shrink-0
                  text-[7px] max-sm:text-xs
                  font-black
                  uppercase
                  tracking-widest
                  text-muted-foreground dark:text-muted-foreground/40 max-sm:text-muted-foreground
                  transition-colors
                  hover:text-brand-500
                  sm:text-[8px]
                  md:text-[10px]
                "
              >
                View courses
              </Link>
            </div>

            {!isLoading &&
            enrollments.length > 0 ? (
              <div
                className="
                  grid
                  grid-cols-1
                  gap-3
                  sm:grid-cols-2
                  sm:gap-4
                  xl:grid-cols-3
                  xl:gap-5
                "
              >
                {enrollments
                  .slice(0, 3)
                  .map(
                    (
                      enrollment: any,
                    ) => (
                      <Link
                        key={
                          enrollment._id
                        }
                        href={`/courses/watch/${
                          (
                            enrollment.batch as any
                          )?.course?._id
                        }`}
                        className="
                          group
                          relative
                          flex
                          min-h-[145px]
                          min-w-0
                          flex-col
                          justify-between
                          overflow-hidden
                          rounded-[1.25rem]
                          border
                          border-border dark:border-border/50
                          bg-card
                          p-4
                          shadow-xl
                          transition-all
                          hover:border-brand-500/40
                          sm:min-h-[160px]
                          sm:rounded-[1.75rem]
                          sm:p-5
                          md:min-h-[180px]
                          md:rounded-[2.25rem]
                          md:p-6
                        "
                      >
                        <div className="pointer-events-none absolute right-0 top-0 scale-150 p-8 opacity-0 transition-all group-hover:opacity-5">
                          <Rocket className="h-24 w-24 text-brand-700 dark:text-brand-500" />
                        </div>

                        <div className="relative z-10 min-w-0 space-y-4">
                          <div className="flex min-w-0 items-start justify-between gap-3">
                            <div className="min-w-0 flex-1">
                              <h4
                                className="
                                  line-clamp-2
                                  break-words
                                  text-[11px] max-sm:text-xs
                                  font-black
                                  uppercase
                                  leading-tight
                                  tracking-tight
                                  transition-colors
                                  group-hover:text-brand-400
                                  sm:text-xs
                                  md:text-sm
                                "
                              >
                                {
                                  (
                                    enrollment.batch as any
                                  )?.course
                                    ?.title
                                }
                              </h4>

                              <p
                                className="
                                  mt-1
                                  truncate
                                  text-[7px] max-sm:text-xs
                                  font-black
                                  uppercase
                                  italic
                                  tracking-widest
                                  text-muted-foreground dark:text-muted-foreground/20 max-sm:text-muted-foreground
                                  sm:text-[8px]
                                  md:text-[9px]
                                "
                              >
                                {
                                  (
                                    enrollment.batch as any
                                  )?.name
                                }
                              </p>
                            </div>

                            <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground dark:text-muted-foreground/50 transition-colors group-hover:text-brand-500" />
                          </div>

                          <div className="space-y-2">
                            <div className="flex items-center justify-between gap-3 text-[7px] max-sm:text-xs font-black uppercase tracking-widest sm:text-[8px] md:text-[9px]">
                              <span className="truncate text-muted-foreground dark:text-muted-foreground/30 max-sm:text-muted-foreground">
                                Curriculum Sync
                              </span>

                              <span className="shrink-0 text-brand-700 dark:text-brand-500">
                                {Math.min(
                                  100,
                                  enrollment.progressPercentage ||
                                    0,
                                )}
                                %
                              </span>
                            </div>

                            <Progress
                              value={Math.min(
                                100,
                                enrollment.progressPercentage ||
                                  0,
                              )}
                              className="h-1 bg-muted/50"
                            />
                          </div>
                        </div>
                      </Link>
                    ),
                  )}
              </div>
            ) : (
              <NexusResumeEngine
                enrollments={
                  enrollments
                }
                isLoading={
                  isLoading
                }
              />
            )}
          </section>

          {/* ======================================================
              SESSIONS + ASSIGNMENTS
          ====================================================== */}

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6 lg:gap-8">
            {/* Upcoming */}

            <section
              className="
                min-w-0
                space-y-5
                overflow-hidden
                rounded-[1.25rem]
                border
                border-border dark:border-border/50
                bg-muted/30
                p-4
                sm:space-y-6
                sm:rounded-[1.75rem]
                sm:p-5
                md:rounded-[2.25rem]
                md:p-7
                lg:rounded-[3rem]
                lg:p-8
              "
            >
              <NexusUpcomingSessions
                sessions={
                  upcomingSessions
                }
                isLoading={
                  isLoading
                }
              />
            </section>

            {/* Assignments */}

            <section
              className="
                min-w-0
                space-y-5
                overflow-hidden
                rounded-[1.25rem]
                border
                border-border dark:border-border/50
                bg-muted/30
                p-4
                sm:space-y-6
                sm:rounded-[1.75rem]
                sm:p-5
                md:rounded-[2.25rem]
                md:p-7
                lg:rounded-[3rem]
                lg:p-8
              "
            >
              <div className="flex items-center justify-between">
                <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-blue-500/20 bg-blue-500/10 sm:h-9 sm:w-9 sm:rounded-xl">
                    <FileText className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400 sm:h-4 sm:w-4" />
                  </div>

                  <h3
                    className="
                      truncate
                      text-[10px] max-sm:text-xs
                      font-black
                      uppercase
                      italic
                      tracking-[0.12em]
                      sm:text-xs
                      sm:tracking-[0.15em]
                      md:text-sm
                      md:tracking-[0.2em]
                    "
                  >
                    Your{' '}
                    <span className="text-blue-700 dark:text-blue-400">
                      assignments
                    </span>
                  </h3>
                </div>
              </div>

              <div className="space-y-2.5 sm:space-y-3">
                {assignments.length >
                0 ? (
                  assignments
                    .slice(0, 3)
                    .map(
                      (assignment: any) => (
                        <div
                          key={
                            assignment._id
                          }
                          className="
                            flex
                            min-w-0
                            items-center
                            justify-between
                            gap-2
                            rounded-xl
                            border
                            border-border dark:border-border/50
                            bg-muted/50
                            p-3
                            transition-all
                            hover:border-blue-500/30
                            sm:rounded-2xl
                            sm:p-4
                          "
                        >
                          <div className="min-w-0 flex-1">
                            <span
                              className="
                                block
                                truncate
                                text-[8px] max-sm:text-xs
                                font-black
                                uppercase
                                tracking-tight
                                sm:text-[9px]
                                md:text-[10px]
                              "
                            >
                              {
                                assignment.title
                              }
                            </span>

                            <span
                              className="
                                mt-0.5
                                block
                                text-[6px] max-sm:text-xs
                                font-black
                                uppercase
                                text-muted-foreground dark:text-muted-foreground/40 max-sm:text-muted-foreground
                                sm:text-[7px]
                                md:text-[8px]
                              "
                            >
                              DUE:{' '}
                              {new Date(
                                assignment.dueDate,
                              ).toLocaleDateString()}
                            </span>
                          </div>

                          <Button
                            type="button"
                            className="
                              h-7 max-sm:h-11
                              shrink-0
                              rounded-md
                              bg-blue-500
                              px-2
                              text-[6px] max-sm:text-xs
                              font-black
                              uppercase
                              tracking-widest
                              text-white
                              hover:bg-blue-600
                              sm:h-8
                              sm:rounded-lg
                              sm:px-3
                              sm:text-[7px]
                              md:text-[8px]
                            "
                          >
                            Deploy
                          </Button>
                        </div>
                      ),
                    )
                ) : (
                  <div
                    className="
                      flex
                      h-20
                      flex-col
                      items-center
                      justify-center
                      text-center
                      text-[7px] max-sm:text-xs
                      font-black
                      uppercase
                      italic
                      tracking-widest
                      text-muted-foreground dark:text-muted-foreground/20 max-sm:text-muted-foreground
                      sm:h-24
                      sm:text-[8px]
                      md:text-[9px]
                    "
                  >
                    No assignments yet.
                  </div>
                )}
              </div>
            </section>
          </div>

          {/* ======================================================
              ACHIEVEMENTS
          ====================================================== */}

          <div className="min-w-0">
            <NexusAchievementVault
              badges={
                syndicate?.badges || []
              }
              achievements={
                certificates
              }
              isLoading={
                isLoading
              }
            />
          </div>
        </main>

        {/* ========================================================
            RIGHT SIDEBAR
        ======================================================== */}

        <aside
          className="
            min-w-0
            space-y-5
            md:space-y-6
            lg:space-y-8
          "
        >
          {/* ======================================================
              DESKTOP EXAM PROTOCOL
          ====================================================== */}

          <div
            className={cn(
              ongoingExams.length >
                0
                ? 'hidden lg:block'
                : 'block',
            )}
          >
            <NexusExamProtocol
              activeExams={ongoingExams.slice(
                0,
                5,
              )}
              results={results}
              onLaunch={
                handleExamLaunch
              }
            />
          </div>

          {/* ======================================================
              WEEKLY TIMELINE
          ====================================================== */}

          <section
            className="
              relative
              min-w-0
              overflow-hidden
              rounded-[1.25rem]
              border
              border-border dark:border-border/50
              bg-muted/30
              p-4
              sm:rounded-[1.75rem]
              sm:p-5
              md:rounded-[2.25rem]
              md:p-7
              lg:rounded-[3rem]
              lg:p-8
            "
          >
            <div className="mb-5 flex items-center gap-2 sm:mb-6 sm:gap-3 md:mb-8">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-orange-500/20 bg-orange-500/10 sm:h-9 sm:w-9 sm:rounded-xl">
                <History className="h-3.5 w-3.5 text-orange-700 dark:text-orange-500 sm:h-4 sm:w-4" />
              </div>

              <h3
                className="
                  truncate
                  text-[10px] max-sm:text-xs
                  font-black
                  uppercase
                  italic
                  tracking-[0.12em]
                  sm:text-xs
                  sm:tracking-[0.15em]
                  md:text-sm
                  md:tracking-[0.2em]
                "
              >
                Weekly{' '}
                <span className="text-orange-700 dark:text-orange-500">
                  schedule
                </span>
              </h3>
            </div>

            <div className="min-w-0 overflow-hidden">
              <NexusWeeklyTimeline
                schedules={
                  mappedSchedules
                }
              />
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
