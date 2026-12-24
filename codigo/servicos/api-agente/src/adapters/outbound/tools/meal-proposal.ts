import type { ProposalContent, SavedLink } from '../../../domain/pending-action.ts';
import { localTime } from '../../../domain/local-date.ts';
import type { ToolContext } from '../../../ports/tools.ts';
import { UNIVERSAL_PORTIONS } from './card-lines.generated.ts';
import type { Args } from './confirmation-card.ts';
import { dayLabel, joined, mealLabel, numberLabel, portionLabel, textOf, type Meal } from './labels.ts';
import { invalid, isRefusal, targetOf, type Read, type Refusal } from './reads.ts';

/** What a proposal shows, and the command that saves exactly that. */
export interface Proposed {
  readonly content: ProposalContent;
  readonly body: Args;
  /** For the record of actions: no health value (RN-IA-LIMITES-015). */
  readonly line: string;
  readonly link: SavedLink;
}

export type DescribeProposal = (args: Args, context: ToolContext, read: Read) => Promise<Proposed | Refusal>;

interface Values {
  readonly kcal: number;
  readonly proteinG: number;
  readonly carbsG: number;
  readonly fatG: number;
}

interface Marked {
  readonly name: string;
  readonly allergens: readonly string[];
  readonly notForDiets?: readonly string[];
}

interface Food extends Marked {
  readonly state: 'solid' | 'liquid';
  readonly per100: Values;
  readonly measures: ReadonlyArray<{ readonly measureId?: string; readonly kind: string; readonly name?: string; readonly baseAmount: number }>;
  readonly defaultMeasureId?: string | null;
}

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

const NONE: Values = { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 };

/** Limit of the contract for a line of the card. */
const MAX_LINE = 120;

const tenth = (value: number): number => Math.round((value + Number.EPSILON) * 10) / 10;

const combine = (values: Values, other: Values, by: (a: number, b: number) => number): Values => ({
  kcal: tenth(by(values.kcal, other.kcal)),
  proteinG: tenth(by(values.proteinG, other.proteinG)),
  carbsG: tenth(by(values.carbsG, other.carbsG)),
  fatG: tenth(by(values.fatG, other.fatG)),
});

/** As the service does when it logs the item. */
const times = (values: Values, factor: number): Values => combine(values, NONE, (value) => value * factor);

const kcalOf = ({ kcal }: Values, { locale }: ToolContext): string => `${numberLabel(Math.round(kcal), locale)} kcal`;

const totalOf = (values: Values, context: ToolContext): string => {
  const grams = (value: number): string => numberLabel(Math.round(value), context.locale);
  return joined(kcalOf(values, context), textOf('recipes.macroLine', context.locale, { protein: grams(values.proteinG), carbs: grams(values.carbsG), fat: grams(values.fatG) }));
};

/** The mark says why to look at the item: what it may do to the person comes before how it was measured. */
const flagOf = (marked: Marked, { diet, excludedAllergens }: Restrictions, isDefault: boolean): { readonly hasAllergen: boolean; readonly flag: Pick<Item['shown'], 'flag'> } => {
  const hasAllergen = marked.allergens.some((id) => excludedAllergens.includes(id));
  const isRestricted = hasAllergen || (diet !== null && Boolean(marked.notForDiets?.includes(diet)));
  const flag: 'restriction' | 'default_measure' = isRestricted ? 'restriction' : 'default_measure';
  return { hasAllergen, flag: isRestricted || isDefault ? { flag } : {} };
};

const measureOf = ({ state, measures }: Food, measureId: string): { readonly name: string; readonly baseAmount: number } | undefined => {
  const own = measures.find((each) => each.measureId === measureId);
  if (own) return { name: own.name ?? own.kind, baseAmount: own.baseAmount };
  const universal = UNIVERSAL_PORTIONS[measureId];
  return universal?.unit === (state === 'liquid' ? 'mL' : 'g') ? { name: measureId, baseAmount: universal.baseAmount } : undefined;
};

const foodItem = async (read: Read, { foodId, measureId, quantity }: Asked, restrictions: Restrictions, context: ToolContext): Promise<Item | Refusal> => {
  if (!foodId) return invalid('An item of the kind "food" needs its foodId.');
  if (measureId && quantity === undefined) return invalid('With a measure, the quantity is needed. Without both, the default measure of the food is used.');
  const food = await read<Food>('nutrition', 'GetFood', { foodId });
  const { locale } = context;
  const plain = food.state === 'liquid' ? 'milliliter' : 'gram';
  const standard = food.defaultMeasureId;
  if (!measureId && !standard && quantity !== undefined) return invalid(`${JSON.stringify(food.name)} has no default measure: say in which one the quantity is.`);
  // Without a default measure of its own, it is 100 g or mL (RN-ALI-ALIMENTO-013).
  const [chosen, amount] = [measureId ?? standard ?? plain, quantity ?? (standard ? 1 : 100)];
  const measure = measureOf(food, chosen);
  if (!measure) {
    const known = [...food.measures.flatMap((each) => (each.measureId ? [each.measureId] : [])), plain];
    return invalid(`${JSON.stringify(food.name)} does not have this measure. The ones it has: ${known.join(', ')}.`);
  }
  const base = amount * measure.baseAmount;
  const values = times(food.per100, base / 100);
  const portion = portionLabel(amount, measure.name, locale);
  const { flag, hasAllergen } = flagOf(food, restrictions, quantity === undefined);
  return {
    shown: { title: food.name, detail: joined(chosen === plain ? portion : `${portion} (${numberLabel(base, locale)} ${food.state === 'liquid' ? 'mL' : 'g'})`, kcalOf(values, context)), ...flag },
    values,
    logged: { kind: 'food', foodId, measureId: chosen, quantity: amount },
    hasAllergen,
  };
};

const recipeItem = async (read: Read, { recipeId, quantity }: Asked, restrictions: Restrictions, context: ToolContext): Promise<Item | Refusal> => {
  if (!recipeId) return invalid('An item of the kind "recipe" needs its recipeId.');
  const recipe = await read<Marked & { readonly perServing: Values }>('nutrition', 'GetRecipe', { recipeId });
  const servings = quantity ?? 1;
  const values = times(recipe.perServing, servings);
  const { flag, hasAllergen } = flagOf(recipe, restrictions, quantity === undefined);
  return {
    shown: { title: recipe.name, detail: joined(portionLabel(servings, 'serving', context.locale), kcalOf(values, context)), ...flag },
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
      return { shown: { title: name ?? textOf('addFood.quickCalories', context.locale), detail: kcalOf(values, context) }, values, logged: { kind, ...(name ? { quickName: name } : {}), quick: values } };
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
  for (const item of await Promise.all((args.items as readonly Asked[]).map((asked) => itemOf(read, asked, restrictions, context)))) {
    if (isRefusal(item)) return item;
    items.push(item);
  }
  const day = dayLabel(date, context);
  const saveEnabled = items.every(({ logged }) => logged);
  return {
    content: {
      kind: 'meal_log',
      title: mealLabel(meal, locale),
      subtitle: date === today ? textOf('progress.today', locale, { date: day }) : day,
      ...whose,
      items: items.map(({ shown }) => ({ ...shown, title: shown.title.slice(0, MAX_LINE) })),
      ...(items.some(({ values }) => values) ? { total: totalOf(items.reduce((sum, { values = NONE }) => combine(sum, values, (a, b) => a + b), NONE), context) } : {}),
      ...(items.some(({ hasAllergen }) => hasAllergen) ? { noticeKey: 'assistant.proposal.restrictionNotice', noticeEmphasis: true } : {}),
      saveEnabled,
    },
    body: { memberId, date, meal, items: items.flatMap(({ logged }) => (logged ? [logged] : [])) },
    line: `${textOf('recipes.logToDiary', locale)}: ${joined(mealLabel(meal, locale), day)}`,
    link: { destination: 'nutrition.diary', entityId: memberId },
  };
};

/** By command. */
export const PROPOSALS: Readonly<Record<string, DescribeProposal>> = {
  LogFood: proposeMealLog,
};
