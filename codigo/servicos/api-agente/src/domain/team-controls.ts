/** What the team set for one family or person: an exception to the cap, or a pause (RN-BKO-USOIA-006 and -009). */
interface TeamDecision {
  readonly familyId: string;
  /** `YYYY-MM-DD`, in UTC like the month of the cap. `null`: until the team ends it. */
  readonly until: string | null;
  readonly reasonCategory: string;
  readonly reasonText: string;
  readonly setBy: string;
  /** UTC, ISO 8601. */
  readonly setAt: string;
}

export interface CapException extends TeamDecision {
  readonly familyName: string;
  readonly monthlyCapUsd: number;
}

export interface Pause extends TeamDecision {
  readonly scope: 'user' | 'family';
  readonly familyName: string;
  /** Both `null` when the whole family is paused. */
  readonly userId: string | null;
  readonly userName: string | null;
}

const dayOf = (now: Date): string => now.toISOString().slice(0, 10);

/** The last day is still of the exception: the family goes back to the default cap on the next one (RF-BKO-USOIA-003 C02). */
export const isExceptionInForce = ({ until }: Pick<CapException, 'until'>, now: Date): boolean => until === null || dayOf(now) <= until;

/** The person is told "O assistente volta em 20/12", so the assistant is back when that day starts (RF-IA-CONVERSA-018 C01). */
export const isPauseInForce = ({ until }: Pick<Pause, 'until'>, now: Date): boolean => until === null || dayOf(now) < until;

/** The one that keeps the person out for longer, when both the family and the person are paused. */
export const pauseInForce = (pauses: readonly Pause[], now: Date): Pause | undefined =>
  pauses.filter((pause) => isPauseInForce(pause, now)).toSorted((a, b) => (b.until ?? '9999').localeCompare(a.until ?? '9999'))[0];
