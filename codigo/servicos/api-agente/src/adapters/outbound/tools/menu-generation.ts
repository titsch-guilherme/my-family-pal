import type { Locale } from '../../../domain/message-request.ts';
import type { ToolContext } from '../../../ports/tools.ts';
import { FOOD_TRAITS } from './card-lines.generated.ts';
import { TO_CONFIRM, card, type Args } from './confirmation-card.ts';
import { joined, mealLabel, textOf, type Meal } from './labels.ts';
import { menuOf, mondayOf, rangeOf } from './menu.ts';
import { invalid, isRefusal, type Read, type Refusal } from './reads.ts';
import type { DescribeDirect } from './results.ts';

const WEEKDAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'] as const;
type Weekday = (typeof WEEKDAYS)[number];

type Constraint =
  | { readonly type: 'exclude_category'; readonly categoryId: string }
  | { readonly type: 'exclude_food'; readonly foodId: string }
  | { readonly type: 'pin_recipe'; readonly recipeId: string; readonly weekday: Weekday; readonly meal: Meal }
  | { readonly type: 'max_prep_minutes'; readonly minutes: number; readonly weekdays?: readonly Weekday[] };

/** 2024-01-01 was a Monday. */
const weekdayLabel = (weekday: Weekday, locale: Locale, style: 'long' | 'short'): string =>
  new Intl.DateTimeFormat(locale, { weekday: style, timeZone: 'UTC' }).format(new Date(Date.UTC(2024, 0, 1 + WEEKDAYS.indexOf(weekday))));

const requestLabel = async (read: Read, constraint: Constraint, locale: Locale): Promise<string> => {
  switch (constraint.type) {
    case 'exclude_category':
      return `− ${FOOD_TRAITS.categories[constraint.categoryId]?.[locale] ?? constraint.categoryId}`;
    case 'exclude_food':
      return `− ${(await read<{ name: string }>('nutrition', 'GetFood', { foodId: constraint.foodId })).name}`;
    case 'pin_recipe': {
      const { recipeId, weekday, meal } = constraint;
      const { name } = await read<{ name: string }>('nutrition', 'GetRecipe', { recipeId });
      return `${mealLabel(meal, locale)}, ${weekdayLabel(weekday, locale, 'long')}: ${name}`;
    }
    case 'max_prep_minutes': {
      const { minutes, weekdays } = constraint;
      const days = WEEKDAYS.filter((each) => weekdays?.includes(each)).map((each) => weekdayLabel(each, locale, 'short'));
      return `≤ ${textOf('recipes.minutes', locale, { count: String(minutes) })}${days.length > 0 ? ` (${days.join(', ')})` : ''}`;
    }
  }
};

/** What is asked of the week, in words, and the menu it would replace. */
const askedOf = async (read: Read, args: Args, context: ToolContext) => {
  const { locale, today } = context;
  // Any day says which week it is, and the card tells the person the week (DIV-2779).
  const weekStart = mondayOf(String(args.weekStart));
  if (weekStart < mondayOf(today)) return invalid('That week is over: a menu is only made for this week or a later one.');
  const { includeLateSnack, constraints = [] } = (args.options ?? {}) as { readonly includeLateSnack?: boolean; readonly constraints?: readonly Constraint[] };
  const [replaced, requests] = await Promise.all([menuOf(read, weekStart), Promise.all(constraints.map((constraint) => requestLabel(read, constraint, locale)))]);
  return { weekStart, range: rangeOf(weekStart, context), replaced, requests, extras: includeLateSnack ? [`+ ${mealLabel('late_snack', locale)}`] : [] };
};

/** The service chooses the recipes and the portions (ADR-0050): the assistant only passes on what was asked. */
export const generateWeeklyMenu: DescribeDirect = async (args, context, read) => {
  const { locale } = context;
  const asked = await askedOf(read, args, context);
  if (isRefusal(asked)) return asked;
  if (asked.replaced) return TO_CONFIRM;
  const { weekStart, range, requests, extras } = asked;
  return {
    title: 'menu.generate',
    value: joined(range, ...extras, ...requests),
    result: { title: textOf('menu.title', locale), meta: joined(range, textOf('menu.statusDraft', locale), ...extras), link: { destination: 'nutrition.menu', entityId: weekStart } },
    added: { weekStart },
    requests,
  };
};

/** Without a menu in that week nothing is lost: this card is only for a list of changes. */
export const confirmGenerateWeeklyMenu = card(async (read, args, context) => {
  const asked: Awaited<ReturnType<typeof askedOf>> | Refusal = await askedOf(read, args, context);
  if (isRefusal(asked)) return asked;
  const { weekStart, range, replaced, requests, extras } = asked;
  const asks = [...extras, ...requests];
  const changes = asks.map((extra) => ['change', extra] as const);
  if (!replaced) return { level: 'simple', title: 'menu.generate', details: [['data', range], ...changes], note: joined(range, ...asks), accepted: { weekStart }, requests };
  return {
    level: 'simple',
    title: 'menu.replaceWeekTitle',
    params: { range },
    details: [...changes, ['effect', { text: replaced.status === 'approved' ? 'menu.replaceApprovedHint' : 'menu.replaceDraftHint' }]],
    confirm: 'menu.replace',
    ...(asks.length > 0 ? { note: joined(...asks) } : {}),
    accepted: { weekStart, replaceExisting: true },
    requests,
  };
});
