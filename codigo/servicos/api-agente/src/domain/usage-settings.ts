/** What the team changes in the backoffice without a deploy (ADR-0063 §7, RN-BKO-USOIA-001). The names are the ones of the contract. */
export interface RequestLimits {
  readonly toolCalls: number;
  readonly modelCalls: number;
  readonly durationSeconds: number;
  readonly inputTokens: number;
  /** Automatic repetitions of a call that failed for a temporary reason. */
  readonly transientRetries: number;
  /** New attempts of the model at a proposal that came invalid. */
  readonly corrections: number;
}

export interface UsageSettings {
  /** US dollars per family and month (RNF-CUSTOS-006). */
  readonly monthlyCapUsd: number;
  readonly requestLimits: RequestLimits;
}

export type LimitName = keyof RequestLimits;
export type SettingName = 'monthlyCap' | LimitName;

export const LIMIT_NAMES = ['toolCalls', 'modelCalls', 'durationSeconds', 'inputTokens', 'transientRetries', 'corrections'] as const satisfies readonly LimitName[];

export const DEFAULT_SETTINGS: UsageSettings = {
  monthlyCapUsd: 3,
  requestLimits: { toolCalls: 8, modelCalls: 6, durationSeconds: 60, inputTokens: 40_000, transientRetries: 1, corrections: 2 },
};

/** RN-BKO-USOIA-003 and -007. The contracts refuse the other values too. */
export const SETTING_RANGES: Readonly<Record<SettingName, readonly [min: number, max: number]>> = {
  monthlyCap: [0.5, 20],
  toolCalls: [1, 20],
  modelCalls: [1, 12],
  durationSeconds: [10, 120],
  inputTokens: [5_000, 100_000],
  transientRetries: [0, 2],
  corrections: [0, 3],
};

export interface StoredSettings {
  readonly monthlyCapUsd?: unknown;
  readonly requestLimits?: Partial<Readonly<Record<LimitName, unknown>>>;
}

const inRange = (name: SettingName, value: unknown): value is number => typeof value === 'number' && value >= SETTING_RANGES[name][0] && value <= SETTING_RANGES[name][1];

/** The settings in force. A value that was never changed, or that is out of its range, is the default (RN-BKO-USOIA-007). */
export const settingsOf = ({ monthlyCapUsd, requestLimits = {} }: StoredSettings): UsageSettings => ({
  monthlyCapUsd: inRange('monthlyCap', monthlyCapUsd) ? monthlyCapUsd : DEFAULT_SETTINGS.monthlyCapUsd,
  requestLimits: Object.fromEntries(
    LIMIT_NAMES.map((name) => {
      const value = requestLimits[name];
      return [name, inRange(name, value) ? value : DEFAULT_SETTINGS.requestLimits[name]];
    }),
  ) as Record<LimitName, number>,
});
