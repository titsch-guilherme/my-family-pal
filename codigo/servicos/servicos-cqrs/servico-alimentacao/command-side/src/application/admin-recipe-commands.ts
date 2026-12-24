// CMD-AdminCreateRecipe, -UpdateRecipe and -DeleteRecipe (RF-BKO-API-004): the family's recipe commands, for the operators.

import type { AuditChange } from '@mfp/admin-kit/core';
import type { Ingredient, Recipe } from '../domain/recipe.ts';
import { mirrorOf, type Change, type Described } from './admin-mirror.ts';
import { recipeCommands, type CreateRecipeBody, type RecipeDeps, type RecipeRef, type UpdateRecipeBody } from './recipe-commands.ts';

const MEAL_NAMES: Readonly<Record<string, string>> = {
  breakfast: 'café da manhã',
  lunch: 'almoço',
  afternoon_snack: 'lanche da tarde',
  dinner: 'jantar',
  late_snack: 'lanche da noite',
};

const BASE_MEASURES: ReadonlySet<string> = new Set(['gram', 'milliliter']);

/** With the measure, when it is not the gram or milliliter itself: changing only the measure is a change too. */
const amountOf = ({ name, measureId, measureName, quantity, baseAmount, baseUnit }: Ingredient) => {
  const base = `${baseAmount.toLocaleString('pt-BR')} ${baseUnit}`;
  return `${name}: ${BASE_MEASURES.has(measureId) ? base : `${quantity.toLocaleString('pt-BR')} ${measureName} (${base})`}`;
};

/** Only the ingredients that differ, as they were and as they are. */
const ingredientChange = (before: Recipe, after: Recipe): AuditChange[] => {
  const [old, current] = [before, after].map((recipe) => recipe.ingredients.map(amountOf)) as [string[], string[]];
  const gone = old.filter((line) => !current.includes(line));
  const added = current.filter((line) => !old.includes(line));
  return gone.length + added.length > 0 ? [{ field: 'ingredients', before: gone, after: added }] : [];
};

const mealsOf = ({ meals }: Recipe) => meals.map((meal) => MEAL_NAMES[meal] ?? meal).join(', ');

/** The method is long text: the trail only keeps that it changed. */
const changesOf = (before: Recipe, after: Recipe): AuditChange[] => [
  ...(before.servings === after.servings ? [] : [{ field: 'servings', before: before.servings, after: after.servings }]),
  ...(mealsOf(before) === mealsOf(after) ? [] : [{ field: 'meals', before: mealsOf(before), after: mealsOf(after) }]),
  ...ingredientChange(before, after),
  ...(before.prepMinutes === after.prepMinutes ? [] : [{ field: 'prepMinutes', before: before.prepMinutes, after: after.prepMinutes }]),
  ...(before.instructions === after.instructions ? [] : [{ field: 'instructions' }]),
];

const FIELD_NAMES: Readonly<Record<string, string>> = { servings: 'porções', meals: 'refeições', ingredients: 'ingredientes', prepMinutes: 'tempo de preparo', instructions: 'modo de preparo' };

const inWords = ({ field, before, after }: AuditChange): string => {
  const name = FIELD_NAMES[field] ?? field;
  if (field === 'instructions') return name;
  const text = (value: unknown) => (Array.isArray(value) ? value.join(', ') : String(value ?? '')) || 'nada';
  return `${name} de ${text(before)} para ${text(after)}`;
};

const describeRecipe = ({ before, after }: Change<Recipe>): Described => {
  // The first entry always says which recipe it was.
  const named: AuditChange = { field: 'recipe', ...(before ? { before: before.name } : {}), ...(after ? { after: after.name } : {}) };
  if (before && after) {
    const changes = changesOf(before, after);
    const words = [...(before.name === after.name ? [] : [`nome para "${after.name}"`]), ...changes.map(inWords)];
    return {
      effect:
        words.length > 0
          ? `Os cardápios já gerados não mudam, e os valores da receita "${before.name}" são recalculados. Mudam: ${words.join('; ')}.`
          : `A receita "${before.name}" fica como está.`,
      changes: [named, ...changes],
    };
  }
  return {
    effect: after
      ? `A receita "${after.name}" entra no catálogo da família, com o autor "Equipe My Family Pal".`
      : `A receita "${before?.name ?? ''}" sai do catálogo da família. O diário e os cardápios já gerados não mudam.`,
    changes: [named],
  };
};

export const adminRecipeCommands = (deps: RecipeDeps) => ({
  createRecipe: mirrorOf<RecipeDeps, CreateRecipeBody, Recipe>(deps, 'recipe', (d) => recipeCommands(d).createRecipe, describeRecipe),
  updateRecipe: mirrorOf<RecipeDeps, UpdateRecipeBody, Recipe>(deps, 'recipe', (d) => recipeCommands(d).updateRecipe, describeRecipe),
  deleteRecipe: mirrorOf<RecipeDeps, RecipeRef, Recipe>(deps, 'recipe', (d) => recipeCommands(d).deleteRecipe, describeRecipe),
});

export type AdminRecipeCommands = ReturnType<typeof adminRecipeCommands>;
