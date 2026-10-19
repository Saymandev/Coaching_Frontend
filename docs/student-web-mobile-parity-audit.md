# Student website / mobile app parity — 19 October 2026

Source audit of Coaching_Frontend student routes and Student_App authenticated
routes. A route/component proves implementation presence, not production success.
The mobile app's preview screens are excluded from real feature coverage.

## Immediate website issue

Exam history placed an unshrinkable long Practice label next to a shrinkable score
in one mobile flex row. The shell's overflow-wrap:anywhere and larger mobile text
caused negative/decimal scores to wrap vertically. The fix keeps the score badge
and its numbers unbroken, lets actions wrap, puts Practice on a full-width mobile
row, hides the redundant mobile chevron, and prevents the exam icon shrinking.
Desktop actions retain a horizontal layout when space permits. TypeScript/diff
checks pass; authenticated mobile visual validation remains pending.

## Feature comparison

| Feature | Website source | Mobile source / gap |
|---|---|---|
| Login, password recovery, session restore | Existing auth flows | Implemented; native lifecycle/device verification pending |
| Home / enrolled courses | Dashboard and courses | Real authenticated account.tsx and student-courses.tsx; sample (tabs) Home is preview-only |
| Lessons / video / notes / resume | course-player.tsx | lesson/[id].tsx and learning/[id].tsx implemented; actual Android playback, fullscreen, interruptions and notes still need QA |
| Exam list / attempt | courses/exams, exam cockpit | student-exams.tsx and exam-attempt.tsx implemented; device recovery, reconnect, deadline and submission checks remain release gates |
| Practice | Practice setup and attempt | student-practice.tsx and features/practice implemented; needs device and supported-format parity verification |
| Result score / answers | Exams/result pages | student-results.tsx and results/solutions-view.tsx implemented |
| Fresh academic rank / batch rank / highest | academic-leaderboard, result standing | No real authenticated rankings route; rankings.tsx is preview-only sample data. rank parser exists but is not wired into real result UI |
| XP / badges / certificates | syndicate and achievements | No authenticated equivalent of those screens; sample rank must not be mistaken for real standings |
| Results PDF download / sharing | Website result export | No corresponding native result PDF/share flow found |
| Profile / OMR guard / academics / password | Profile and protection settings | Implemented in student-profile.tsx; app avatar upload missing |
| Theme toggle | Shared website navbar | Mobile theme.ts is a fixed light palette; no runtime dark-theme preference found |
| Notification inbox | notifications page | updates.tsx supports inbox/read actions; native push registration/deep-link delivery not implemented in scanned source |
| Payments / invoices | dashboard/payments | No authenticated mobile payments/invoice screen found |
| Course exploration / purchase request | explore and purchase dialog | Mobile real course list covers enrollments; no corresponding real exploration/purchase request flow found |
| Assignments / submission | courses/assignments and submission modal | No authenticated mobile assignment screen found |
| Issues / doubts / replies | courses/doubts and player tabs | No authenticated mobile doubt feed/reply/attachment flow found |
| Live classes / routine | courses/live and exam routine | No matching real live-class screen or dedicated routine calendar found; exam listing is not live-class coverage |
| Academic reports / attendance | courses/reports | No authenticated mobile report/attendance screen found |
| Student review submissions | dashboard/reviews | No authenticated mobile review upload/history screen found |
| Chat | Text, files, groups, requests and calls in website components | chat.tsx explicitly read-only, latest 50 messages. Sending, attachments, read receipts, realtime connection, group/request actions and calls are not implemented |
| Help / support | Website support settings/contact | help.tsx implemented; verify real academy contact data |

Evidence anchors: Student_App/src/app/_layout.tsx separates authenticated routes
from preview-only routes; src/app/account.tsx is the real Home; chat.tsx labels
itself read-only; rankings.tsx contains sample standings; theme.ts exports static
colors; student-results.tsx provides score/counts/solutions but no fresh standings
or PDF export. Website route inventory under app/(student) provides comparison.

## Completion order

1. Validate the mobile result-card fix in white/dark mode at 320–430px widths,
   with negative/decimal/zero scores, long exam titles and font scaling.
2. Finish existing exam/practice and video device checks before adding more flows.
3. Verify backend standing contracts; wire real rank/batch/highest, then result
   PDF and certificate/achievement parity where supported.
4. Add remaining student academic features: assignments, doubts, reports, routine,
   avatar and review submission; verify ownership/authorization per endpoint.
5. Resolve release scope for live classes and paid enrollment/payment features:
   prior mobile plan marks these deferred; source parity alone does not promote
   them automatically. Read-only financial history can be scoped independently.
6. Native push/deep links, then chat write/realtime/attachments and calls according
   to agreed scope. Existing user direction places chat last.
7. Full dependency-backed app typecheck, signed Android build and real-device
   release QA. Missing screens and unverified behavior are separate work items.

No claim that either frontend or mobile feature works end-to-end solely because
source exists. No production mutations, deployments or pushes during this audit.
