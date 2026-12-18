// The suggested target of an adult (RF-ALI-MACRO-010, RN-ALI-MACRO-013): resting energy informed by the person or,
// without it, Mifflin-St Jeor from weight, height, age and sex; times the activity factor; minus (lose) or plus (gain)
// the daily share of the weekly pace; rounded and never below the floor of the sex. Pure: the inputs come from the
// health data the service keeps (RN-ALI-MACRO-014) and the catalog ART-OBJETIVOS-NUTRICIONAIS.

import CATALOG from '../../../../../../../01-requisitos-funcionais/_artefatos/catalogo-de-objetivos-nutricionais/catalogo-de-objetivos-nutricionais.json' with { type: 'json' };

export type WeightGoal = 'lose' | 'maintain' | 'gain';
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
export type Sex = 'male' | 'female';
export type ProfileField = 'height' | 'weight' | 'sex' | 'birthDate';

export interface SuggestionInput {
  readonly goal: WeightGoal;
  readonly activityLevel: ActivityLevel;
  /** % of the current weight per week (0.5, 0.75 or 1); required to lose or gain. */
  readonly pacePercentPerWeek?: number | undefined;
  /** Resting energy the person informed (kcal per day): no height, sex or birth date needed. */
  readonly restingKcal?: number | undefined;
  readonly weightKg: number | null;
  readonly heightCm: number | null;
  readonly sex: Sex | null;
  readonly birthDate: string | null;
  /** The member's local date, for the age. */
  readonly today: string;
}

export interface Suggestion {
  readonly kcal: number;
  readonly proteinG: number;
  readonly carbsG: number;
  readonly fatG: number;
  readonly percent: { readonly carbs: number; readonly protein: number; readonly fat: number };
  readonly bmrKcal: number;
  readonly factor: number;
  readonly adjustmentKcal: number;
  readonly floorApplied: boolean;
}

export type SuggestionResult = { readonly missing: readonly ProfileField[] } | { readonly missing: readonly []; readonly suggestion: Suggestion };

interface Catalog {
  readonly goals: ReadonlyArray<{ readonly id: string; readonly direction: number; readonly paces: readonly number[]; readonly macroSplit: { readonly carbohydrate: number; readonly protein: number; readonly fat: number } }>;
  readonly activityLevels: ReadonlyArray<{ readonly id: string; readonly factor: number }>;
  readonly formula: { readonly weightFactor: number; readonly heightFactor: number; readonly ageFactor: number; readonly sexConstant: Readonly<Record<Sex, number>>; readonly kcalPerKg: number; readonly roundTo: number };
  readonly minimumDailyKcal: Readonly<Record<Sex, number>>;
  readonly calorieGoalLimits: { readonly min: number; readonly max: number };
  readonly staleWeightDeltaKg: number;
}
const C = CATALOG as unknown as Catalog;

const GOAL_IDS: Readonly<Record<WeightGoal, string>> = { lose: 'lose-weight', maintain: 'maintain-weight', gain: 'gain-weight' };

/** Paces the goal accepts (RN-ALI-MACRO-014): none to maintain. */
export const pacesOf = (goal: WeightGoal): readonly number[] => C.goals.find((g) => g.id === GOAL_IDS[goal])?.paces ?? [];

/** Weight change that makes a calculated target stale (RN-ALI-MACRO-016, `staleWeightDeltaKg`). */
export const STALE_WEIGHT_DELTA_KG = C.staleWeightDeltaKg;

/** Whole years between the birth date and today (both YYYY-MM-DD). */
export function ageOn(birthDate: string, today: string): number {
  const [by, bm, bd] = birthDate.split('-').map(Number) as [number, number, number];
  const [ty, tm, td] = today.split('-').map(Number) as [number, number, number];
  return ty - by - (tm < bm || (tm === bm && td < bd) ? 1 : 0);
}

const roundTo = (value: number, step: number) => Math.round(value / step) * step;

/**
 * The suggestion, or the profile fields the calculation still needs (C08: asked only for the calculation, and the manual
 * target stays available). The current weight is needed for the pace in any case; height, sex and birth date only
 * when the resting energy was not informed (C04).
 */
export function suggestTargets(input: SuggestionInput): SuggestionResult {
  const goal = C.goals.find((g) => g.id === GOAL_IDS[input.goal]);
  const factor = C.activityLevels.find((a) => a.id === input.activityLevel.replace('_', '-'))?.factor;
  if (!goal || factor === undefined) throw new Error(`unknown goal or activity level: ${input.goal}, ${input.activityLevel}`);
  const informed = input.restingKcal !== undefined;
  const missing: ProfileField[] = [];
  if (!informed && input.heightCm === null) missing.push('height');
  if ((!informed || goal.direction !== 0) && input.weightKg === null) missing.push('weight');
  if (!informed && input.sex === null) missing.push('sex');
  if (!informed && input.birthDate === null) missing.push('birthDate');
  if (missing.length) return { missing };
  const f = C.formula;
  const bmr = informed
    ? (input.restingKcal as number)
    : f.weightFactor * (input.weightKg as number) + f.heightFactor * (input.heightCm as number) + f.ageFactor * ageOn(input.birthDate as string, input.today) + f.sexConstant[input.sex as Sex];
  const pace = goal.direction === 0 ? 0 : (input.pacePercentPerWeek ?? NaN);
  if (goal.direction !== 0 && !goal.paces.includes(pace)) throw new Error(`pace not accepted: ${String(input.pacePercentPerWeek)}`);
  // 0.5% of 72 kg = 0.36 kg per week; 0.36 × 7,700 ÷ 7 = 396 kcal per day.
  const adjustment = goal.direction === 0 ? 0 : Math.round(goal.direction * (((pace / 100) * (input.weightKg as number) * f.kcalPerKg) / 7));
  // Without the sex (resting energy informed), the higher floor: the safer of the two.
  const floor = input.sex ? C.minimumDailyKcal[input.sex] : Math.max(C.minimumDailyKcal.male, C.minimumDailyKcal.female);
  const raw = roundTo(bmr * factor + adjustment, f.roundTo);
  const kcal = Math.min(C.calorieGoalLimits.max, Math.max(raw, floor, C.calorieGoalLimits.min));
  const split = goal.macroSplit;
  return {
    missing: [],
    suggestion: {
      kcal,
      carbsG: Math.round((kcal * split.carbohydrate) / 100 / 4),
      proteinG: Math.round((kcal * split.protein) / 100 / 4),
      fatG: Math.round((kcal * split.fat) / 100 / 9),
      percent: { carbs: split.carbohydrate, protein: split.protein, fat: split.fat },
      bmrKcal: Math.round(bmr),
      factor,
      adjustmentKcal: adjustment,
      floorApplied: raw < floor,
    },
  };
}
