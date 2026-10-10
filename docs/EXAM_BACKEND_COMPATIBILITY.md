# Exam backend compatibility — 11 October 2026

Backend PR24 is merged at bea86435838cdf07d9af8ae8246dc1bc851279f5. Existing web unversioned autosave and submission request shapes remain supported; no mobile refresh token migration is applied to web authentication.

Admin unblock now explains unfinished resume versus finalized linked replacement, preserves server outcome messages, and invalidates exams, exam-attempt and results query caches. Prior result history is retained while the superseded result leaves active scoring. Exam end still applies. Native app uses its separate revision/receipt integration.

Validation: two hook behavior tests pass with injected React Query/toast collaborators, plus TS/TSX transpilation diagnostics pass. This is not a full Next build or browser E2E pass. Run `node --test tests/exam-unblock.test.cjs` after installing project dependencies. Backend verification: 55 regression tests, TypeScript and nine real isolated Mongo replica-set checks pass.

Deploy backend and compatible frontend together after backend preflight. Previously verified live MongoDB was standalone; finalized replacement requires transaction-capable topology and the new exact-attempt unique partial index. Backend test/Check-ExamDeployment.cjs checks these read-only against the intended database. No production topology/index/data change or deployment has been performed. Existing awards/SMS/certificate side effects are not reversed by replacement. Full pilot/device checks remain.
