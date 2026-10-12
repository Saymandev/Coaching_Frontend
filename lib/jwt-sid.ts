export function readJwtSid(token?: string | null): string | null {
  if (!token) return null;
  try {
    const payload = token.split('.')[1];
    if (!payload) return null;
    const json = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')));
    return json.sid || null;
  } catch {
    return null;
  }
}

// Client-side race guard only; authentication always remains server-verified.
export function sameTokenSession(left?: string | null, right?: string | null): boolean {
  if (!left || !right) return false;
  if (left === right) return true;
  const sid = readJwtSid(left);
  return Boolean(typeof sid === 'string' && sid && sid === readJwtSid(right));
}
