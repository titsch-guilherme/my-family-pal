import type { ActivityLog } from '../domain/activity-log.ts';
import { sessionEnd, type SessionEnd } from '../domain/session-policy.ts';

export interface SessionWatch {
  /** The operator used the dashboard. Never revives a session that is already over (e.g. the click that wakes the laptop). */
  touch(): SessionEnd | null;
  check(): SessionEnd | null;
}

export function createSessionWatch(deps: { readonly log: ActivityLog; readonly now: () => number; readonly expiresAt: number }): SessionWatch {
  const { log, now, expiresAt } = deps;
  if (log.read() === null) log.write(now());
  const check = () => sessionEnd({ now: now(), lastActivityAt: log.read(), expiresAt });
  return {
    check,
    touch() {
      const end = check();
      if (!end) log.write(now());
      return end;
    },
  };
}
