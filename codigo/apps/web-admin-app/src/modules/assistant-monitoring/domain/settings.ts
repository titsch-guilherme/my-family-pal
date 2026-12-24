// The cap and the limits of the assistant, which the team changes without a deploy (RF-BKO-USOIA-001, -002, -004 and -006).

export type LimitName = 'toolCalls' | 'modelCalls' | 'durationSeconds' | 'inputTokens' | 'transientRetries' | 'corrections';
export type SettingName = 'monthlyCap' | LimitName;

/** In the order the screens list them. */
export const LIMITS: readonly LimitName[] = ['toolCalls', 'modelCalls', 'durationSeconds', 'inputTokens', 'transientRetries', 'corrections'];
const SETTINGS: readonly SettingName[] = ['monthlyCap', ...LIMITS];

/** RN-BKO-USOIA-003 and -007: the values each setting may have; the API refuses the others too. */
export const RANGE: Readonly<Record<SettingName, { readonly min: number; readonly max: number }>> = {
  monthlyCap: { min: 0.5, max: 20 },
  toolCalls: { min: 1, max: 20 },
  modelCalls: { min: 1, max: 12 },
  durationSeconds: { min: 10, max: 120 },
  inputTokens: { min: 5_000, max: 100_000 },
  transientRetries: { min: 0, max: 2 },
  corrections: { min: 0, max: 3 },
};

export const inRange = (setting: SettingName, value: number): boolean => value >= RANGE[setting].min && value <= RANGE[setting].max;

export type SettingValues = Readonly<Record<SettingName, number>>;

export interface LastChange {
  readonly at: Date;
  readonly by: string;
}

export interface CapException {
  readonly familyId: string;
  readonly familyName: string;
  readonly capUsd: number;
  /** `YYYY-MM-DD`; `null` when it has no end. */
  readonly until: string | null;
  readonly reason: string;
  readonly by: string;
}

export interface UsageSettings {
  readonly values: SettingValues;
  /** `null`: still the initial value. */
  readonly lastChanges: Readonly<Record<SettingName, LastChange | null>>;
  readonly exceptions: readonly CapException[];
}

export type Channel = 'web' | 'api' | 'mcp';

export interface SettingChange {
  readonly at: Date;
  readonly about: { readonly setting: SettingName } | { readonly familyId: string };
  /** `null` when there was no value: an exception that did not exist yet, or that ended. */
  readonly previous: number | null;
  readonly current: number | null;
  readonly by: string;
  /** `null`: the system made it. */
  readonly channel: Channel | null;
  readonly reason: string | null;
}

export interface SettingChangePage {
  readonly items: readonly SettingChange[];
  readonly nextCursor: string | null;
}

export type ReasonKind = 'support' | 'privacy' | 'abuse' | 'data-correction' | 'other';

/** The settings that change, with their new values, and why. */
export interface SettingsEdit {
  readonly values: Partial<SettingValues>;
  readonly reason: { readonly kind: ReasonKind; readonly text: string };
}

/** Only what differs from the settings in force. */
export const changedValues = (inForce: SettingValues, wanted: SettingValues): Partial<SettingValues> =>
  Object.fromEntries(SETTINGS.filter((name) => wanted[name] !== inForce[name]).map((name) => [name, wanted[name]]));

/** The cap and the limits are two commands of the API: each part has its own preview and confirmation. */
export type EditPart = 'cap' | 'limits';

export const partsOf = ({ values }: SettingsEdit): readonly EditPart[] => {
  const limits = LIMITS.some((name) => values[name] !== undefined);
  return [...(values.monthlyCap === undefined ? [] : (['cap'] as const)), ...(limits ? (['limits'] as const) : [])];
};

export interface CapEffect {
  readonly familiesLosing: number;
  readonly familiesReturning: number;
  /** Estimates of the cost of the month, in whole dollars. */
  readonly costBeforeUsd: number;
  readonly costAfterUsd: number;
}

/** Requests of the last 7 days that stopped at each limit that changes; retries and corrections stop none. */
export type LimitCuts = Partial<Readonly<Record<LimitName, number>>>;

export interface PartPreview {
  readonly part: EditPart;
  readonly confirmationId: string;
  readonly expiresAt: Date;
  readonly signInNeeded: boolean;
  readonly effect: { readonly cap: CapEffect } | { readonly cuts: LimitCuts };
}

/** `saved-in-part`: the cap changed, the limits did not. `outcome-unknown`: the answer of the API never came. */
export type SettingsRefusalReason = 'role-not-allowed' | 'sign-in-needed' | 'not-done' | 'saved-in-part' | 'outcome-unknown';

export class SettingsRefusal extends Error {
  readonly reason: SettingsRefusalReason;

  constructor(reason: SettingsRefusalReason, options?: { readonly cause?: unknown }) {
    super(`settings change refused: ${reason}`, options);
    this.name = 'SettingsRefusal';
    this.reason = reason;
  }
}

/** Port: the settings of the environment. `prepare` and `execute` reject with `SettingsRefusal`. */
export interface AssistantSettings {
  current(options?: { readonly signal?: AbortSignal }): Promise<UsageSettings>;
  changes(options?: { readonly cursor?: string | undefined; readonly signal?: AbortSignal }): Promise<SettingChangePage>;
  prepare(edit: SettingsEdit, part: EditPart): Promise<PartPreview>;
  execute(edit: SettingsEdit, part: EditPart, confirmationId: string): Promise<void>;
}

/** A change the operator confirmed; `parts` are the ones still to execute. */
export interface PreparedChange {
  readonly edit: SettingsEdit;
  readonly parts: readonly PartPreview[];
}

/** Port: the confirmed change, kept while the operator signs in again in the managed login, which leaves the page. */
export interface PendingChangeStore {
  save(change: PreparedChange): void;
  /** Reads and forgets it. */
  take(): PreparedChange | null;
}
