// What the assistant cost in a month (RF-BKO-USOIA-005): counts and dollars only, never the content of a conversation.

export interface FamilyUsage {
  readonly familyId: string;
  readonly familyName: string;
  readonly percentOfCap: number;
  readonly capUsd: number;
  /** The cap is an exception of this family, not the default. */
  readonly exception: boolean;
  readonly available: boolean;
  /** `YYYY-MM-DD`: when the use goes back to zero. */
  readonly resetsOn: string;
}

export interface MonthSummary {
  readonly costUsd: number;
  readonly activeFamilies: number;
  readonly averageUsd: number;
  readonly targetUsd: number;
  readonly familiesAtCap: number;
  readonly bands: { readonly upTo50: number; readonly from50To80: number; readonly from80To100: number; readonly atCap: number };
  /** Requests the assistant stopped, by the limit that stopped them. */
  readonly cuts: { readonly toolCalls: number; readonly duration: number; readonly modelCalls: number; readonly inputTokens: number };
}

export interface MonthUsagePage {
  /** `YYYY-MM`. */
  readonly month: string;
  readonly summary: MonthSummary;
  /** The closest to the cap first. */
  readonly families: readonly FamilyUsage[];
  readonly nextCursor: string | null;
}

/** Port: the use of the assistant in the current month. */
export interface UsageReport {
  month(options?: { readonly cursor?: string | undefined; readonly signal?: AbortSignal }): Promise<MonthUsagePage>;
}

export type UsageFilter = 'all' | 'above-80' | 'at-cap';

const FLOOR: Record<UsageFilter, number> = { all: 0, 'above-80': 80, 'at-cap': 100 };

export const matching = (families: readonly FamilyUsage[], filter: UsageFilter): readonly FamilyUsage[] =>
  families.filter((family) => (filter === 'above-80' ? family.percentOfCap > FLOOR[filter] : family.percentOfCap >= FLOOR[filter]));

/** The list comes sorted by use: a page that already ends below the filter has no more matches after it. */
export const mayHaveMore = (families: readonly FamilyUsage[], filter: UsageFilter): boolean => {
  const last = families.at(-1);
  return last === undefined || matching([last], filter).length > 0;
};

/** Compared as shown, in cents, so the notice never says that 1.00 is above 1.00. */
export const aboveTarget = ({ averageUsd, targetUsd }: MonthSummary): boolean => Math.round(averageUsd * 100) > Math.round(targetUsd * 100);
