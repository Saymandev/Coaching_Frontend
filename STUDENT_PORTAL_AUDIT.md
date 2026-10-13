# Student portal audit — in progress

This is a tracking checklist, not a certification of production readiness.

## Source-reviewed in this pass

- Shared layout: added minimum-width protection to the main content container.
- Profile: replaced hard-coded white student ID, email and information text with theme-aware foreground colors.
- Exam list: made completed-exam titles and result arrows theme-aware.
- Exam attempt: made unselected option labels and navigation controls theme-aware. Submission, grading and rank logic are unchanged.

## Still required

- Browser checks at mobile, tablet and desktop widths in both themes for every route below.
- Dashboard and shared navigation: overflow, sidebar focus/keyboard handling, readable cards, loading/error states.
- Courses, explore and course player: enrollment access, resource links, progress and long content.
- Exams, routine, attempt and result: long mathematical content, navigation, dialogs and recovery flow.
- Practice exams, assignments, reports, achievements and academic leaderboard.
- Profile, payments and reviews, including long names and transaction details.
- Chat, notifications, live classes and questions: loading, empty, failed and populated states.
- Syndicate page and remaining natural-English copy.

No production student data was changed by this source audit. Browser/device verification is pending; TypeScript checks alone do not prove visual correctness.
