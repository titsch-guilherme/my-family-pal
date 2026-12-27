// Sensitive data of a member (RN-BKO-VISAO-005): health data, and any data of a dependent.
import type { Reason } from './reason.ts';

export interface RevealTarget {
  readonly familyId: string;
  readonly memberId: string;
}

/** Outbound port. The server opens the data to this operator, in every channel, and writes it to the audit trail. */
export interface SensitiveData {
  /** Until when the data stays visible. */
  reveal(target: RevealTarget, reason: Reason): Promise<Date>;
}

/** What this tab shows. In memory only: a reload hides everything again. */
export interface RevealBook {
  until(memberId: string): Date | null;
  open(memberId: string, until: Date): void;
  hide(memberId: string): void;
}

export function createRevealBook(now: () => number): RevealBook {
  const open = new Map<string, Date>();
  return {
    until(memberId) {
      const until = open.get(memberId);
      return until && until.getTime() > now() ? until : null;
    },
    open: (memberId, until) => void open.set(memberId, until),
    hide: (memberId) => void open.delete(memberId),
  };
}
