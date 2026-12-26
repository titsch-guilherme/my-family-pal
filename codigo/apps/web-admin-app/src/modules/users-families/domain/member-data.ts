// What a member has in each module (RF-BKO-VISAO-004), in short. Read only, and never a conversation with the assistant.
import type { Reason } from './reason.ts';
import type { RevealTarget } from './reveal.ts';

export interface FamilyNutrition {
  readonly menu: { readonly status: 'draft' | 'approved' | null; readonly plannedDays: number; readonly days: number; readonly previousWeeks: number };
  readonly recipes: number;
  readonly foods: number;
}

export interface NutritionHealth {
  readonly targets: { readonly kcal: number | null; readonly proteinG: number | null } | null;
  readonly restrictions: { readonly diet: string | null; readonly restrictions: readonly string[]; readonly excludedAllergens: readonly string[] };
  readonly today: { readonly entries: number; readonly kcal: number };
}

export interface Nutrition {
  readonly family: FamilyNutrition;
  /** `null` while the service keeps it hidden. */
  readonly health: NutritionHealth | null;
}

/** Dates are local calendar dates (YYYY-MM-DD). */
export interface CountAndLast {
  readonly count: number;
  readonly lastDate: string | null;
}

/** A measure of the catalog, or the free name of a performance. */
export interface Measured {
  readonly measureId: string | null;
  readonly performanceName: string | null;
  readonly unit: string;
}

export interface Health {
  readonly plan: { readonly name: string; readonly model: 'weekly' | 'cycle'; readonly workouts: number } | null;
  readonly workouts: number;
  readonly recentSessions: CountAndLast & { readonly days: number };
  readonly goals: readonly (Measured & { readonly title: string | null; readonly targetValue: number })[];
  readonly lastMeasure: (Measured & { readonly value: number; readonly date: string }) | null;
  readonly assessments: CountAndLast;
}

/** Outbound port. Every read is a record in the audit trail. */
export interface MemberData {
  nutrition(target: RevealTarget, reason: Reason, signal?: AbortSignal): Promise<Nutrition>;
  /** `null` while the service keeps it hidden. */
  health(target: RevealTarget, reason: Reason, signal?: AbortSignal): Promise<Health | null>;
}
