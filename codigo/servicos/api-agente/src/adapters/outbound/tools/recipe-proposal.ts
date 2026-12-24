import type { ProposalContent } from '../../../domain/pending-action.ts';
import type { Locale } from '../../../domain/message-request.ts';
import type { ToolContext } from '../../../ports/tools.ts';
import { joined, mealLabel, numberLabel, portionLabel, textOf, type Meal } from './labels.ts';
import { MAX_TITLE, NONE, macrosOf, measuredFood, plus, tenth, type Values } from './portions.ts';
import type { DescribeProposal } from './proposals.ts';
import { invalid, isRefusal, type Read, type Refusal } from './reads.ts';

interface AskedIngredient {
  readonly name: string;
  /** Missing when no food of the catalogs matches it. */
  readonly foodId?: string;
  readonly measureId?: string;
  readonly quantity?: number;
}

interface AskedRecipe {
  readonly name: string;
  readonly servings: number;
  readonly prepMinutes?: number;
  readonly meals: readonly Meal[];
  readonly ingredients: readonly AskedIngredient[];
  readonly instructions?: string;
}

interface Ingredient {
  readonly shown: ProposalContent['items'][number];
  readonly values?: Values;
  /** Of the command; missing when something has to be solved first. */
  readonly saved?: { readonly foodId: string; readonly measureId: string; readonly quantity: number };
}

/** Limits of the contract for the lines inside of an item of the card. */
const MAX_LINE = 160;
const MAX_LINES = 12;

const ingredientOf = async (read: Read, { name, foodId, measureId, quantity }: AskedIngredient, context: ToolContext): Promise<Ingredient | Refusal> => {
  if (!foodId) return { shown: { title: name, flag: 'not_found' } };
  // Out of the values, and the recipe waits for it (RN-IA-RECEITA-003).
  if (quantity === undefined) return { shown: { title: (await read<{ name: string }>('nutrition', 'GetFood', { foodId })).name, flag: 'no_quantity' } };
  const measured = await measuredFood(read, { foodId, quantity, ...(measureId ? { measureId } : {}) }, context);
  if (isRefusal(measured)) return measured;
  const { food, portion, values, chosen } = measured;
  return { shown: { title: food.name, detail: portion, ...(measureId ? {} : { flag: 'default_measure' }) }, values, saved: { foodId, ...chosen } };
};

/** In lines that fit in the card, which shows all that is saved: at the end of each step, or between words. */
const linesOf = (text: string): string[] =>
  text.split('\n').flatMap((paragraph) => {
    const lines: string[] = [];
    let line = '';
    for (const word of paragraph.split(/\s+/).filter(Boolean)) {
      const next = line ? `${line} ${word}` : word;
      if (next.length > MAX_LINE && line) {
        lines.push(line);
        line = word;
      } else line = next;
    }
    return line ? [...lines, line.slice(0, MAX_LINE)] : lines;
  });

/** "Almoço e jantar". */
const mealsLabel = (meals: readonly Meal[], locale: Locale): string =>
  new Intl.ListFormat(locale).format(meals.map((meal, index) => (index === 0 ? mealLabel(meal, locale) : mealLabel(meal, locale).toLocaleLowerCase(locale))));

/** A recipe the person already has in writing, with its ingredients linked to the catalogs (RF-IA-RECEITA-001). */
export const proposeRecipe: DescribeProposal = async (args, context, read) => {
  const { locale } = context;
  const { name, servings, prepMinutes, meals, ingredients, instructions } = args as unknown as AskedRecipe;
  const ids = ingredients.flatMap(({ foodId }) => foodId ?? []);
  const repeated = ids.find((id, index) => ids.indexOf(id) !== index);
  if (repeated) return invalid(`A food goes only once in a recipe: put the amounts of ${JSON.stringify(repeated)} together.`);
  const steps = linesOf(instructions ?? '');
  if (steps.length > MAX_LINES) return invalid(`The instructions do not fit in the card: at most ${MAX_LINES} lines of ${MAX_LINE} characters.`);
  const found: Ingredient[] = [];
  for (const ingredient of await Promise.all(ingredients.map((asked) => ingredientOf(read, asked, context)))) {
    if (isRefusal(ingredient)) return ingredient;
    found.push(ingredient);
  }
  const sum = found.reduce((total, { values = NONE }) => plus(total, values), NONE);
  const perServing: Values = { kcal: tenth(sum.kcal / servings), proteinG: tenth(sum.proteinG / servings), carbsG: tenth(sum.carbsG / servings), fatG: tenth(sum.fatG / servings) };
  return {
    content: {
      kind: 'recipe',
      title: name,
      subtitle: joined(portionLabel(servings, 'serving', locale), prepMinutes ? textOf('recipes.minutes', locale, { count: String(prepMinutes) }) : undefined, mealsLabel(meals, locale)),
      items: [
        ...found.map(({ shown }) => ({ ...shown, title: shown.title.slice(0, MAX_TITLE) })),
        ...(steps.length > 0 ? [{ title: textOf('recipes.instructions', locale), lines: steps }] : []),
      ],
      ...(found.some(({ values }) => values) ? { total: joined(`${numberLabel(Math.round(perServing.kcal), locale)} ${textOf('recipes.perServingUnit', locale)}`, macrosOf(perServing, locale)) } : {}),
      saveEnabled: found.every(({ saved }) => saved),
    },
    commands: [
      {
        name: 'CreateRecipe',
        body: { name, servings, meals, ingredients: found.flatMap(({ saved }) => saved ?? []), ...(prepMinutes ? { prepMinutes } : {}), ...(instructions ? { instructions } : {}) },
        line: `${textOf('recipes.newRecipeTitle', locale)}: ${name}`,
      },
    ],
    link: { destination: 'nutrition.recipe', createdBy: 0 },
  };
};
