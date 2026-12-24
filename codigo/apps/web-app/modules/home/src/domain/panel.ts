// The widgets of the Home panel (RN-INI-PAINEL-003 to -010, -014): pure rules over the two summaries, the week's menu and
// the members of the family. Texts, colours and routes belong to the screen.
import { addDays, localDate, weekStartOf } from './calendar.ts';
import { currentWindow, MEAL_ORDER, nextMeal, type MealSlot, type NextMeal, type WeekMenu } from './meals.ts';
import type { HomeHealthSummary, HomeNutritionSummary, MemberHealth, MemberNutrition } from './summaries.ts';

/** A member as the Family screen lists them (QRY-ListFamilyMembers), in its order. */
export interface PanelMember {
  readonly memberId: string;
  readonly displayName: string;
  readonly kind: 'adult' | 'dependent';
  readonly status: 'pending' | 'active' | 'removed';
}

/** Members on the panel (RN-INI-PAINEL-010): the active ones, whoever is using the app first, then the Family order. */
export function panelMembers(members: readonly PanelMember[], me: string): PanelMember[] {
  const active = members.filter((m) => m.status === 'active');
  return [...active.filter((m) => m.memberId === me), ...active.filter((m) => m.memberId !== me)];
}

const byMember = <T extends { readonly memberId: string }>(rows: readonly T[]): ReadonlyMap<string, T> => new Map(rows.map((r) => [r.memberId, r]));
const dayOf = <T extends { readonly date: string }>(days: readonly T[] | undefined, date: string): T | undefined => days?.find((d) => d.date === date);
const inDayOrder = (meals: readonly MealSlot[]): MealSlot[] => MEAL_ORDER.filter((m) => meals.includes(m));

/** Meals that make a day without a menu complete, and the ones its ring counts to (RN-INI-PAINEL-008 and -003). */
const MEALS_WITHOUT_MENU = 3;
const RING_MEALS_WITHOUT_MENU = 4;

/**
 * What the day of a member asks (RN-INI-PAINEL-008). `health` undefined: Health is hidden in this environment, only the
 * diary counts. A module that failed never gets here: the widget shows the error (INI-P-24).
 */
export interface DayProgress {
  readonly done: number;
  readonly total: number;
  /** Meals of the menu still to log, in the order of the day. */
  readonly missingMeals: readonly MealSlot[];
  /** Without a menu: how many more meals the day needs. */
  readonly missingAnyMeals: number;
  readonly missingWorkout: boolean;
  readonly complete: boolean;
}

export function dayProgress(date: string, nutrition: MemberNutrition | undefined, health?: MemberHealth): DayProgress {
  const meals = dayOf(nutrition?.days, date);
  const training = dayOf(health?.days, date);
  const planned = meals?.plannedMeals ?? [];
  const logged = meals?.loggedMeals ?? [];
  const missingMeals = inDayOrder(planned.filter((m) => !logged.includes(m)));
  const mealsTotal = planned.length || MEALS_WITHOUT_MENU;
  const mealsDone = planned.length ? planned.length - missingMeals.length : Math.min(logged.length, MEALS_WITHOUT_MENU);
  const workoutAsked = training?.workoutRequired ?? false;
  const missingWorkout = workoutAsked && !training?.workoutComplete;
  return {
    done: mealsDone + (workoutAsked && !missingWorkout ? 1 : 0),
    total: mealsTotal + (workoutAsked ? 1 : 0),
    missingMeals,
    missingAnyMeals: planned.length ? 0 : mealsTotal - mealsDone,
    missingWorkout,
    complete: (meals?.mealsComplete ?? false) && !missingWorkout,
  };
}

export interface DiaryRing {
  readonly member: PanelMember;
  readonly consumedKcal: number;
  readonly targetKcal: number | null;
  readonly loggedMeals: number;
  /** Meals the ring counts to without a target: the ones of the day's menu, or 4. */
  readonly mealsOfDay: number;
  /** 0 to 1: calories over the target or, without a target, meals over the ones of the day. */
  readonly progress: number;
  /** The day is complete: the ring gets the tick (RF-INI-PAINEL-007 C01). */
  readonly dayComplete: boolean;
}

/** Family diary (RN-INI-PAINEL-003). `health` null: not known (it failed), so no ring gets the tick. */
export function diaryRings(members: readonly PanelMember[], nutrition: HomeNutritionSummary, health: HomeHealthSummary | null | undefined): DiaryRing[] {
  const food = byMember(nutrition.members);
  const training = byMember(health?.members ?? []);
  return members.map((member) => {
    const mine = food.get(member.memberId);
    const day = dayOf(mine?.days, nutrition.date);
    const consumedKcal = mine?.today.consumedKcal ?? 0;
    const targetKcal = mine?.today.targetKcal ?? null;
    const loggedMeals = day?.loggedMeals.length ?? 0;
    const mealsOfDay = day?.plannedMeals.length || RING_MEALS_WITHOUT_MENU;
    // From the whole numbers the screen shows: "1.800 de 1.800" is the target reached, not 99.9% of it (DIV-378).
    const share = targetKcal ? Math.round(consumedKcal) / Math.round(targetKcal) : loggedMeals / mealsOfDay;
    return {
      member,
      consumedKcal,
      targetKcal,
      loggedMeals,
      mealsOfDay,
      progress: Math.min(1, share),
      dayComplete: health !== null && dayProgress(nutrition.date, mine, training.get(member.memberId)).complete,
    };
  });
}

/** Nobody logged a meal yet: the diary has nothing to show (RN-INI-PAINEL-011, empty state). */
export const diaryIsEmpty = (nutrition: HomeNutritionSummary): boolean =>
  !nutrition.setup.loggedAnyMeal && nutrition.members.every((m) => m.days.every((d) => d.loggedMeals.length === 0));

export interface TodayMenu {
  readonly draft: boolean;
  readonly meals: readonly { readonly meal: MealSlot; readonly recipeName: string; readonly state: 'past' | 'next' | 'later' }[];
  /** May be tomorrow's, after the last meal of today. */
  readonly next: NextMeal | null;
}

/** Today's menu (RN-INI-PAINEL-004). `null`: the current week has no menu. */
export function todayMenu(menus: readonly (WeekMenu | null)[], now: Date): TodayMenu | null {
  const week = menus.find((m) => m?.weekStart === weekStartOf(now));
  if (!week) return null;
  const today = localDate(now);
  const next = nextMeal(menus, now);
  const current = currentWindow(now);
  // Until 4:00 the window is still the previous evening's: nothing of today has passed.
  const from = current.date === today ? MEAL_ORDER.indexOf(current.slot) : 0;
  const meals = MEAL_ORDER.flatMap((slot, i) => {
    const hit = week.meals.find((m) => m.date === today && m.meal === slot);
    if (!hit) return [];
    const isNext = next?.meal.date === today && next.meal.meal === slot;
    return [{ meal: slot, recipeName: hit.recipeName, state: isNext ? ('next' as const) : i < from ? ('past' as const) : ('later' as const) }];
  });
  return { draft: week.status === 'draft', meals, next };
}

export interface TodayWorkouts {
  readonly rows: readonly { readonly member: PanelMember; readonly state: 'rest' | 'scheduled' | 'in_progress' | 'done'; readonly workoutName: string | null; readonly time: string | null }[];
  readonly done: number;
  /** Workouts of the day: rest does not count. */
  readonly total: number;
  /** The open session of whoever is using the app, for "Voltar ao treino". */
  readonly inProgress: { readonly workoutId: string | null; readonly sessionId: string | null } | null;
}

/** Today's workout (RN-INI-PAINEL-005). `null`: nobody has a plan. */
export function todayWorkouts(members: readonly PanelMember[], health: HomeHealthSummary, me: string): TodayWorkouts | null {
  const training = byMember(health.members);
  const rows = members.flatMap((member) => {
    const today = training.get(member.memberId)?.today;
    return !today || today.state === 'no_plan' ? [] : [{ member, state: today.state, workoutName: today.workoutName, time: today.time }];
  });
  if (!rows.length) return null;
  const mine = training.get(me)?.today;
  return {
    rows,
    done: rows.filter((r) => r.state === 'done').length,
    total: rows.filter((r) => r.state !== 'rest').length,
    inProgress: mine?.state === 'in_progress' ? { workoutId: mine.workoutId, sessionId: mine.sessionId } : null,
  };
}

/** The seven dates of the current week, Monday first. */
export function weekDates(now: Date): string[] {
  const monday = new Date(`${weekStartOf(now)}T12:00:00`);
  return Array.from({ length: 7 }, (_, i) => localDate(addDays(monday, i)));
}

export interface TrainingWeek {
  readonly total: number;
  readonly days: readonly { readonly date: string; readonly members: readonly PanelMember[] }[];
}

/** Week of workouts (RN-INI-PAINEL-006): sessions of the week and who trained on each day. */
export function trainingWeek(members: readonly PanelMember[], health: HomeHealthSummary, now: Date): TrainingWeek {
  const training = byMember(health.members);
  const sessions = (member: PanelMember, date: string) => dayOf(training.get(member.memberId)?.days, date)?.sessions ?? 0;
  const dates = weekDates(now);
  return {
    total: dates.reduce((sum, date) => sum + members.reduce((n, m) => n + sessions(m, date), 0), 0),
    days: dates.map((date) => ({ date, members: members.filter((m) => sessions(m, date) > 0) })),
  };
}

export interface GoalWidget {
  readonly member: PanelMember;
  readonly mine: boolean;
  readonly title: string;
  readonly percentComplete: number;
  /** Active goals of the other members ("+N da família"). */
  readonly others: number;
}

/** Goals (RN-INI-PAINEL-007): mine with the most progress or, without one, the first of another member. `null`: none. */
export function goalWidget(members: readonly PanelMember[], health: HomeHealthSummary, me: string): GoalWidget | null {
  const training = byMember(health.members);
  const goalOf = (m: PanelMember) => training.get(m.memberId)?.topGoal;
  const shown = members.find((m) => m.memberId === me && goalOf(m)) ?? members.find((m) => goalOf(m));
  const goal = shown && goalOf(shown);
  if (!shown || !goal) return null;
  const others = members.filter((m) => m.memberId !== shown.memberId).reduce((n, m) => n + (training.get(m.memberId)?.activeGoals ?? 0), 0);
  return { member: shown, mine: shown.memberId === me, title: goal.title, percentComplete: goal.percentComplete, others };
}

export interface CompleteRun {
  readonly days: number;
  /** Every day of the period is complete: the run may start before what was read. */
  readonly openEnded: boolean;
}

/** Complete days in a row that end on `last`, as far back as the period goes. */
function completeRun(me: string, nutrition: HomeNutritionSummary, health: HomeHealthSummary | undefined, last: string): CompleteRun {
  const food = byMember(nutrition.members).get(me);
  const training = byMember(health?.members ?? []).get(me);
  const dates = (food?.days ?? []).map((d) => d.date).filter((d) => d <= last).reverse();
  const lost = dates.findIndex((date) => !dayProgress(date, food, training).complete);
  return { days: lost === -1 ? dates.length : lost, openEnded: dates.length > 0 && lost === -1 };
}

/** An earlier period: what it adds to a streak that reached its first day. */
export const earlierRun = (me: string, nutrition: HomeNutritionSummary, health: HomeHealthSummary | undefined): CompleteRun => completeRun(me, nutrition, health, nutrition.date);

export interface Streak extends CompleteRun {
  readonly todayComplete: boolean;
}

/** Streak of whoever is using the app (RN-INI-PAINEL-009): complete days in a row up to yesterday, plus today when complete. */
export function streakOf(me: string, nutrition: HomeNutritionSummary, health: HomeHealthSummary | undefined): Streak {
  const yesterday = localDate(addDays(new Date(`${nutrition.date}T12:00:00`), -1));
  const before = completeRun(me, nutrition, health, yesterday);
  const todayComplete = dayProgress(nutrition.date, byMember(nutrition.members).get(me), byMember(health?.members ?? []).get(me)).complete;
  return { days: before.days + (todayComplete ? 1 : 0), todayComplete, openEnded: before.openEnded };
}

/** The largest of the record kept and the streak now (INI-P-21). */
export const bestStreak = (kept: number | undefined, streak: { readonly days: number }): number => Math.max(kept ?? 0, streak.days);

/** Days of the current week every adult completed (RN-INI-PAINEL-009, "Semana da família"). */
export function familyWeek(members: readonly PanelMember[], nutrition: HomeNutritionSummary, health: HomeHealthSummary | undefined, now: Date): number {
  const adults = members.filter((m) => m.kind === 'adult');
  const food = byMember(nutrition.members);
  const training = byMember(health?.members ?? []);
  if (!adults.length) return 0;
  return weekDates(now).filter((date) => date <= nutrition.date && adults.every((m) => dayProgress(date, food.get(m.memberId), training.get(m.memberId)).complete)).length;
}

export interface MenuWeek {
  readonly weekStart: string;
  readonly draft: boolean;
  readonly logged: number;
  readonly total: number;
  readonly days: readonly { readonly date: string; readonly today: boolean; readonly meals: readonly { readonly meal: MealSlot; readonly logged: boolean }[] }[];
  /** Main meals of the next day, from next week's menu on a Sunday. */
  readonly tomorrow: { readonly lunch: string | null; readonly dinner: string | null };
}

/** Week's menu (RN-INI-PAINEL-014), with what whoever is using the app already logged. `null`: the week has no menu. */
export function menuWeek(menus: readonly (WeekMenu | null)[], nutrition: HomeNutritionSummary, me: string, now: Date): MenuWeek | null {
  const week = menus.find((m) => m?.weekStart === weekStartOf(now));
  if (!week) return null;
  const food = byMember(nutrition.members).get(me);
  const today = localDate(now);
  const days = weekDates(now).map((date) => {
    const logged = dayOf(food?.days, date)?.loggedMeals ?? [];
    const planned = inDayOrder(week.meals.filter((m) => m.date === date).map((m) => m.meal));
    return { date, today: date === today, meals: planned.map((meal) => ({ meal, logged: logged.includes(meal) })) };
  });
  const meals = days.flatMap((d) => d.meals);
  const next = localDate(addDays(now, 1));
  const dish = (slot: MealSlot) => menus.flatMap((m) => m?.meals ?? []).find((m) => m.date === next && m.meal === slot)?.recipeName ?? null;
  return { weekStart: week.weekStart, draft: week.status === 'draft', logged: meals.filter((m) => m.logged).length, total: meals.length, days, tomorrow: { lunch: dish('lunch'), dinner: dish('dinner') } };
}

export type PanelSlot = 'diary' | 'menuToday' | 'workoutToday' | 'celebration' | 'fullDay' | 'streak' | 'menuWeek' | 'workoutWeek' | 'goals';

/** Reading order of the widgets, the same at every size (RN-INI-PAINEL-002), without the ones of a module hidden here. */
export function panelOrder(launched: { readonly diary: boolean; readonly menu: boolean; readonly workouts: boolean; readonly goals: boolean }): PanelSlot[] {
  const { diary, menu, workouts, goals } = launched;
  const slots: ReadonlyArray<readonly [PanelSlot, boolean]> = [
    ['diary', diary],
    ['menuToday', menu],
    ['workoutToday', workouts],
    ['celebration', diary],
    ['fullDay', diary],
    ['streak', diary],
    // The week's menu counts the meals logged in the diary.
    ['menuWeek', menu && diary],
    ['workoutWeek', workouts],
    ['goals', goals],
  ];
  return slots.filter(([, shown]) => shown).map(([slot]) => slot);
}

/** Every adult completed the day (RN-INI-PAINEL-010). */
export const diaryDone = (rings: readonly DiaryRing[]): boolean => {
  const adults = rings.filter((r) => r.member.kind === 'adult');
  return adults.length > 0 && adults.every((r) => r.dayComplete);
};

/**
 * Today of whoever is using the app: `undefined` while (or if) one of the two modules has no answer, never a partial
 * number (INI-P-24). Without Workouts in the environment only the diary counts (`health: 'hidden'`).
 */
export function todayOf(me: string, nutrition: HomeNutritionSummary | undefined, health: HomeHealthSummary | undefined | 'hidden'): DayProgress | undefined {
  if (!nutrition || !health) return undefined;
  return dayProgress(nutrition.date, byMember(nutrition.members).get(me), health === 'hidden' ? undefined : byMember(health.members).get(me));
}

/** Once a day (RN-INI-PAINEL-008): the day is complete and it was not celebrated yet on this device. */
export const celebratesNow = (day: DayProgress | undefined, today: string, lastCelebrated: string | null): boolean => day?.complete === true && lastCelebrated !== today;

export interface EnergyToday {
  readonly consumedKcal: number;
  readonly targetKcal: number;
  readonly over: boolean;
  /** How much is left, or how much it went over. */
  readonly differenceKcal: number;
}

/** Day summary of whoever is using the app (RN-INI-PAINEL-012); `null` without a calorie target. */
export function energyToday(me: string, nutrition: HomeNutritionSummary): EnergyToday | null {
  const mine = byMember(nutrition.members).get(me)?.today;
  if (!mine?.targetKcal) return null;
  const { consumedKcal, targetKcal } = mine;
  return { consumedKcal, targetKcal, over: consumedKcal > targetKcal, differenceKcal: Math.abs(targetKcal - consumedKcal) };
}
