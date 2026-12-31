import type { ProposalContent } from '../../../domain/pending-action.ts';
import { localTime } from '../../../domain/local-date.ts';
import type { ToolContext } from '../../../ports/tools.ts';
import type { Args } from './confirmation-card.ts';
import { dayLabel, joined, mealLabel, numberLabel, portionLabel, textOf, type Meal } from './labels.ts';
import { MAX_TITLE, NONE, macrosOf, measuredFood, plus, times, type Marked, type Values } from './portions.ts';
import type { DescribeProposal } from './proposals.ts';
import { ifFound, invalid, isRefusal, targetOf, type Read, type Refusal } from './reads.ts';

/** Limit of the contract for the name of quick calories. */
const MAX_QUICK_NAME = 60;

interface Restrictions {
  readonly diet: string | null;
  readonly excludedAllergens: readonly string[];
}

/** One item as the model says it: ids and amounts, and never a value of a food. */
interface Asked {
  readonly kind: 'food' | 'recipe' | 'quick' | 'not_found';
  readonly foodId?: string;
  readonly recipeId?: string;
  readonly measureId?: string;
  readonly quantity?: number;
  readonly name?: string;
  readonly quick?: { readonly kcal: number } & Partial<Values>;
}

interface Item {
  readonly shown: ProposalContent['items'][number];
  readonly values?: Values;
  /** Item of the command; missing when it cannot be logged. */
  readonly logged?: Args;
  readonly hasAllergen?: boolean;
}

const kcalOf = ({ kcal }: Values, { locale }: ToolContext): string => `${numberLabel(Math.round(kcal), locale)} kcal`;

const totalOf = (values: Values, context: ToolContext): string => joined(kcalOf(values, context), macrosOf(values, context.locale));

/** The mark says why to look at the item: what it may do to the person comes before how it was measured. */
const flagOf = (marked: Marked, { diet, excludedAllergens }: Restrictions, isDefault: boolean): { readonly hasAllergen: boolean; readonly flag: Pick<Item['shown'], 'flag'> } => {
  const hasAllergen = marked.allergens.some((id) => excludedAllergens.includes(id));
  const isRestricted = hasAllergen || (diet !== null && Boolean(marked.notForDiets?.includes(diet)));
  const flag: 'restriction' | 'default_measure' = isRestricted ? 'restriction' : 'default_measure';
  return { hasAllergen, flag: isRestricted || isDefault ? { flag } : {} };
};

const foodItem = async (read: Read, { foodId, name, measureId, quantity }: Asked, restrictions: Restrictions, context: ToolContext): Promise<Item | Refusal> => {
  if (!foodId) return invalid('An item of the kind "food" needs its foodId.');
  if (!name) return invalid('An item of the kind "food" needs its name, as search_foods returned it.');
  const measured = await measuredFood(read, { foodId, name, ...(measureId ? { measureId } : {}), ...(quantity === undefined ? {} : { quantity }) }, context);
  if (isRefusal(measured)) return measured;
  const { food, portion, values, chosen } = measured;
  const { flag, hasAllergen } = flagOf(food, restrictions, quantity === undefined);
  return { shown: { title: food.name, detail: joined(portion, kcalOf(values, context)), ...flag }, values, logged: { kind: 'food', foodId, ...chosen }, hasAllergen };
};

const recipeItem = async (read: Read, { recipeId, quantity }: Asked, restrictions: Restrictions, context: ToolContext): Promise<Item | Refusal> => {
  if (!recipeId) return invalid('An item of the kind "recipe" needs its recipeId.');
  const recipe = await ifFound(read<Marked & { readonly perServing: Values }>('nutrition', 'GetRecipe', { recipeId }));
  if (!recipe) return invalid(`No recipe has the id ${JSON.stringify(recipeId)}: use only ids that search_recipes returned.`);
  const servings = quantity ?? 1;
  const values = times(recipe.perServing, servings);
  const { flag, hasAllergen } = flagOf(recipe, restrictions, quantity === undefined);
  return {
    shown: { title: recipe.name, detail: joined(portionLabel(servings, 'serving', context), kcalOf(values, context)), ...flag },
    values,
    logged: { kind: 'recipe', recipeId, quantity: servings },
    hasAllergen,
  };
};

const itemOf = (read: Read, asked: Asked, restrictions: Restrictions, context: ToolContext): Promise<Item | Refusal> | Item | Refusal => {
  const { kind, name, quick } = asked;
  switch (kind) {
    case 'food':
      return foodItem(read, asked, restrictions, context);
    case 'recipe':
      return recipeItem(read, asked, restrictions, context);
    case 'quick': {
      if (!quick) return invalid('An item of the kind "quick" needs the calories the person said.');
      const values = { ...NONE, ...quick };
      const called = name?.slice(0, MAX_QUICK_NAME).trim();
      return { shown: { title: called ?? textOf('addFood.quickCalories', context.locale), detail: kcalOf(values, context) }, values, logged: { kind, ...(called ? { quickName: called } : {}), quick: values } };
    }
    case 'not_found':
      return name ? { shown: { title: name, flag: 'not_found' } } : invalid('An item that was not found needs the name the person said.');
  }
};

/** Windows of the day (RN-INI-RESUMO-003): the last minute of each one. */
const MEAL_UNTIL: ReadonlyArray<readonly [until: string, meal: Meal]> = [
  ['04:00', 'late_snack'],
  ['11:00', 'breakfast'],
  ['14:00', 'lunch'],
  ['17:00', 'afternoon_snack'],
  ['22:00', 'dinner'],
];

export const mealAt = (time: string): Meal => MEAL_UNTIL.find(([until]) => time <= until)?.[1] ?? 'late_snack';

/** A meal told in free words, item by item, with the values of the catalog (RF-IA-REGISTRO-001). */
export const proposeMealLog: DescribeProposal = async (args, context, read) => {
  const { locale, today, now, caller } = context;
  const memberId = String(args.memberId);
  const date = String(args.date ?? today);
  if (date > today) return invalid('The diary only takes today and past days.');
  if (!args.meal && date !== today) return invalid('Which meal of that day it was is needed: ask the person.');
  const meal = (args.meal as Meal | undefined) ?? mealAt(localTime(now, caller.timeZone));
  // Who may not see the restrictions of someone may not write in their diary either.
  const [whose, restrictions] = await Promise.all([targetOf(read, context, memberId), read<Restrictions>('nutrition', 'GetDietaryRestrictions', { memberId })]);
  if (isRefusal(whose)) return whose;
  const items: Item[] = [];
  const reasons: string[] = [];
  for (const item of await Promise.all((args.items as readonly Asked[]).map((asked) => itemOf(read, asked, restrictions, context)))) {
    if (!isRefusal(item)) items.push(item);
    else if (item.reason) reasons.push(item.reason);
    else return item;
  }
  // All of them at once: the corrections of a request are few (ADR-0063).
  if (reasons.length > 0) return invalid(reasons.join(' '));
  const day = dayLabel(date, context);
  const saveEnabled = items.every(({ logged }) => logged);
  return {
    content: {
      kind: 'meal_log',
      title: mealLabel(meal, locale),
      subtitle: date === today ? textOf('progress.today', locale, { date: day }) : day,
      ...whose,
      items: items.map(({ shown }) => ({ ...shown, title: shown.title.slice(0, MAX_TITLE) })),
      ...(items.some(({ values }) => values) ? { total: totalOf(items.reduce((sum, { values = NONE }) => plus(sum, values), NONE), context) } : {}),
      ...(items.some(({ hasAllergen }) => hasAllergen) ? { noticeKey: 'assistant.proposal.restrictionNotice', noticeEmphasis: true } : {}),
      saveEnabled,
    },
    commands: [
      {
        name: 'LogFood',
        body: { memberId, date, meal, items: items.flatMap(({ logged }) => (logged ? [logged] : [])) },
        line: `${textOf('recipes.logToDiary', locale)}: ${joined(mealLabel(meal, locale), day)}`,
      },
    ],
    link: { destination: 'nutrition.diary', entityId: memberId },
  };
};
