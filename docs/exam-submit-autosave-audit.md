# Exam submission / autosave audit — 19 October 2026

Live audit evidence: two inspected mobile Chrome requests failed with
"This attempt has already been submitted" after successful submissions at
19:34:10 and 19:37:40 Bangladesh time. Failed autosaves followed at 19:34:16 and
19:38:56. Backend correctly rejected edits to completed attempts.

The website kept its debounce/reconnect/45-second autosave paths active while
submitting and until result navigation completed. The unstable mutation-object
dependency also recreated autosave callbacks on mutation status changes.

Added a per-mounted-attempt coordinator. It locks synchronously on submit,
drains an existing autosave before dispatching final answers, rejects duplicate
submit/save dispatch, and remains closed after success/terminal responses.
Effects clear debounce, reconnect and interval handlers while submitting or
closed. Violation-triggered terminal results also close the coordinator.

Final draft is persisted before submission. Autosave acknowledgements cannot
delete a newer local snapshot. Network/5xx submission uncertainty keeps the draft
and pauses writes; the student reloads to read authoritative attempt status.
Known nonterminal HTTP rejection permits editing again. No backend grading or
deadline changes, no audit deletion/suppression.

Verification: four coordinator tests, frontend TypeScript and diff checks pass.
Authenticated real-device submit/reconnect verification is still pending.

Follow-up: the status-check action now reads GET /result/attempt/:id/receipt
directly and validates ownership binding/status/result ID before navigation.
Completed attempt hydration and terminal submit errors also resolve through this
receipt. A not_recorded or failed read keeps the draft and write lock; it never
replays a submission or claims result acceptance. The backend already supports
attempt-ID result lookup, so this change improves explicit confirmation rather
than fixing a demonstrated unsupported-ID API contract. Three receipt tests cover
accepted, not-recorded and malformed/foreign responses.
