// OMR scanner persists this exact sentinel when more than one bubble is marked.
// Scope it to OMR; an online answer containing this word is ordinary answer text.
export function isOmrDuplicateMark(source: unknown, answer: unknown): boolean {
  return source === 'omr' && typeof answer === 'string' && answer.trim().toUpperCase() === 'MULTIPLE';
}
export function countOmrDuplicateMarks(source: unknown, answers: unknown): number | null {
  if (source !== 'omr' || !Array.isArray(answers)) return null;
  return answers.filter(answer => answer && isOmrDuplicateMark(source, answer.studentAnswer)).length;
}
