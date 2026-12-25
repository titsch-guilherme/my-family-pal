// CMD-AdminCreateFood, -UpdateFood and -DeleteFood (RF-BKO-API-005): the commands of the family's own foods, for the operators.

import { sameValue, type AuditChange } from '@mfp/admin-kit/core';
import { compositesUsing } from '../domain/composite.ts';
import type { FamilyFood, Macros, Measure } from '../domain/food.ts';
import { usesFood, type Recipe } from '../domain/recipe.ts';
import { mirrorOf, type Change, type Described, type ReadOf } from './admin-mirror.ts';
import { foodCommands, type CreateFoodBody, type FoodDeps, type FoodRef, type UpdateFoodBody } from './food-commands.ts';

/** With the kind of a measure that has a name too: changing only the kind is a change. */
const measureInWords = ({ kind, name, baseAmount }: Measure) => `${name && kind !== 'custom' ? `${name} (${kind})` : (name ?? kind)}: ${baseAmount.toLocaleString('pt-BR')}`;

const MACROS: ReadonlyArray<readonly [keyof Macros, string]> = [
  ['kcal', 'calorias'],
  ['proteinG', 'proteínas'],
  ['carbsG', 'carboidratos'],
  ['fatG', 'gorduras'],
];

/** What an update may change: the field of the trail, its name in the effect and the value on each side. */
const FIELDS: ReadonlyArray<readonly [string, string, (food: FamilyFood) => unknown]> = [
  ['brand', 'marca', (food) => food.brand],
  ['category', 'categoria', (food) => food.category],
  ...MACROS.map(([macro, name]) => [`per100.${macro}`, `${name} por 100`, (food: FamilyFood) => food.per100[macro]] as const),
  ['nutrientsPer100', 'nutrientes', (food) => food.nutrientsPer100],
  ['measures', 'medidas', (food) => food.measures.map(measureInWords)],
];

const inWords = (name: string, before: unknown, after: unknown) => {
  const text = (value: unknown) => (typeof value === 'number' ? value.toLocaleString('pt-BR') : String(value ?? 'nada'));
  return [before, after].some((value) => typeof value === 'object' && value !== null) ? name : `${name} de ${text(before)} para ${text(after)}`;
};

const describeUpdate = (before: FamilyFood, after: FamilyFood, readOf: ReadOf): Described => {
  const changed = FIELDS.map(([field, name, of]) => ({ field, name, before: of(before), after: of(after) })).filter((c) => !sameValue(c.before, c.after));
  // A recipe made with a composite food made with this one is recomputed too (RN-ALI-ALIMENTO-020).
  const composites = compositesUsing(before.foodId, readOf<FamilyFood>('food'));
  const recomputed = [before, ...composites];
  const recipes = readOf<Recipe>('recipe').filter((recipe) => recomputed.some(({ foodId }) => usesFood(recipe, foodId))).length;
  const words = [...(before.name === after.name ? [] : [`nome para "${after.name}"`]), ...changed.map((c) => inWords(c.name, c.before, c.after))];
  return {
    effect: `${recipes === 0 ? 'Nenhuma receita usa este alimento' : `Receitas recalculadas: ${recipes}`}.${composites.length > 0 ? ` Alimentos compostos recalculados: ${composites.length}.` : ''} O diário e os cardápios já gerados não mudam. No alimento "${before.name}", mudam: ${words.join('; ')}.`,
    changes: [
      { field: 'food', before: before.name, after: after.name },
      ...changed.map(({ field, before: old, after: current }): AuditChange => ({ field, before: old, after: current })),
      ...(recipes > 0 ? [{ field: 'recipesRecomputed', after: recipes }] : []),
      ...(composites.length > 0 ? [{ field: 'compositesRecomputed', after: composites.length }] : []),
    ],
  };
};

const describeFood = ({ before, after }: Change<FamilyFood>, readOf: ReadOf): Described => {
  if (before && after) return describeUpdate(before, after, readOf);
  if (after) return { effect: `O alimento "${after.name}" entra no catálogo da família, com o autor "Equipe My Family Pal".`, changes: [{ field: 'food', after: after.name }] };
  if (before) return { effect: `O alimento "${before.name}" sai do catálogo da família. O diário e os cardápios já gerados não mudam.`, changes: [{ field: 'food', before: before.name }] };
  // An update with the values the food already has writes nothing.
  const name = readOf<FamilyFood>('food')[0]?.name ?? '';
  return { effect: `O alimento "${name}" fica como está.`, changes: [] };
};

export const adminFoodCommands = (deps: FoodDeps) => ({
  createFood: mirrorOf<FoodDeps, CreateFoodBody, FamilyFood>(deps, 'food', (d) => foodCommands(d).createFood, describeFood),
  updateFood: mirrorOf<FoodDeps, UpdateFoodBody, FamilyFood>(deps, 'food', (d) => foodCommands(d).updateFood, describeFood),
  deleteFood: mirrorOf<FoodDeps, FoodRef, FamilyFood>(deps, 'food', (d) => foodCommands(d).deleteFood, describeFood),
});

export type AdminFoodCommands = ReturnType<typeof adminFoodCommands>;
