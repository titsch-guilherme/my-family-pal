// What the panel reads (RN-INI-PAINEL-011): one aggregated query of each owning module per opening, never one per member
// or per day (QRY-GetHomeNutritionSummary, QRY-GetHomeHealthSummary).
import { addDays, localDate } from './calendar.ts';
import type { MealSlot } from './meals.ts';

export interface MacroToday {
  readonly consumedG: number;
  readonly targetG: number | null;
}

export interface NutritionDay {
  readonly date: string;
  readonly plannedMeals: readonly MealSlot[];
  readonly loggedMeals: readonly MealSlot[];
  readonly mealsComplete: boolean;
}

export interface MemberNutrition {
  readonly memberId: string;
  readonly today: { readonly consumedKcal: number; readonly targetKcal: number | null; readonly carbs: MacroToday; readonly protein: MacroToday; readonly fat: MacroToday };
  /** One per day, from `from` to `date`. */
  readonly days: readonly NutritionDay[];
}

export interface HomeNutritionSummary {
  readonly date: string;
  readonly from: string;
  readonly members: readonly MemberNutrition[];
  readonly setup: {
    readonly adultsWithTargets: number;
    readonly adults: number;
    readonly recipesReady: number;
    readonly recipesRequired: number;
    readonly everHadMenu: boolean;
    readonly loggedAnyMeal: boolean;
  };
}

export interface HealthDay {
  readonly date: string;
  readonly sessions: number;
  readonly workoutRequired: boolean;
  readonly workoutComplete: boolean;
}

export interface MemberHealth {
  readonly memberId: string;
  readonly today: {
    readonly state: 'no_plan' | 'rest' | 'scheduled' | 'in_progress' | 'done';
    readonly workoutId: string | null;
    readonly workoutName: string | null;
    readonly time: string | null;
    readonly sessionId: string | null;
  };
  readonly days: readonly HealthDay[];
  readonly topGoal: { readonly goalId: string; readonly title: string; readonly percentComplete: number } | null;
  readonly activeGoals: number;
}

export interface HomeHealthSummary {
  readonly date: string;
  readonly from: string;
  readonly members: readonly MemberHealth[];
  readonly setup: { readonly workouts: number; readonly hasPlan: boolean; readonly everHadGoal: boolean; readonly hasProgress: boolean };
}

/** Days one read covers, today included: the most the two queries take. */
export const PERIOD_DAYS = 92;

/** The period of an opening: today and the 91 days before it (the current week and a streak of three months). */
export const summaryPeriod = (now: Date): { readonly date: string; readonly from: string } => ({ date: localDate(now), from: localDate(addDays(now, 1 - PERIOD_DAYS)) });

/** The period before one: a streak that fills it goes on there. */
export const periodBefore = (period: { readonly from: string }): { readonly date: string; readonly from: string } => summaryPeriod(addDays(new Date(`${period.from}T12:00:00`), -1));
