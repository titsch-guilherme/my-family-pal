/** RN-BKO-ACESSO-004: the dashboard signs out after 30 minutes without use. */
export const IDLE_LIMIT_MS = 30 * 60_000;

/** `signed-out`: another tab signed out. */
export type SessionEnd = 'idle' | 'expired' | 'signed-out';

/** The ends one tab tells the others; each tab knows its own deadline. */
export type SharedEnd = Exclude<SessionEnd, 'expired'>;

/** Last use in any tab; `idle` when a tab ended the session for lack of use, `null` when there is no record. */
export type LastUse = number | 'idle' | null;

export interface SessionClock {
  readonly now: number;
  readonly lastActivityAt: LastUse;
  readonly expiresAt: number;
}

/** Why the session must end now, or `null` while it may go on. */
export function sessionEnd({ now, lastActivityAt, expiresAt }: SessionClock): SessionEnd | null {
  if (now >= expiresAt) return 'expired';
  if (lastActivityAt === null) return 'signed-out';
  if (lastActivityAt === 'idle') return 'idle';
  return now - lastActivityAt >= IDLE_LIMIT_MS ? 'idle' : null;
}
