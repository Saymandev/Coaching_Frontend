import api from '@/lib/api-client';
const running = new Map<string, Promise<any>>();
export async function sendResultSms(path: string, body: unknown = {}) {
  const bytes = new TextEncoder().encode(JSON.stringify([path, body]));
  const hash = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))).map(n => n.toString(16).padStart(2, '0')).join('');
  const storageKey = `result-sms-action:${hash}`;
  const active = running.get(hash);
  if (active) return active;
  let key = sessionStorage.getItem(storageKey);
  const needsReview = sessionStorage.getItem(storageKey + ':review') === 'true';
  if (!key || needsReview) {
    if (!window.confirm(needsReview ? 'The previous send may have queued some SMS. Check SMS logs first. Send a NEW batch anyway?' : 'Queue result SMS now? If results were corrected, recipients will receive the updated result. A deliberate resend can send another SMS.')) throw new Error('SMS sending cancelled.');
    key = crypto.randomUUID();
    sessionStorage.setItem(storageKey, key);
    sessionStorage.removeItem(storageKey + ':review');
  }
  const request = (async () => {
    try {
      const requestBody = { ...(body as Record<string, unknown>), smsActionKey: key };
      const { data } = await api.post(path, requestBody, { headers: { 'Idempotency-Key': key } });
      sessionStorage.removeItem(storageKey);
      sessionStorage.removeItem(storageKey + ':review');
      return data;
    } catch (error: any) {
      const reviewRequired = error.response?.status === 409
        && String(error.response?.data?.message).includes('needs review');
      if (reviewRequired) {
        sessionStorage.setItem(storageKey + ':review', 'true');
        const resend = window.confirm(
          'The previous request has an unknown delivery outcome. Check the SMS logs first. If no SMS was queued and you intentionally want to send it now, choose OK to create a new send request.',
        );
        if (resend) {
          key = crypto.randomUUID();
          sessionStorage.setItem(storageKey, key);
          sessionStorage.removeItem(storageKey + ':review');
          const requestBody = { ...(body as Record<string, unknown>), smsActionKey: key };
          const { data } = await api.post(path, requestBody, { headers: { 'Idempotency-Key': key } });
          sessionStorage.removeItem(storageKey);
          return data;
        }
      }
      // Keep the SAME key on timeout/retry. A fresh key needs explicit confirmation.
      throw error;
    } finally { running.delete(hash); }
  })();
  running.set(hash, request);
  return request;
}
