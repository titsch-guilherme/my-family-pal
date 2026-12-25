// Dates, numbers and sentences of the Home, in the app language.
import { addDays } from '../../../domain/calendar.ts';
import type { DayProgress, Streak } from '../../../domain/panel.ts';
import type { MealSlot } from '../../../domain/meals.ts';
import { t } from './texts.ts';

export const locale = () => (typeof document !== 'undefined' && document.documentElement.lang) || 'pt-BR';

/** "1.240" / "1,240": calories and counts, without decimals. */
export const whole = (n: number): string => new Intl.NumberFormat(locale(), { maximumFractionDigits: 0 }).format(n);

/** "Terça-feira, 8 de dezembro" in the app language and the device time zone (RN-INI-RESUMO-001). */
export function longDate(now: Date): string {
  const text = new Intl.DateTimeFormat(locale(), { weekday: 'long', day: 'numeric', month: 'long' }).format(now);
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** "7 a 13 de dezembro" / "December 7 to 13". */
export function weekRange(weekStart: string): string {
  const start = new Date(`${weekStart}T12:00:00`);
  const end = new Date(start);
  end.setDate(end.getDate() + 6);
  const month = (d: Date) => new Intl.DateTimeFormat(locale(), { month: 'long' }).format(d);
  const day = (d: Date) => String(d.getDate());
  return start.getMonth() === end.getMonth() ? t.home.menuWeekRange(month(start), day(start), day(end)) : t.home.menuWeekRangeTwoMonths(month(start), day(start), month(end), day(end));
}

/** "S", "T", "Q": the initial over each day of the week rows. */
export const dayInitial = (date: string): string => new Intl.DateTimeFormat(locale(), { weekday: 'narrow' }).format(new Date(`${date}T12:00:00`));

export const MEAL_LABEL: Record<MealSlot, () => string> = {
  breakfast: () => t.nutrition.breakfast,
  lunch: () => t.nutrition.lunch,
  afternoon_snack: () => t.nutrition.afternoonSnack,
  dinner: () => t.nutrition.dinner,
  late_snack: () => t.nutrition.lateSnack,
};

/** Names that fit the row of today's meals. */
export const MEAL_SHORT: Record<MealSlot, () => string> = { ...MEAL_LABEL, breakfast: () => t.home.menuBreakfastShort, afternoon_snack: () => t.home.menuSnackShort };

const MEAL_ITEM: Record<MealSlot, () => string> = {
  breakfast: () => t.home.fullDayItemBreakfast,
  lunch: () => t.home.fullDayItemLunch,
  afternoon_snack: () => t.home.fullDayItemAfternoonSnack,
  dinner: () => t.home.fullDayItemDinner,
  late_snack: () => t.home.fullDayItemLateSnack,
};

export const mealCount = (n: number): string => (n === 1 ? t.home.memberMealsOne : t.home.memberMeals(whole(n)));

/** "Falta o jantar e o treino": what the day of whoever is using the app still asks (RN-INI-PAINEL-008). */
export function missingText(day: DayProgress, training: boolean): string {
  if (day.complete) return t.home.fullDayDone;
  const meals = day.missingMeals.length || day.missingAnyMeals;
  const workout = !day.missingWorkout ? null : training ? t.home.fullDayItemFinishWorkout : t.home.fullDayItemWorkout;
  if (meals > 1) {
    if (workout) return t.home.fullDayMissingMealsAndWorkout(whole(meals));
    return day.done === 0 && !day.missingMeals.length ? t.home.fullDayLogMeals(whole(meals)) : t.home.fullDayMissingMeals(whole(meals));
  }
  const meal = meals === 0 ? null : day.missingMeals[0] ? MEAL_ITEM[day.missingMeals[0]]() : t.home.memberMealsOne;
  if (meal && workout) return t.home.fullDayMissingTwo(meal, workout);
  return t.home.fullDayMissingOne(meal ?? workout ?? t.home.fullDayItemWorkout);
}

export const dayCount = (n: number): string => (n === 1 ? t.home.streakDay : t.home.streakDays(whole(n)));

/** Second line of the streak: today done, what comes next or, at zero, the record (never a reproach). */
export function streakText(streak: Streak, best: number): string {
  if (streak.todayComplete) return t.home.streakToday;
  if (streak.days > 0 || best === 1) return t.home.streakNext(whole(streak.days + 1));
  return best > 0 ? t.home.streakRecord(whole(best)) : t.home.streakFirst;
}

/** The sentence of the celebration; `null` when the catalog has none for the case (first day, without a workout). */
export function celebrationText(days: number, workout: boolean): string | null {
  if (days > 1) return workout ? t.home.celebrateBody(whole(days)) : t.home.celebrateBodyMeals(whole(days));
  return workout ? t.home.celebrateBodyOne : null;
}

/** "5 de dezembro" / "December 5", in the device time zone. */
export const dayMonth = (iso: string): string => new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'long' }).format(new Date(iso));

/** "Hoje", "Amanhã" or the weekday ("Quinta-feira") of the next workout. */
export function workoutWhen(inDays: number, now: Date): string {
  if (inDays < 2) return inDays === 0 ? t.nutrition.today : t.nutrition.tomorrow;
  const text = new Intl.DateTimeFormat(locale(), { weekday: 'long' }).format(addDays(now, inDays));
  return text.charAt(0).toUpperCase() + text.slice(1);
}
