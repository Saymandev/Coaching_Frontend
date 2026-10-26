# Student result: OMR duplicate-mark display

26 October 2026. User requested duplicate status on the student's own result page in both mobile app and website. This concerns multiple bubbles on one question, not duplicate student records or repeated sheet uploads.

Source contract reviewed: OMR scanner maps status `multiple` to detectedAnswer `MULTIPLE`; result persistence retains it as answers[].studentAnswer. Detection is restricted to submissionSource `omr` and this exact trimmed/case-normalized sentinel. No inference from punctuation, an arbitrary answer string, wrong totals or missing answer data. An online answer containing the word MULTIPLE remains ordinary answer text.

The student's reports list and result detail show a duplicate-mark count when complete answer data contains the marker. Question analysis displays Duplicate mark / একাধিক উত্তর দাগানো with an explanatory notice and no invented selected option. The PDF transcript uses the same status. Pass/fail, saved score, correct/wrong totals, negative marks, current solution gating and backend grading remain unchanged. Existing stored results work without a migration or regrading. No backend, database or OMR engine mutation.

Verification: full TypeScript noEmit check and three page/PDF fixture-render regression tests pass with exact locked dependencies. Latest backend main ed8b0ad source confirms the persisted MULTIPLE marker. Browser/native visual interaction remains unverified; do not equate fixture rendering with actual device QA. The mobile app requires a replacement APK to include its corresponding display change.
