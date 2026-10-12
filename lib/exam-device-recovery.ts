export function recoveryTokenFromHash(hash: string): string | undefined {
  const params = new URLSearchParams(hash.replace(/^#/, ''));
  // Keep malformed recovery attempts on the recovery endpoint, never ordinary login.
  return params.has('examRecovery') ? params.get('examRecovery') || '' : undefined;
}

export function draftMatchesRecovery(draft: { deviceRecoveredAt?: string } | null, recoveredAt?: string): boolean {
  return Boolean(draft && (!recoveredAt || draft.deviceRecoveredAt === recoveredAt));
}
