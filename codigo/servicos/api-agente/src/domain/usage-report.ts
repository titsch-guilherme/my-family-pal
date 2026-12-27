import { MICRO_USD, nextMonthStart, type RequestCut } from './limits.ts';

/** Goal of cost per active family and month (RNF-CUSTOS-006). */
const TARGET_USD = 1;
const DAY_MS = 24 * 60 * 60 * 1_000;
const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;

export type CutCounts = Partial<Readonly<Record<RequestCut, number>>>;

/** What one family used in a month: counts and cost only, never the content of a conversation (RN-BKO-USOIA-008). */
export interface FamilyMonth {
  readonly familyId: string;
  /** `undefined`: the family no longer exists. */
  readonly familyName: string | undefined;
  readonly microUsd: number;
  readonly cuts: CutCounts;
}

export interface FamilyUsageRow {
  readonly familyId: string;
  readonly familyName: string;
  readonly costUsd: number;
  readonly capUsd: number;
  readonly capSource: 'default' | 'exception';
  readonly percentOfCap: number;
  readonly available: boolean;
  /** `YYYY-MM-DD`. */
  readonly resetsOn: string;
  readonly limitedRequests: CutCounts;
}

export interface MonthSummary {
  readonly costUsd: number;
  readonly activeFamilies: number;
  readonly averagePerActiveFamilyUsd: number;
  readonly targetPerFamilyUsd: number;
  readonly familiesAtCap: number;
  readonly usageBands: { readonly upTo50: number; readonly from50To80: number; readonly from80To100: number; readonly atCap: number };
  readonly limitedRequests: CutCounts;
}

export const isMonth = (month: string): boolean => MONTH.test(month);

const usd = (microUsd: number): number => microUsd / MICRO_USD;
const sum = (values: readonly number[]): number => values.reduce((total, value) => total + value, 0);
const isOver = (microUsd: number, capUsd: number): boolean => microUsd >= capUsd * MICRO_USD;

export const addCuts = (counts: readonly CutCounts[]): CutCounts => {
  const total: Partial<Record<RequestCut, number>> = {};
  for (const each of counts) for (const [cut, count] of Object.entries(each) as Array<[RequestCut, number]>) total[cut] = (total[cut] ?? 0) + count;
  return total;
};

/** The families of a month, the closest to the cap first. */
export const rankingOf = (families: readonly FamilyMonth[], month: string, defaultCapUsd: number, exceptions: ReadonlyMap<string, number> = new Map()): readonly FamilyUsageRow[] => {
  const resetsOn = nextMonthStart(new Date(`${month}-01T00:00:00Z`));
  return families
    .map(({ familyId, familyName = familyId, microUsd, cuts }): FamilyUsageRow => {
      const own = exceptions.get(familyId);
      const capUsd = own ?? defaultCapUsd;
      return {
        familyId,
        familyName,
        costUsd: usd(microUsd),
        capUsd,
        capSource: own === undefined ? 'default' : 'exception',
        percentOfCap: (usd(microUsd) / capUsd) * 100,
        available: !isOver(microUsd, capUsd),
        resetsOn,
        limitedRequests: cuts,
      };
    })
    .toSorted((a, b) => b.percentOfCap - a.percentOfCap || (a.familyId < b.familyId ? -1 : 1));
};

export const summaryOf = (ranking: readonly FamilyUsageRow[]): MonthSummary => {
  const active = ranking.filter(({ costUsd }) => costUsd > 0);
  const costUsd = sum(active.map((family) => family.costUsd));
  const within = (above: number, upTo: number): number => active.filter((family) => family.available && family.percentOfCap > above && family.percentOfCap <= upTo).length;
  const familiesAtCap = active.filter((family) => !family.available).length;
  return {
    costUsd,
    activeFamilies: active.length,
    averagePerActiveFamilyUsd: active.length === 0 ? 0 : costUsd / active.length,
    targetPerFamilyUsd: TARGET_USD,
    familiesAtCap,
    usageBands: { upTo50: within(0, 50), from50To80: within(50, 80), from80To100: within(80, 100), atCap: familiesAtCap },
    limitedRequests: addCuts(ranking.map((family) => family.limitedRequests)),
  };
};

export interface CapEffect {
  readonly familiesLosing: number;
  readonly familiesReturning: number;
  /** Whole dollars: they are estimates. */
  readonly estimatedCostBeforeUsd: number;
  readonly estimatedCostAfterUsd: number;
}

/** Who loses or gets the assistant back with a new cap, and the cost of the month if each family keeps its pace (RN-BKO-USOIA-004). */
export const capEffectOf = (families: readonly FamilyMonth[], current: number, wanted: number, now: Date): CapEffect => {
  const start = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1);
  const month = Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1) - start;
  // The first day says little about the pace: it counts as a whole one.
  const elapsed = Math.max(now.getTime() - start, DAY_MS) / month;
  const estimate = (capUsd: number): number => Math.round(sum(families.map(({ microUsd }) => Math.max(usd(microUsd), Math.min(usd(microUsd) / elapsed, capUsd)))));
  const movedOver = (from: number, to: number): number => families.filter(({ microUsd }) => !isOver(microUsd, from) && isOver(microUsd, to)).length;
  return {
    familiesLosing: movedOver(current, wanted),
    familiesReturning: movedOver(wanted, current),
    estimatedCostBeforeUsd: estimate(current),
    estimatedCostAfterUsd: estimate(wanted),
  };
};
