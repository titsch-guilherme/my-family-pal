/** RN-BKO-ACESSO-004: the dashboard signs out after 30 minutes without use. */
export const IDLE_LIMIT_MS = 30 * 60_000;

/** `signed-out`: another tab signed out. */
export type SessionEnd = 'idle' | 'expired' | 'signed-out';

export interface SessionClock {
  readonly now: number;
  /** Last use in any tab; `null` when there is no record. */
  readonly lastActivityAt: number | null;
  readonly expiresAt: number;
}

/** Why the session must end now, or `null` while it may go on. */
export function sessionEnd({ now, lastActivityAt, expiresAt }: SessionClock): SessionEnd | null {
  if (now >= expiresAt) return 'expired';
  if (lastActivityAt === null) return 'signed-out';
  return now - lastActivityAt >= IDLE_LIMIT_MS ? 'idle' : null;
}
