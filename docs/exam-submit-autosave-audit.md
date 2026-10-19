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
