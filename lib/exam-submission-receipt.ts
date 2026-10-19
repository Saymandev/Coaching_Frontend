export function parseExamSubmissionReceipt(value: unknown, attemptId: string): { status: 'accepted'; resultId: string } | { status: 'not_recorded' } {
  const data = value as Record<string, unknown> | null;
  if (!data || data.attemptId !== attemptId) throw new Error('Submission status could not be verified.');
  if (data.status === 'accepted' && typeof data.receiptId === 'string' && /^[a-f0-9]{24}$/i.test(data.receiptId)) {
    return { status: 'accepted', resultId: data.receiptId };
  }
  if (data.status === 'not_recorded' && data.receiptId === null) return { status: 'not_recorded' };
  throw new Error('Submission status could not be verified.');
}
