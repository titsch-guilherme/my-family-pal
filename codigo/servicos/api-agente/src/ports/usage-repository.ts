export interface RequestQuota {
  readonly perMinute: number;
  readonly perDay: number;
}

/** Counters of use: requests by person, cost by family (RNF-AGENTE-CUSTOS-002, RNF-CUSTOS-006). */
export interface UsageRepository {
  /** Counts one request, or answers `false` without counting when a limit was already reached. */
  takeRequest(userId: string, now: Date, quota: RequestQuota): Promise<boolean>;
  /** Cost of the family in the UTC month `YYYY-MM`, in millionths of a dollar. */
  familyCost(familyId: string, month: string): Promise<number>;
  addFamilyCost(familyId: string, month: string, microUsd: number): Promise<void>;
}
