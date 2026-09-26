'use client';

import { useState } from 'react';

import { useGamification } from '@/hooks/api/use-gamification';

import {
  Trophy,
  Crown,
  Flame,
  Activity,
  Star,
  ShieldAlert,
  Zap,
  User,
} from 'lucide-react';

import { cn } from '@/lib/utils';
import { MatrixPagination } from '@/components/shared/matrix-pagination';
import { Skeleton } from '@/components/ui/skeleton';

export default function SyndicateLeaderboardPage() {
  const [page, setPage] = useState(1);

  const {
    leaderboard,
    pagination,
    syndicate,
    isLoading,
  } = useGamification({
    page,
    limit: 5,
  });

  return (
    <div
      className="
        w-full
        overflow-x-hidden
        space-y-6
        pb-10
        animate-in
        fade-in
        duration-1000
        sm:space-y-8
        sm:pb-14
        lg:space-y-12
        lg:pb-20
      "
    >
      {/* ==========================================================
          SYNDICATE HEADER
      ========================================================== */}

      <section
        className="
          relative
          overflow-hidden
          rounded-[1.5rem]
          border
          border-border/50
          bg-background
          p-5
          shadow-2xl
          sm:rounded-[2rem]
          sm:p-7
          md:rounded-[2.5rem]
          md:p-9
          lg:rounded-[4rem]
          lg:p-14
        "
      >
        {/* Background glow */}

        <div className="pointer-events-none absolute inset-0 opacity-15 sm:opacity-20">
          <div
            className="
              absolute
              right-0
              top-0
              h-48
              w-48
              translate-x-1/4
              -translate-y-1/4
              rounded-full
              bg-blue-600
              blur-[80px]
              sm:h-[350px]
              sm:w-[350px]
              sm:blur-[110px]
              lg:h-[500px]
              lg:w-[500px]
              lg:blur-[140px]
            "
          />

          <div
            className="
              absolute
              bottom-0
              left-0
              h-40
              w-40
              -translate-x-1/4
              translate-y-1/4
              rounded-full
              bg-brand-500
              blur-[70px]
              sm:h-[280px]
              sm:w-[280px]
              sm:blur-[100px]
              lg:h-[400px]
              lg:w-[400px]
              lg:blur-[120px]
            "
          />
        </div>

        <div
          className="
            relative
            z-10
            mx-auto
            flex
            max-w-3xl
            flex-col
            items-center
            gap-4
            text-center
            sm:gap-5
            md:gap-6
          "
        >
          {/* Status */}

          <div className="flex items-center gap-2">
            <div className="h-1.5 w-1.5 animate-ping rounded-full bg-blue-500 sm:h-2 sm:w-2" />

            <span
              className="
                text-[7px]
                font-black
                uppercase
                italic
                tracking-[0.3em]
                text-blue-500/60
                sm:text-[8px]
                sm:tracking-[0.45em]
                md:text-[10px]
                md:tracking-[0.6em]
              "
            >
              Global Sync Active
            </span>
          </div>

          {/* Crown */}

          <div
            className="
              flex
              h-16
              w-16
              items-center
              justify-center
              rounded-[1.25rem]
              border
              border-border
              bg-gradient-to-br
              from-blue-500/20
              to-brand-500/20
              shadow-[0_0_40px_rgba(59,130,246,0.18)]
              sm:h-20
              sm:w-20
              sm:rounded-[1.5rem]
              md:h-24
              md:w-24
              md:rounded-[2rem]
            "
          >
            <Crown
              className="
                h-7
                w-7
                text-foreground
                drop-shadow-[0_0_15px_rgba(255,255,255,0.5)]
                sm:h-8
                sm:w-8
                md:h-10
                md:w-10
              "
            />
          </div>

          {/* Heading */}

          <h1
            className="
              text-3xl
              font-black
              uppercase
              italic
              leading-[0.95]
              tracking-tighter
              text-foreground
              sm:text-4xl
              md:text-5xl
              lg:text-7xl
            "
          >
            The{' '}
            <span className="bg-gradient-to-r from-blue-400 to-brand-400 bg-clip-text text-transparent">
              Syndicate
            </span>
          </h1>

          {/* Description */}

          <p
            className="
              max-w-xl
              text-[8px]
              font-bold
              uppercase
              leading-[1.8]
              tracking-[0.15em]
              text-muted-foreground
              sm:text-[9px]
              sm:tracking-[0.18em]
              md:text-[10px]
              md:tracking-[0.2em]
              lg:text-xs
            "
          >
            The official institutional LIST.
            Synchronize your cognitive signature
            and climb the ranks. Only the elite
            survive the matrix.
          </p>
        </div>
      </section>

      {/* ==========================================================
          MAIN GRID
      ========================================================== */}

      <div
        className="
          grid
          min-w-0
          grid-cols-1
          gap-6
          lg:grid-cols-12
          lg:gap-8
        "
      >
        {/* ========================================================
            LEADERBOARD
        ======================================================== */}

        <section className="min-w-0 lg:col-span-8">
          {/* Section title */}

          <div
            className="
              mb-4
              flex
              items-center
              justify-between
              gap-3
              px-1
              sm:px-3
              md:px-4
            "
          >
            <h3
              className="
                min-w-0
                truncate
                text-[9px]
                font-black
                uppercase
                tracking-[0.25em]
                text-white/50
                sm:text-[10px]
                sm:tracking-[0.35em]
                md:text-xs
                md:tracking-[0.4em]
              "
            >
              XP Activity Leaderboard
            </h3>

            <span
              className="
                shrink-0
                text-[8px]
                font-bold
                uppercase
                tracking-widest
                text-brand-400
                sm:text-[9px]
                md:text-[10px]
              "
            >
              {leaderboard?.length || 0} STUDENT
            </span>
          </div>

          {/* Leaderboard entries */}

          <div className="space-y-3 sm:space-y-4">
            {isLoading ? (
              Array(5)
                .fill(0)
                .map((_, index) => (
                  <div
                    key={index}
                    className="
                      h-28
                      w-full
                      animate-pulse
                      rounded-[1.5rem]
                      border
                      border-border/50
                      bg-muted/50
                      sm:h-24
                      sm:rounded-[2rem]
                    "
                  />
                ))
            ) : leaderboard?.length > 0 ? (
              leaderboard.map(
                (entry: any, index: number) => {
                  const isMe =
                    syndicate &&
                    entry._id === syndicate._id;

                  const isTop3 =
                    entry.rank <= 3;

                  return (
                    <div
                      key={
                        entry._id || index
                      }
                      className={cn(
                        `
                          group
                          relative
                          w-full
                          overflow-hidden
                          rounded-[1.5rem]
                          border
                          p-4
                          transition-all
                          duration-300
                          sm:rounded-[2rem]
                          sm:p-5
                          md:p-6
                        `,
                        isMe
                          ? `
                            border-blue-500/30
                            bg-blue-600/10
                            hover:border-blue-500/50
                          `
                          : isTop3
                            ? `
                              border-brand-500/20
                              bg-brand-500/5
                              hover:bg-brand-500/10
                            `
                            : `
                              border-border/50
                              bg-muted/50
                              hover:bg-muted
                            `,
                      )}
                    >
                      {/* ==========================================
                          BACKGROUND GLOW
                      ========================================== */}

                      {isTop3 && (
                        <div
                          className="
                            pointer-events-none
                            absolute
                            right-0
                            top-1/2
                            h-40
                            w-40
                            -translate-y-1/2
                            translate-x-1/4
                            rounded-full
                            bg-brand-500/10
                            blur-3xl
                            sm:h-56
                            sm:w-56
                          "
                        />
                      )}

                      {isMe && (
                        <div
                          className="
                            pointer-events-none
                            absolute
                            right-0
                            top-1/2
                            h-40
                            w-40
                            -translate-y-1/2
                            translate-x-1/4
                            rounded-full
                            bg-blue-500/10
                            blur-3xl
                            sm:h-56
                            sm:w-56
                          "
                        />
                      )}

                      {/* ==========================================
                          MAIN ENTRY ROW
                      ========================================== */}

                      <div
                        className="
                          relative
                          z-10
                          flex
                          min-w-0
                          items-start
                          gap-3
                          sm:items-center
                          sm:gap-4
                          md:gap-6
                        "
                      >
                        {/* Rank */}

                        <div
                          className={cn(
                            `
                              flex
                              h-11
                              w-11
                              shrink-0
                              items-center
                              justify-center
                              rounded-xl
                              font-black
                              italic
                              text-sm
                              shadow-inner
                              sm:h-12
                              sm:w-12
                              sm:rounded-2xl
                              sm:text-base
                              md:h-14
                              md:w-14
                              md:text-2xl
                            `,
                            isTop3
                              ? `
                                bg-gradient-to-br
                                from-brand-400
                                to-brand-600
                                text-black
                                shadow-brand-500/50
                              `
                              : `
                                bg-muted/50
                                text-muted-foreground/50
                              `,
                          )}
                        >
                          #{entry.rank}
                        </div>

                        {/* Avatar */}

                        <div
                          className="
                            h-11
                            w-11
                            shrink-0
                            overflow-hidden
                            rounded-xl
                            border
                            border-black/10
                            bg-background/20
                            sm:h-12
                            sm:w-12
                            sm:rounded-2xl
                            md:h-14
                            md:w-14
                          "
                        >
                          {entry.student?.user?.avatarUrl ? (
                            <img
                              src={
                                entry.student
                                  .user
                                  .avatarUrl
                              }
                              alt={
                                entry.student
                                  ?.user
                                  ?.fullName ||
                                'Student avatar'
                              }
                              className="
                                h-full
                                w-full
                                object-cover
                              "
                            />
                          ) : (
                            <div
                              className="
                                flex
                                h-full
                                w-full
                                items-center
                                justify-center
                                opacity-50
                              "
                            >
                              <User className="h-5 w-5 sm:h-6 sm:w-6" />
                            </div>
                          )}
                        </div>

                        {/* Student details */}

                        <div className="min-w-0 flex-1">
                          {/* Student name */}

                          <div className="flex min-w-0 items-center gap-2">
                            <h4
                              className={cn(
                                `
                                  min-w-0
                                  truncate
                                  text-sm
                                  font-black
                                  uppercase
                                  tracking-wider
                                  sm:text-base
                                  md:text-lg
                                  md:tracking-widest
                                `,
                                isMe
                                  ? 'text-blue-400'
                                  : 'text-white/90',
                              )}
                            >
                              {entry.student
                                ?.user
                                ?.fullName ||
                                'Unknown Operator'}
                            </h4>

                            {isMe && (
                              <span
                                className="
                                  shrink-0
                                  rounded-full
                                  border
                                  border-blue-500/30
                                  bg-blue-500/20
                                  px-1.5
                                  py-0.5
                                  text-[6px]
                                  font-black
                                  text-blue-400
                                  sm:px-2
                                  sm:text-[7px]
                                  md:text-[9px]
                                "
                              >
                                YOU
                              </span>
                            )}
                          </div>

                          {/* Stats */}

                          <div
                            className="
                              mt-1.5
                              flex
                              flex-wrap
                              items-center
                              gap-x-2
                              gap-y-1
                              text-muted-foreground
                              sm:gap-x-3
                              md:gap-4
                            "
                          >
                            {entry.student
                              ?.batch?.name && (
                              <>
                                <span
                                  className="
                                    max-w-full
                                    truncate
                                    text-[7px]
                                    font-black
                                    uppercase
                                    tracking-wider
                                    sm:text-[8px]
                                    md:text-[10px]
                                    md:tracking-widest
                                  "
                                >
                                  Batch:{' '}
                                  {
                                    entry
                                      .student
                                      .batch
                                      .name
                                  }
                                </span>

                                <span className="hidden h-1 w-1 rounded-full bg-muted sm:block" />
                              </>
                            )}

                            <span
                              className={cn(
                                `
                                  flex
                                  items-center
                                  gap-1
                                  text-[7px]
                                  font-black
                                  uppercase
                                  tracking-wider
                                  sm:text-[8px]
                                  md:text-[10px]
                                  md:tracking-widest
                                `,
                                isTop3 &&
                                  'text-brand-400/80',
                              )}
                            >
                              <Activity
                                className="
                                  h-2.5
                                  w-2.5
                                  sm:h-3
                                  sm:w-3
                                  md:h-3.5
                                  md:w-3.5
                                "
                              />

                              {entry.xp || 0} PTS
                            </span>

                            <span className="hidden h-1 w-1 rounded-full bg-muted sm:block" />

                            <span
                              className="
                                flex
                                items-center
                                gap-1
                                text-[7px]
                                font-black
                                uppercase
                                tracking-wider
                                sm:text-[8px]
                                md:text-[10px]
                                md:tracking-widest
                              "
                            >
                              <Star className="h-2.5 w-2.5 sm:h-3 sm:w-3" />

                              Tier{' '}
                              {entry.tier ||
                                'Novice'}
                            </span>

                            <span className="hidden h-1 w-1 rounded-full bg-muted md:block" />

                            <span
                              className="
                                flex
                                items-center
                                gap-1
                                text-[7px]
                                font-black
                                uppercase
                                tracking-wider
                                sm:text-[8px]
                                md:text-[10px]
                                md:tracking-widest
                              "
                            >
                              <Trophy className="h-2.5 w-2.5 sm:h-3 sm:w-3" />

                              {entry.badges
                                ?.length || 0}{' '}
                              Badges
                            </span>
                          </div>
                        </div>

                        {/* ========================================
                            DESKTOP RIGHT DECORATION
                        ======================================== */}

                        <div
                          className="
                            hidden
                            shrink-0
                            items-center
                            gap-2
                            sm:flex
                            sm:gap-3
                          "
                        >
                          {entry.currentStreak >
                            0 && (
                            <div
                              className="
                                flex
                                items-center
                                gap-1.5
                                rounded-xl
                                border
                                border-orange-500/20
                                bg-orange-500/10
                                px-2.5
                                py-1.5
                                text-orange-500
                                md:px-3
                              "
                            >
                              <Flame className="h-3.5 w-3.5 md:h-4 md:w-4" />

                              <span className="text-[8px] font-black md:text-[10px]">
                                {
                                  entry.currentStreak
                                }{' '}
                                Day
                              </span>
                            </div>
                          )}

                          {isTop3 && (
                            <div
                              className="
                                flex
                                h-10
                                w-10
                                items-center
                                justify-center
                                rounded-xl
                                bg-brand-500/20
                                md:h-12
                                md:w-12
                              "
                            >
                              <Crown className="h-5 w-5 text-brand-400 md:h-6 md:w-6" />
                            </div>
                          )}
                        </div>
                      </div>

                      {/* ==========================================
                          MOBILE STREAK / CROWN
                      ========================================== */}

                      <div
                        className="
                          relative
                          z-10
                          mt-3
                          flex
                          items-center
                          justify-between
                          gap-2
                          sm:hidden
                        "
                      >
                        <div>
                          {entry.currentStreak >
                            0 && (
                            <div
                              className="
                                inline-flex
                                items-center
                                gap-1.5
                                rounded-lg
                                border
                                border-orange-500/20
                                bg-orange-500/10
                                px-2
                                py-1
                                text-orange-500
                              "
                            >
                              <Flame className="h-3 w-3" />

                              <span className="text-[7px] font-black">
                                {
                                  entry.currentStreak
                                }{' '}
                                DAY STREAK
                              </span>
                            </div>
                          )}
                        </div>

                        {isTop3 && (
                          <div
                            className="
                              flex
                              h-8
                              w-8
                              items-center
                              justify-center
                              rounded-lg
                              bg-brand-500/20
                            "
                          >
                            <Crown className="h-4 w-4 text-brand-400" />
                          </div>
                        )}
                      </div>
                    </div>
                  );
                },
              )
            ) : (
              /* ================================================
                 EMPTY LEADERBOARD
              ================================================ */

              <div
                className="
                  flex
                  min-h-48
                  flex-col
                  items-center
                  justify-center
                  rounded-[1.5rem]
                  border
                  border-border/50
                  bg-muted/30
                  px-5
                  text-center
                  sm:rounded-[2rem]
                "
              >
                <Trophy className="mb-4 h-8 w-8 text-muted-foreground/20 sm:h-10 sm:w-10" />

                <p
                  className="
                    text-[8px]
                    font-black
                    uppercase
                    tracking-[0.25em]
                    text-muted-foreground/40
                    sm:text-[9px]
                    md:text-[10px]
                  "
                >
                  No students found in the syndicate.
                </p>
              </div>
            )}
          </div>

          {/* Pagination */}

          {!isLoading &&
            pagination &&
            pagination.totalPages > 1 && (
              <div className="pt-6 sm:pt-8 md:pt-10">
                <MatrixPagination
                  page={pagination.page}
                  totalPages={
                    pagination.totalPages
                  }
                  total={pagination.total}
                  onPageChange={setPage}
                  label="STUDENT"
                />
              </div>
            )}
        </section>

        {/* ========================================================
            PERSONAL STATUS SIDEBAR
        ======================================================== */}

        <aside
          className="
            min-w-0
            space-y-5
            lg:col-span-4
            lg:space-y-6
          "
        >
          {/* Heading */}

          <div className="flex items-center justify-between px-1 sm:px-4">
            <h3
              className="
                text-[9px]
                font-black
                uppercase
                tracking-[0.3em]
                text-white/50
                sm:text-[10px]
                md:text-xs
                md:tracking-[0.4em]
              "
            >
              Your Status
            </h3>
          </div>

          {/* ================================================
              PERSONAL SYNDICATE CARD
          ================================================ */}

          {isLoading ? (
            <Skeleton
              className="
                h-64
                rounded-[1.5rem]
                bg-muted/50
                sm:rounded-[2rem]
                lg:rounded-[3rem]
              "
            />
          ) : syndicate ? (
            <div
              className="
                relative
                overflow-hidden
                rounded-[1.5rem]
                border
                border-blue-500/20
                bg-blue-600/5
                p-5
                text-center
                shadow-2xl
                sm:rounded-[2rem]
                sm:p-7
                md:p-8
                lg:rounded-[3rem]
              "
            >
              {/* Glow */}

              <div
                className="
                  pointer-events-none
                  absolute
                  right-0
                  top-0
                  h-40
                  w-40
                  -translate-y-1/4
                  translate-x-1/4
                  rounded-full
                  bg-blue-500/10
                  blur-3xl
                  sm:h-56
                  sm:w-56
                "
              />

              {/* Rank */}

              <div
                className="
                  relative
                  z-10
                  mx-auto
                  mb-4
                  flex
                  h-16
                  w-16
                  items-center
                  justify-center
                  rounded-[1.25rem]
                  bg-gradient-to-br
                  from-blue-400
                  to-blue-600
                  shadow-xl
                  shadow-blue-500/30
                  sm:mb-5
                  sm:h-20
                  sm:w-20
                  sm:rounded-[1.5rem]
                  md:mb-6
                  md:rounded-[2rem]
                "
              >
                <span className="text-2xl font-black italic text-black sm:text-3xl">
                  #{syndicate.globalRank || '--'}
                </span>
              </div>

              {/* Tier */}

              <h3
                className="
                  relative
                  z-10
                  mb-1.5
                  text-xl
                  font-black
                  uppercase
                  italic
                  tracking-tight
                  text-foreground
                  sm:text-2xl
                "
              >
                {syndicate.tier ||
                  'Novice'}
              </h3>

              {/* Stats */}

              <div
                className="
                  relative
                  z-10
                  mb-5
                  grid
                  grid-cols-3
                  divide-x
                  divide-border
                  rounded-2xl
                  border
                  border-border/50
                  bg-background/40
                  py-3
                  sm:mb-6
                  sm:py-4
                "
              >
                <div className="space-y-1">
                  <span
                    className="
                      block
                      text-[7px]
                      font-black
                      uppercase
                      tracking-widest
                      text-muted-foreground/50
                      sm:text-[8px]
                      md:text-[9px]
                    "
                  >
                    Total XP
                  </span>

                  <p className="text-sm font-black text-blue-400 sm:text-base md:text-lg">
                    {syndicate.xp || 0}
                  </p>
                </div>

                <div className="space-y-1">
                  <span
                    className="
                      block
                      text-[7px]
                      font-black
                      uppercase
                      tracking-widest
                      text-muted-foreground/50
                      sm:text-[8px]
                      md:text-[9px]
                    "
                  >
                    Level
                  </span>

                  <p className="text-sm font-black text-foreground sm:text-base md:text-lg">
                    {syndicate.level || 1}
                  </p>
                </div>

                <div className="space-y-1">
                  <span
                    className="
                      block
                      text-[7px]
                      font-black
                      uppercase
                      tracking-widest
                      text-muted-foreground/50
                      sm:text-[8px]
                      md:text-[9px]
                    "
                  >
                    Streak
                  </span>

                  <p className="text-sm font-black text-orange-500 sm:text-base md:text-lg">
                    {syndicate.currentStreak ||
                      0}
                  </p>
                </div>
              </div>

              {/* Description */}

              <p
                className="
                  relative
                  z-10
                  text-[8px]
                  font-bold
                  uppercase
                  leading-[1.8]
                  tracking-[0.15em]
                  text-blue-400/80
                  sm:text-[9px]
                  sm:tracking-[0.18em]
                  md:text-[10px]
                  md:tracking-[0.2em]
                "
              >
                Maintain your operational
                streak by logging in daily
                to accelerate your standing.
              </p>
            </div>
          ) : (
            /* ================================================
               NOT SYNCHRONIZED
            ================================================ */

            <div
              className="
                flex
                flex-col
                items-center
                rounded-[1.5rem]
                border
                border-red-500/20
                bg-red-500/5
                p-6
                text-center
                sm:rounded-[2rem]
                sm:p-8
                lg:rounded-[3rem]
              "
            >
              <ShieldAlert
                className="
                  mb-4
                  h-9
                  w-9
                  text-red-500
                  opacity-50
                  sm:h-10
                  sm:w-10
                "
              />

              <span
                className="
                  text-[8px]
                  font-black
                  uppercase
                  tracking-widest
                  text-red-400
                  sm:text-[10px]
                "
              >
                Profile Not Synchronized
              </span>
            </div>
          )}

          {/* ==================================================
              XP MECHANISMS
          ================================================== */}

          <div
            className="
              rounded-[1.5rem]
              border
              border-border/50
              bg-muted/30
              p-5
              sm:rounded-[2rem]
              sm:p-7
              md:p-8
              lg:rounded-[2.5rem]
            "
          >
            <div className="flex items-start gap-3 sm:gap-5">
              {/* Icon */}

              <div
                className="
                  flex
                  h-9
                  w-9
                  shrink-0
                  items-center
                  justify-center
                  rounded-xl
                  bg-muted/50
                  sm:h-10
                  sm:w-10
                "
              >
                <Zap className="h-4 w-4 text-yellow-500" />
              </div>

              {/* Content */}

              <div className="min-w-0 flex-1 space-y-3">
                <span
                  className="
                    text-[9px]
                    font-black
                    uppercase
                    tracking-[0.2em]
                    text-muted-foreground
                    sm:text-[10px]
                    sm:tracking-widest
                  "
                >
                  XP Mechanisms
                </span>

                <div className="space-y-2">
                  {[
                    ['Daily Login', '+5 XP'],
                    [
                      'Lesson Completion',
                      '+10 XP',
                    ],
                    [
                      'Doubt Resolution',
                      '+15 XP',
                    ],
                    [
                      'Assignment Submission',
                      '+20 XP',
                    ],
                    [
                      'Exam Passed',
                      '+50 XP',
                    ],
                  ].map(
                    ([label, xp]) => (
                      <div
                        key={label}
                        className="
                          flex
                          items-center
                          justify-between
                          gap-3
                          border-b
                          border-border/30
                          pb-1.5
                          last:border-0
                          last:pb-0
                        "
                      >
                        <span
                          className="
                            min-w-0
                            truncate
                            text-[7px]
                            font-bold
                            uppercase
                            tracking-wider
                            text-muted-foreground
                            sm:text-[8px]
                            md:text-[9px]
                            md:tracking-widest
                          "
                        >
                          {label}
                        </span>

                        <span
                          className="
                            shrink-0
                            text-[7px]
                            font-black
                            text-brand-400
                            sm:text-[8px]
                            md:text-[9px]
                          "
                        >
                          {xp}
                        </span>
                      </div>
                    ),
                  )}
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
