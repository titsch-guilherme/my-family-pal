// The assistant of one family, in its record: the use of the month, the cap that applies and the pauses
// (RF-BKO-USOIA-003, -005 and -007).
import type { Pause } from './controls.ts';
import type { ReasonKind, UsageSettings } from './settings.ts';
import type { MonthSummary } from './usage.ts';

/** What the record of the family tells about it. `reason` is the one the operator gave to open it. */
export interface OpenFamily {
  readonly familyId: string;
  readonly familyName: string;
  readonly reason: Reason;
  readonly members: readonly { readonly memberId: string; readonly displayName: string; readonly userId: string | null; readonly kind: 'adult' | 'dependent' }[];
}

/** The same shape as in the API: it goes to the audit trail. */
export interface Reason {
  readonly category: ReasonKind;
  readonly text: string;
}

export interface FamilyMonth {
  readonly percentOfCap: number;
  readonly available: boolean;
  /** `YYYY-MM-DD`. */
  readonly resetsOn: string;
  readonly cuts: MonthSummary['cuts'];
}

export interface FamilyCap {
  readonly capUsd: number;
  readonly defaultUsd: number;
  readonly exception: { readonly until: string | null } | null;
}

export const capOf = ({ values, exceptions }: UsageSettings, familyId: string): FamilyCap => {
  const exception = exceptions.find((each) => each.familyId === familyId);
  return { capUsd: exception?.capUsd ?? values.monthlyCap, defaultUsd: values.monthlyCap, exception: exception ? { until: exception.until } : null };
};

/** A pause of a person goes with them when they change families. */
export const holds = ({ familyId, members }: Pick<OpenFamily, 'familyId' | 'members'>, pause: Pick<Pause, 'familyId' | 'userId'>): boolean =>
  pause.userId === null ? pause.familyId === familyId : members.some(({ userId }) => userId === pause.userId);

/** Who is without the assistant: a person, or the whole family when `user` is `null`. */
export interface PauseTarget {
  readonly user: { readonly userId: string; readonly name: string } | null;
}

export const targetOf = ({ userId, userName }: Pick<Pause, 'userId' | 'userName'>): PauseTarget => ({ user: userId === null ? null : { userId, name: userName ?? userId } });

/** The whole family first, then each person with an account; who is already paused is left out. Nobody when the family is. */
export const pausable = ({ members }: Pick<OpenFamily, 'members'>, pauses: readonly Pause[]): readonly PauseTarget[] => {
  if (pauses.some(({ userId }) => userId === null)) return [];
  const people = members.flatMap(({ userId, displayName, kind }) =>
    kind === 'adult' && userId !== null && !pauses.some((pause) => pause.userId === userId) ? [{ user: { userId, name: displayName } }] : [],
  );
  return [{ user: null }, ...people];
};

export type FamilyAction = { readonly familyId: string; readonly familyName: string; readonly reason: Reason } & (
  | { readonly type: 'set-cap'; readonly capUsd: number; readonly until: string | null }
  | { readonly type: 'remove-cap' }
  | ({ readonly type: 'pause'; readonly until: string | null } & PauseTarget)
  | ({ readonly type: 'resume' } & PauseTarget)
);

export interface PreparedAction {
  readonly confirmationId: string;
  readonly expiresAt: Date;
  readonly signInNeeded: boolean;
}

/** Port: the assistant of one family. `prepare` and `execute` reject with `SettingsRefusal`. */
export interface FamilyAssistant {
  /** `null` when nobody of the family used the assistant this month. */
  month(family: Pick<OpenFamily, 'familyId' | 'reason'>, options?: { readonly signal?: AbortSignal }): Promise<FamilyMonth | null>;
  prepare(action: FamilyAction): Promise<PreparedAction>;
  execute(action: FamilyAction, confirmationId: string): Promise<void>;
}

export interface PendingFamilyAction {
  readonly action: FamilyAction;
  readonly confirmationId: string;
  readonly expiresAt: Date;
}

/** Port: the confirmed action, kept while the operator signs in again in the managed login, which leaves the page. */
export interface PendingFamilyActionStore {
  save(pending: PendingFamilyAction): void;
  /** Reads and forgets it. */
  take(): PendingFamilyAction | null;
}
