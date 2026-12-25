import type { Signal } from '../domain/alerts.ts';
import type { RequestCut } from '../domain/limits.ts';

export interface RequestQuota {
  readonly perMinute: number;
  readonly perDay: number;
}

export interface FamilyUse {
  /** In millionths of a dollar. */
  readonly microUsd: number;
  readonly cut?: RequestCut | undefined;
}

/** Counters of use: requests by person, cost by family (RNF-AGENTE-CUSTOS-002, RNF-CUSTOS-006). */
export interface UsageRepository {
  /** Counts one request, or answers `false` without counting when a limit was already reached. */
  takeRequest(userId: string, now: Date, quota: RequestQuota): Promise<boolean>;
  /** Cost of the family in the UTC month `YYYY-MM`, in millionths of a dollar. */
  familyCost(familyId: string, month: string): Promise<number>;
  /** Adds one request to the use of the family: what it cost and, when a limit stopped it, which one. */
  addFamilyUse(family: { readonly familyId: string; readonly familyName: string }, at: Date, use: FamilyUse): Promise<void>;
  /** What one request did that the team should look at. Kept for 30 days. */
  addSignal(signal: Signal): Promise<void>;
  /** The signals of an account that no longer exists go with it. */
  forgetSignals(userId: string): Promise<void>;
  /** A family that no longer exists keeps its costs, without its name (RF-IDF-FAMILIA-008). */
  forgetFamilyName(familyId: string): Promise<void>;
}
