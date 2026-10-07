/** Metadata edits must never resubmit an unchanged answer-key snapshot. */
export function preserveUneditedExamQuestions<T extends Record<string, unknown>>(payload: T, questionEdits: unknown): T {
  const hasEdits = (value: unknown): boolean =>
    value === true || (value !== null && typeof value === 'object' && Object.values(value).some(hasEdits));
  if (hasEdits(questionEdits)) return payload;
  const result = { ...payload };
  delete result.questions;
  delete result.totalMarks;
  return result;
}
