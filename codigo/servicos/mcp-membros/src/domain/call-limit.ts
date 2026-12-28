/** Calls of a person, over all their clients (RN-IA-MCP-010). */
export const CALL_LIMITS = { perMinute: 60, perDay: 1_000 } as const;

const MINUTE_MS = 60_000;
const DAY_MS = 24 * 60 * MINUTE_MS;

export interface Period {
  readonly id: string;
  readonly max: number;
  readonly endsAt: number;
}

/** The two periods, in UTC, that a call counts in. */
export const periodsAt = (now: Date): readonly [minute: Period, day: Period] => {
  const at = now.toISOString();
  const endOf = (length: number): number => (Math.floor(now.getTime() / length) + 1) * length;
  return [
    { id: at.slice(0, 16), max: CALL_LIMITS.perMinute, endsAt: endOf(MINUTE_MS) },
    { id: at.slice(0, 10), max: CALL_LIMITS.perDay, endsAt: endOf(DAY_MS) },
  ];
};

export const secondsUntil = (time: number, now: Date): number => Math.max(1, Math.ceil((time - now.getTime()) / 1_000));
