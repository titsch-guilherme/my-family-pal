// What the team watches and holds: the pauses in force and the security alerts (RF-BKO-USOIA-007). Counts only, never content.

import type { OpenFamily } from './family-assistant.ts';

export type AlertKind = 'service-refusals' | 'executor-blocks' | 'third-party-content' | 'limited-requests' | 'early-monthly-cap';

/** A person, or the whole family when `userId` is `null`. */
export interface Target {
  readonly familyId: string;
  readonly familyName: string;
  readonly userId: string | null;
  readonly userName: string | null;
}

export interface Pause extends Target {
  /** `YYYY-MM-DD`, the day the assistant comes back; `null` when it has no end. */
  readonly until: string | null;
  readonly reason: string;
  readonly by: string;
  readonly since: Date;
}

export interface Alert extends Target {
  readonly id: string;
  readonly kind: AlertKind;
  readonly detectedAt: Date;
  readonly counts: { readonly serviceRefusals: number; readonly executorBlocks: number; readonly limitedRequests: number };
}

export interface Controls {
  readonly pauses: readonly Pause[];
  /** The newest first. */
  readonly alerts: readonly Alert[];
  /** From how many each kind raises an alert; a kind without a rule has none. */
  readonly thresholds: Readonly<Partial<Record<AlertKind, number>>>;
}

export const alertId = (kind: AlertKind, { userId, familyId }: Pick<Target, 'userId' | 'familyId'>): string => `${kind}.${userId ?? familyId}`;

/** The pauses without an end are reviewed every week (RN-BKO-USOIA-009), so they are listed apart. */
export const pausesByEnd = (pauses: readonly Pause[]) => ({
  open: pauses.filter((pause) => pause.until === null),
  dated: pauses.flatMap((pause) => (pause.until === null ? [] : [{ ...pause, until: pause.until }])),
});

/** Port: the controls of the team over the assistant. */
export interface TeamControls {
  /** With `family`, only what holds that family. */
  current(options?: { readonly family?: Pick<OpenFamily, 'familyId' | 'members'>; readonly signal?: AbortSignal }): Promise<Controls>;
}
