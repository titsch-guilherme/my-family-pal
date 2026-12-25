import type { ViewCard } from '../../../domain/conversation.ts';
import { rangeOf } from './dates.ts';
import { dateLabel, joined, mealLabel, numberLabel, textOf, type Meal } from './labels.ts';
import { MAX_DETAIL, capitalized, clipped, formattedDay, ofMember, type BuildView } from './view-card.ts';

interface Values {
  readonly kcal: number;
  readonly proteinG: number;
  readonly carbsG: number;
  readonly fatG: number;
}

interface FoodDiary {
  readonly date: string;
  readonly entries: ReadonlyArray<{ readonly meal: Meal; readonly name: string }>;
  readonly totals: Values;
  readonly targets: { readonly [value in keyof Values]?: number | null } | null;
  readonly remainingKcal: number | null;
  readonly meals: ReadonlyArray<{ readonly meal: Meal; readonly totalKcal: number }>;
}

interface WeeklyMenu {
  readonly menu: {
    readonly weekStart: string;
    readonly status: 'draft' | 'approved';
    readonly meals: ReadonlyArray<{ readonly date: string; readonly meal: Meal; readonly recipeName?: string; readonly servings: ReadonlyArray<{ readonly memberId: string }> }>;
  } | null;
}

/** In the order of the day. */
const MEALS: readonly Meal[] = ['breakfast', 'lunch', 'afternoon_snack', 'dinner', 'late_snack'];

const STATS = [
  { value: 'kcal', tone: 'energy', unit: 'kcal' },
  { value: 'carbsG', tone: 'carbs', unit: 'g' },
  { value: 'proteinG', tone: 'protein', unit: 'g' },
  { value: 'fatG', tone: 'fat', unit: 'g' },
] as const;

/** Highest of the contract. */
const MAX_RATIO = 2;

export const daySummary: BuildView<FoodDiary> = async ({ result, params }, context, read) => {
  const { locale, today } = context;
  const { date, entries, totals, remainingKcal, meals } = result;
  // A day to come only has what is planned: nothing was eaten.
  if (date > today) return undefined;
  const memberId = String(params.memberId);
  const title = dateLabel(date, context);
  const weekday = formattedDay(date, locale, { weekday: 'long' }).replace('-feira', '');
  const day = formattedDay(date, locale, { weekday: 'long', day: 'numeric', month: 'long' }).replace('-feira', '');
  const base = {
    type: 'view_card',
    kind: 'day_summary',
    title,
    // The title of an older day is already its date.
    subtitle: date === today || title === textOf('goals.dateYesterday', locale) ? day : weekday,
    link: { destination: 'nutrition.diary', ...(memberId === context.member.memberId ? {} : { entityId: memberId }) },
  } as const;
  if (entries.length === 0) {
    // The text of the empty state only speaks of today.
    return date === today ? await ofMember({ ...base, emptyKey: 'assistant.view.empty.day' }, memberId, context, read) : undefined;
  }
  const amount = (value: number, unit: string): string => `${numberLabel(Math.round(value), locale)} ${unit}`;
  // A target in grams has no calories of its own: the service says how many are left.
  const targets = { ...result.targets, kcal: remainingKcal === null ? null : Math.round(remainingKcal + totals.kcal) };
  const stats = STATS.map(({ value, tone, unit }) => {
    const goal = targets[value];
    return {
      labelKey: `assistant.view.stat.${tone}`,
      value: amount(totals[value], unit),
      ...(goal ? { goal: amount(goal, unit), ratio: Math.min(MAX_RATIO, Math.round((totals[value] / goal) * 100) / 100) } : {}),
      tone,
    };
  });
  const rows = MEALS.flatMap((meal) => {
    const names = entries.filter((entry) => entry.meal === meal).map(({ name }) => name);
    if (names.length === 0) return meal === 'late_snack' ? [] : [{ title: mealLabel(meal, locale), state: 'pending' }];
    const total = meals.find((each) => each.meal === meal)?.totalKcal;
    return [{ title: mealLabel(meal, locale), detail: clipped(names.join(', '), MAX_DETAIL), ...(total === undefined ? {} : { trailing: amount(total, 'kcal') }), state: 'done' }];
  });
  return await ofMember({ ...base, stats, rows }, memberId, context, read);
};

export const weekMenu: BuildView<WeeklyMenu> = ({ result: { menu }, params }, { locale }) => {
  // The question about one day is answered in a sentence.
  if (!menu || menu.meals.length === 0 || params.date !== undefined) return Promise.resolve(undefined);
  const named = menu.meals.filter(({ recipeName }) => recipeName).toSorted((a, b) => a.date.localeCompare(b.date) || MEALS.indexOf(a.meal) - MEALS.indexOf(b.meal));
  const planned = MEALS.filter((meal) => named.some((each) => each.meal === meal)).map((meal, index) => (index === 0 ? mealLabel(meal, locale) : mealLabel(meal, locale).toLocaleLowerCase(locale)));
  const rows = [...Map.groupBy(named, ({ date }) => date)].map(([date, meals]) => ({
    title: `${capitalized(formattedDay(date, locale, { weekday: 'short' }).replace('.', ''), locale)} ${Number(date.slice(8))}`,
    detail: clipped(joined(...new Set(meals.map(({ recipeName }) => recipeName))), MAX_DETAIL),
  }));
  const people = new Set(named.flatMap(({ servings }) => servings.map(({ memberId }) => memberId))).size;
  const card: ViewCard = {
    type: 'view_card',
    kind: 'week_menu',
    title: rangeOf(menu.weekStart, locale),
    subtitle: joined(
      new Intl.ListFormat(locale, { type: 'conjunction' }).format(planned),
      people > 0 ? textOf(people === 1 ? 'assistant.view.peopleOne' : 'assistant.view.people', locale, { count: String(people) }) : undefined,
      menu.status === 'draft' ? textOf('menu.statusDraft', locale) : undefined,
    ),
    rows,
    link: { destination: 'nutrition.menu' },
  };
  return Promise.resolve(rows.length > 0 ? card : undefined);
};
