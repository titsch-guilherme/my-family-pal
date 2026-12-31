// Foods made of other foods (RF-ALI-ALIMENTO-018, RF-ALI-ALIMENTO-021).
import type { ToolContext } from '../../../ports/tools.ts';
import { FOOD_TRAITS } from './card-lines.generated.ts';
import { arrow, ingredientChanges, type Ingredient, type RecipeIngredient } from './foods.ts';
import { foodAmountLabel, joined, mealLabel, numberLabel, portionLabel, textOf, type Meal } from './labels.ts';
import { NONE, macrosOf, measuredFood, type Values } from './portions.ts';
import { invalid, isRefusal, type Read, type Refusal } from './reads.ts';
import type { DescribeDirect } from './results.ts';

interface AskedComposite {
  readonly name: string;
  readonly category?: string;
  readonly servingName: string;
  readonly servings?: number;
  readonly ingredients: readonly Ingredient[];
  readonly menuMeals?: readonly Meal[];
}

interface Composite {
  readonly foodId: string;
  readonly name: string;
  readonly category: string | null;
  readonly composition?: { readonly servingName: string; readonly servings?: number; readonly ingredients: readonly RecipeIngredient[] };
}

/** Each ingredient is a read, and the contract takes 60: not all at once, for the limit of requests of the services. */
const AT_ONCE = 10;

const MACROS = ['kcal', 'proteinG', 'carbsG', 'fatG'] as const;

/** The measures may be asked by their names, as the searches say them. What the food already uses is not read again: it may be of a food since deleted. */
const withMeasureIds = async (read: Read, asked: readonly Ingredient[], before: readonly RecipeIngredient[], context: ToolContext): Promise<Ingredient[] | Refusal> => {
  const saved: Ingredient[] = [];
  for (let start = 0; start < asked.length; start += AT_ONCE) {
    const found = await Promise.all(
      asked.slice(start, start + AT_ONCE).map(async (ingredient) => {
        const { foodId, measureId, quantity } = ingredient;
        if (before.some((known) => known.foodId === foodId && known.measureId === measureId)) return ingredient;
        const measured = await measuredFood(read, { foodId, measureId, quantity }, context);
        return isRefusal(measured) ? measured : { foodId, ...measured.chosen };
      }),
    );
    for (const each of found) {
      if (isRefusal(each)) return each;
      saved.push(each);
    }
  }
  return saved;
};

const categoryLabel = (id: string, { locale }: ToolContext): string => FOOD_TRAITS.categories[id]?.[locale] ?? id;

/** What a serving has and what goes in it, as the service will calculate: nothing of it is told by the client. */
export const createCompositeFood: DescribeDirect = async (args, context, read) => {
  const { locale } = context;
  const { name, category, servingName, servings = 1, ingredients, menuMeals = [] } = args as unknown as AskedComposite;
  const lines: string[] = [];
  const saved: Ingredient[] = [];
  let sum = NONE;
  let amount = 0;
  for (let start = 0; start < ingredients.length; start += AT_ONCE) {
    for (const measured of await Promise.all(ingredients.slice(start, start + AT_ONCE).map(({ foodId, measureId, quantity }) => measuredFood(read, { foodId, measureId, quantity }, context)))) {
      if (isRefusal(measured)) return measured;
      const { food, portion, base, chosen } = measured;
      lines.push(`${food.name} ${portion}`);
      saved.push({ foodId: ingredients[saved.length]?.foodId as string, ...chosen });
      amount += base;
      sum = Object.fromEntries(MACROS.map((macro) => [macro, sum[macro] + (food.per100[macro] * base) / 100])) as unknown as Values;
    }
  }
  const serving = Object.fromEntries(MACROS.map((macro) => [macro, sum[macro] / servings])) as unknown as Values;
  const meta = joined(
    `${textOf('foods.compositeServing', locale, { serving: servingName, amount: foodAmountLabel(amount / servings, 'g', context) })}: ${numberLabel(Math.round(serving.kcal), locale)} kcal`,
    macrosOf(serving, locale),
    servings > 1 ? portionLabel(servings, 'serving', context) : undefined,
    ...lines,
    category ? categoryLabel(category, context) : undefined,
    menuMeals.map((meal) => mealLabel(meal, locale)).join(', ') || undefined,
  );
  return {
    title: 'foods.createFood',
    value: joined(name, meta),
    result: { title: name, meta, link: { destination: 'nutrition.food' } },
    createdId: (made) => (made as { foodId: string }).foodId,
    // The measure may be asked by its name, as the searches say it.
    added: { ingredients: saved },
  };
};

export const updateCompositeFood: DescribeDirect = async (args, context, read) => {
  const { locale } = context;
  const food = await read<Composite>('nutrition', 'GetFood', { foodId: String(args.foodId) });
  const { composition } = food;
  if (!composition) return invalid('This food is not made of other foods: its values are changed with update_food.');
  const { name = food.name, category, servingName, servings, ingredients: asked } = args as Partial<AskedComposite>;
  const ingredients = asked && (await withMeasureIds(read, asked, composition.ingredients, context));
  if (ingredients && isRefusal(ingredients)) return ingredients;
  const ingredientLines = ingredients ? await ingredientChanges(read, composition.ingredients, ingredients, context) : [];
  if (isRefusal(ingredientLines)) return ingredientLines;
  const servingsNow = composition.servings ?? 1;
  const changes = [
    ...(name === food.name ? [] : [arrow(food.name, name)]),
    ...(category === undefined || category === food.category ? [] : [arrow(food.category && categoryLabel(food.category, context), categoryLabel(category, context))]),
    ...(servingName === undefined || servingName === composition.servingName ? [] : [arrow(composition.servingName, servingName)]),
    ...(servings === undefined || servings === servingsNow ? [] : [`${numberLabel(servingsNow, locale)} → ${portionLabel(servings, 'serving', context)}`]),
    ...ingredientLines,
  ];
  if (changes.length === 0) return invalid('Nothing changes: it is already like this.');
  const meta = joined(...changes);
  return { title: 'foods.editFood', value: joined(name, meta), result: { title: name, meta, link: { destination: 'nutrition.food', entityId: food.foodId } }, ...(ingredients && { added: { ingredients } }) };
};
