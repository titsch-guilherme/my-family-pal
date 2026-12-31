import type { Locale } from '../../../domain/message-request.ts';
import type { ToolContext } from '../../../ports/tools.ts';
import { FOOD_KINDS, FOOD_TRAITS, NUTRIENTS } from './card-lines.generated.ts';
import type { Args } from './confirmation-card.ts';
import { measureNameOf } from './entries.ts';
import { foodAmountLabel, joined, mealLabel, numberLabel, portionLabel, textOf, type Meal, type Reader } from './labels.ts';
import { measuredFood } from './portions.ts';
import { invalid, isRefusal, type Read, type Refusal } from './reads.ts';
import type { DescribeDirect, DirectCommand } from './results.ts';

interface Values {
  readonly kcal: number;
  readonly proteinG: number;
  readonly carbsG: number;
  readonly fatG: number;
}

interface Measure {
  readonly kind: string;
  readonly name?: string;
  readonly baseAmount: number;
}

type State = 'solid' | 'liquid';
type Nutrients = Readonly<Record<string, number>>;

interface Food {
  readonly foodId: string;
  readonly source: 'base' | 'family';
  readonly name: string;
  readonly brand: string | null;
  readonly state: State;
  readonly category: string | null;
  readonly per100: Values;
  readonly nutrientsPer100?: Nutrients;
  readonly allergens: readonly string[];
  readonly notForDiets?: readonly string[];
}

const traitOf = (kind: keyof typeof FOOD_TRAITS, id: string, locale: Locale): string => FOOD_TRAITS[kind][id]?.[locale] ?? id;

const amountOf = (amount: number, state: State, reader: Reader): string => foodAmountLabel(amount, state === 'liquid' ? 'mL' : 'g', reader);

const valuesOf = ({ kcal, proteinG, carbsG, fatG }: Values, locale: Locale): string =>
  joined(`${numberLabel(kcal, locale)} kcal`, textOf('recipes.macroLine', locale, { protein: numberLabel(proteinG, locale), carbs: numberLabel(carbsG, locale), fat: numberLabel(fatG, locale) }));

const nutrientsOf = (nutrients: Nutrients | undefined, locale: Locale): string =>
  joined(...Object.entries(nutrients ?? {}).map(([id, value]) => `${NUTRIENTS[id]?.[locale] ?? id} ${numberLabel(value, locale)} ${NUTRIENTS[id]?.unit ?? ''}`.trim()));

/** The kind that a food gets by default is "Porção", as in the apps, and not the "Porção padrão" of the catalog (DEC-2222). */
const kindOf = (kind: string, locale: Locale): string => {
  if (kind !== 'serving') return FOOD_KINDS[kind]?.[locale] ?? kind;
  const serving = textOf('nutrition.serving', locale);
  return serving.charAt(0).toLocaleUpperCase(locale) + serving.slice(1);
};

const measureOf = ({ kind, name, baseAmount }: Measure, state: State, reader: Reader): string =>
  textOf('foods.measureEquals', reader.locale, { measure: name ?? kindOf(kind, reader.locale), amount: amountOf(baseAmount, state, reader) });

const fittingDiets = (notFor: readonly string[] = []): string[] => Object.keys(FOOD_TRAITS.diets).filter((id) => !notFor.includes(id));

const dietsLine = (notFor: readonly string[] | undefined, locale: Locale): string =>
  `${textOf('foods.fitsDiets', locale)}: ${fittingDiets(notFor).map((id) => traitOf('diets', id, locale)).join(', ') || '–'}`;

/** What the person has to check: the values, in the basis they were given, and what it contains. */
export const createFood: DescribeDirect = (args, context) => {
  const { locale } = context;
  const food = args as unknown as Pick<Food, 'name' | 'brand' | 'state' | 'allergens' | 'notForDiets'> & {
    readonly basis: { readonly kind: string; readonly servingAmount?: number };
    readonly values: Values;
    readonly nutrients?: Nutrients;
    readonly measures?: readonly Measure[];
  };
  const isServing = food.basis.kind === 'perServing';
  if (isServing && !food.basis.servingAmount) return invalid('How much the serving of the label has is needed (servingAmount).');
  const per = textOf('nutrition.valuesPer', locale, { amount: amountOf(isServing ? Number(food.basis.servingAmount) : 100, food.state, context) });
  const contains = food.allergens?.length ? food.allergens.map((id) => textOf('nutrition.contains', locale, { allergen: traitOf('allergens', id, locale) })) : [textOf('nutrition.allergensMissing', locale)];
  const measures = food.measures?.map((measure) => measureOf(measure, food.state, context)) ?? [];
  const meta = joined(food.brand ?? undefined, `${per}: ${valuesOf(food.values, locale)}`, ...contains, food.notForDiets?.length ? dietsLine(food.notForDiets, locale) : undefined, nutrientsOf(food.nutrients, locale), ...measures);
  return { title: 'foods.createFood', value: joined(food.name, meta), result: { title: food.name, meta, link: { destination: 'nutrition.food' } }, createdId: (made) => (made as { foodId: string }).foodId };
};

const familyFood = async (read: Read, foodId: unknown): Promise<Food | Refusal> => {
  const food = await read<Food>('nutrition', 'GetFood', { foodId: String(foodId) });
  return food.source === 'family' ? food : invalid('It is a food of the base catalog, which nobody changes: add it to the family first, and then change that copy.');
};

const changed = (title: DirectCommand['title'], food: Pick<Food, 'foodId' | 'name'>, changes: readonly string[]): DirectCommand | Refusal => {
  if (changes.length === 0) return invalid('Nothing changes: it is already like this.');
  const meta = joined(...changes);
  return { title, value: joined(food.name, meta), result: { title: food.name, meta, link: { destination: 'nutrition.food', entityId: food.foodId } } };
};

export const arrow = (before: string | null | undefined, after: string): string => (before ? `${before} → ${after}` : after);

export const updateFood: DescribeDirect = async (args, context, read) => {
  const { locale } = context;
  const food = await familyFood(read, args.foodId);
  if (isRefusal(food)) return food;
  const { name = food.name, brand = food.brand, category = food.category, values, nutrients } = args as Partial<Pick<Food, 'name' | 'brand' | 'category'>> & { readonly values?: Values; readonly nutrients?: Nutrients };
  const now = nutrientsOf(nutrients, locale);
  const per = textOf('nutrition.valuesPer', locale, { amount: amountOf(100, food.state, context) });
  const change = changed('foods.editFood', { foodId: food.foodId, name }, [
    ...(name === food.name ? [] : [arrow(food.name, name)]),
    ...(brand === food.brand ? [] : [arrow(food.brand, brand ?? '–')]),
    ...(category === food.category || !category ? [] : [arrow(food.category && traitOf('categories', food.category, locale), traitOf('categories', category, locale))]),
    ...(values && valuesOf(values, locale) !== valuesOf(food.per100, locale) ? [`${per}: ${valuesOf(values, locale)}`] : []),
    ...(now && Object.entries(nutrients ?? {}).some(([id, value]) => food.nutrientsPer100?.[id] !== value) ? [now] : []),
  ]);
  // The command replaces all of the nutrients: the ones that were not said stay.
  return isRefusal(change) || !nutrients ? change : { ...change, added: { nutrients: { ...food.nutrientsPer100, ...nutrients } } };
};

export const addFoodMeasure: DescribeDirect = async (args, context, read) => {
  const measure = args.measure as Measure;
  if (measure.kind === 'custom' && !measure.name) return invalid('A custom measure needs a name.');
  const food = await familyFood(read, args.foodId);
  return isRefusal(food) ? food : changed('foods.addMeasure', food, [measureOf(measure, food.state, context)]);
};

export const addFoodToFamily: DescribeDirect = async ({ baseFoodId, defaultMeasure }, context, read) => {
  const { locale } = context;
  const food = await read<Food>('nutrition', 'GetFood', { foodId: String(baseFoodId) });
  if (food.source === 'family') return invalid('It is already a food of the family.');
  const per = textOf('nutrition.valuesPer', locale, { amount: amountOf(100, food.state, context) });
  const meta = joined(food.brand ?? undefined, `${per}: ${valuesOf(food.per100, locale)}`, defaultMeasure ? measureOf(defaultMeasure as Measure, food.state, context) : undefined);
  return { title: 'foods.addToFamily', value: joined(food.name, meta), result: { title: food.name, meta, link: { destination: 'nutrition.food' } }, createdId: (made) => (made as { foodId: string }).foodId };
};

/** The warnings of restrictions use these marks: the card says each one that comes in or goes out. */
export const setFoodAllergens: DescribeDirect = async (args, { locale }, read) => {
  const food = await familyFood(read, args.foodId);
  if (isRefusal(food)) return food;
  const next = args.allergens as readonly string[];
  const nameOf = (id: string): string => traitOf('allergens', id, locale);
  const excluded = args.notForDiets as readonly string[] | undefined;
  return changed('foods.allergensAndDiets', food, [
    ...next.filter((id) => !food.allergens.includes(id)).map((id) => `+ ${nameOf(id)}`),
    ...food.allergens.filter((id) => !next.includes(id)).map((id) => `− ${nameOf(id)}`),
    ...(excluded && fittingDiets(excluded).join() !== fittingDiets(food.notForDiets).join() ? [dietsLine(excluded, locale)] : []),
  ]);
};

export interface Ingredient {
  readonly foodId: string;
  readonly measureId: string;
  readonly quantity: number;
  /** The menu may change its amount (RN-ALI-RECEITA-014). Not said: it stays as it was. */
  readonly flexible?: boolean;
}

export type RecipeIngredient = Ingredient & { readonly name: string; readonly measureName: string; readonly values: Values };

interface Recipe {
  readonly name: string;
  readonly servings: number;
  readonly meals: readonly Meal[];
  readonly ingredients: readonly RecipeIngredient[];
  readonly instructions?: string | null;
  readonly prepMinutes?: number | null;
}

/** Each ingredient is a read, and the contract takes 60: not all at once, for the limit of requests of the services. */
export const AT_ONCE = 10;

/** The measures may be asked by their names, as the searches say them. What the food or recipe already uses is not read again: it may be of a food since deleted. */
export const withMeasureIds = async (read: Read, asked: readonly Ingredient[], before: readonly RecipeIngredient[], context: ToolContext): Promise<Ingredient[] | Refusal> => {
  const saved: Ingredient[] = [];
  for (let start = 0; start < asked.length; start += AT_ONCE) {
    const found = await Promise.all(
      asked.slice(start, start + AT_ONCE).map(async (ingredient) => {
        const { foodId, measureId, quantity } = ingredient;
        if (before.some((known) => known.foodId === foodId && known.measureId === measureId)) return ingredient;
        const measured = await measuredFood(read, { foodId, measureId, quantity }, context);
        return isRefusal(measured) ? measured : { ...ingredient, ...measured.chosen };
      }),
    );
    for (const each of found) {
      if (isRefusal(each)) return each;
      saved.push(each);
    }
  }
  return saved;
};

/** What comes in, what goes out, what has another amount and what turns flexible or fixed. Names and measures come from the catalogs. */
export const ingredientChanges = async (read: Read, before: readonly RecipeIngredient[], after: readonly Ingredient[], context: ToolContext): Promise<string[] | Refusal> => {
  const lines: string[] = [];
  const flexible = textOf('recipes.flexible', context.locale);
  for (const ingredient of after) {
    const known = before.find(({ foodId }) => foodId === ingredient.foodId);
    // The service ignores the mark on a food without calories: the card does not promise it.
    if (known && known.values.kcal > 0 && ingredient.flexible !== undefined && ingredient.flexible !== (known.flexible ?? false)) lines.push(`${known.name}: ${ingredient.flexible ? '+' : '−'} ${flexible}`);
    if (known?.measureId === ingredient.measureId && known.quantity === ingredient.quantity) continue;
    const measure = known?.measureId === ingredient.measureId ? { name: known.measureName } : await measureNameOf(read, { sourceId: ingredient.foodId }, ingredient.measureId);
    if (isRefusal(measure)) return measure;
    const portion = portionLabel(ingredient.quantity, measure.name, context);
    if (known) {
      lines.push(`${known.name} ${portionLabel(known.quantity, known.measureName, context)} → ${portion}`);
      continue;
    }
    const { name, per100 } = await read<Food>('nutrition', 'GetFood', { foodId: ingredient.foodId });
    lines.push(`+ ${name} ${portion}${ingredient.flexible && per100.kcal > 0 ? ` (${flexible})` : ''}`);
  }
  return [...lines, ...before.filter(({ foodId }) => !after.some((each) => each.foodId === foodId)).map(({ name }) => `− ${name}`)];
};

export const updateRecipe: DescribeDirect = async (args: Args, context: ToolContext, read) => {
  const { locale } = context;
  const recipe = await read<Recipe>('nutrition', 'GetRecipe', { recipeId: String(args.recipeId) });
  const { name, servings, meals, ingredients: asked, instructions, prepMinutes } = args as Partial<Omit<Recipe, 'ingredients'>> & { readonly ingredients?: readonly Ingredient[] };
  const ingredients = asked && (await withMeasureIds(read, asked, recipe.ingredients, context));
  if (ingredients && isRefusal(ingredients)) return ingredients;
  const ingredientLines = ingredients ? await ingredientChanges(read, recipe.ingredients, ingredients, context) : [];
  if (isRefusal(ingredientLines)) return ingredientLines;
  const mealsOf = (list: readonly Meal[]): string => list.map((meal) => mealLabel(meal, locale)).join(', ');
  const changes = [
    ...(name && name !== recipe.name ? [arrow(recipe.name, name)] : []),
    ...(servings && servings !== recipe.servings ? [`${numberLabel(recipe.servings, locale)} → ${portionLabel(servings, 'serving', context)}`] : []),
    ...(prepMinutes && prepMinutes !== recipe.prepMinutes ? [textOf('recipes.minutes', locale, { count: String(prepMinutes) })] : []),
    ...(meals && (meals.length !== recipe.meals.length || meals.some((meal) => !recipe.meals.includes(meal))) ? [mealsOf(meals)] : []),
    ...ingredientLines,
    ...(instructions !== undefined && instructions !== recipe.instructions ? [textOf('recipes.instructions', locale)] : []),
  ];
  if (changes.length === 0) return invalid('Nothing changes: it is already like this.');
  const meta = joined(...changes);
  const title = name ?? recipe.name;
  return { title: 'recipes.editTitle', value: joined(title, meta), result: { title, meta, link: { destination: 'nutrition.recipe', entityId: String(args.recipeId) } }, ...(ingredients && { added: { ingredients } }) };
};
