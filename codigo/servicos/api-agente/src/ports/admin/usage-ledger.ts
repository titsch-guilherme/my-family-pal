import type { Signal } from '../../domain/alerts.ts';
import type { CutCounts, FamilyMonth } from '../../domain/usage-report.ts';

/** What the families used, for the team. It gives counts and cost, and has no way to a conversation. */
export interface UsageLedger {
  /** Every family with use in the month `YYYY-MM`, or only one of them. */
  families(month: string, familyId?: string): Promise<readonly FamilyMonth[]>;
  /** Requests a limit stopped, of all families, from the UTC day `YYYY-MM-DD` on. */
  cutsSince(day: string): Promise<CutCounts>;
  /** Of all people, from the UTC time (ISO 8601) on. */
  signalsSince(at: string): Promise<readonly Signal[]>;
}
