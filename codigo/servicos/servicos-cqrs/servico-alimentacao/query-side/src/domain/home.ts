// Alimentação do Início (module 07): what each member planned and logged per day, and today against the target. Pure:
// RN-INI-PAINEL-003, -008, -010, -011 and -013.
import { MEALS, effectiveKcal, sumMacros, type DiaryEntryRecord, type Meal, type Targets } from './diary-view.ts';

/** The period of one read (RN-INI-PAINEL-011): up to 92 days. */
export const MAX_HOME_DAYS = 92;
/** Meals that complete a day without a menu (RN-INI-PAINEL-008). */
export const MEALS_WITHOUT_MENU = 3;

const inOrder = (meals: Iterable<Meal>): Meal[] => {
  const present = new Set(meals);
  return MEALS.filter((m) => present.has(m));
};

/** One day of a member: every meal of the menu logged or, without a menu for the day, at least three meals. */
export function mealDay(date: string, planned: ReadonlyArray<Meal>, entries: ReadonlyArray<DiaryEntryRecord>) {
  const plannedMeals = inOrder(planned);
  const loggedMeals = inOrder(entries.map((e) => e.meal));
  const mealsComplete = plannedMeals.length > 0 ? plannedMeals.every((m) => loggedMeals.includes(m)) : loggedMeals.length >= MEALS_WITHOUT_MENU;
  return { date, plannedMeals, loggedMeals, mealsComplete };
}

/** Today against the member's targets (RN-INI-PAINEL-003 and -013); null where there is no target. */
export function todayIntake(entries: ReadonlyArray<DiaryEntryRecord>, targets: Targets | null) {
  const total = sumMacros(entries);
  return {
    consumedKcal: total.kcal,
    targetKcal: effectiveKcal(targets),
    carbs: { consumedG: total.carbsG, targetG: targets?.carbsG ?? null },
    protein: { consumedG: total.proteinG, targetG: targets?.proteinG ?? null },
    fat: { consumedG: total.fatG, targetG: targets?.fatG ?? null },
  };
}
