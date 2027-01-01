// CMD-AdminGenerateWeeklyMenu and -UpdateMenuMeal (RF-BKO-API-003): the family's menu commands, for the operators.

import { sameValue } from '@mfp/admin-kit/core';
import { DomainError, NotFoundError } from '@mfp/service-kit/errors';
import { restrictionWarnings } from '../domain/diary.ts';
import type { MemberRestrictions } from '../domain/member-data.ts';
import type { DiscardedMenu, FoodMenuMeals, MenuMeal, WeeklyMenu } from '../domain/menu.ts';
import type { Recipe } from '../domain/recipe.ts';
import { mirrorOf, type Change, type Described, type ReadOf } from './admin-mirror.ts';
import { MEAL_NAMES, dayInWords } from './admin-texts.ts';
import { unpacked } from './menu-records.ts';
import { menuCommands, type GenerateWeeklyMenuBody, type MenuDeps, type UpdateMenuMealBody } from './menu-commands.ts';

const STATUS_NAMES: Readonly<Record<WeeklyMenu['status'], string>> = { draft: 'rascunho', approved: 'aprovado' };

const describeGeneration = ({ before: found, after }: Change<WeeklyMenu>): Described => {
  // A menu the family discarded is not one that this generation replaces.
  const before = (found as WeeklyMenu | DiscardedMenu | undefined)?.status === 'discarded' ? undefined : found;
  if (!after) throw new Error('A generation always leaves a menu.');
  const week = dayInWords(after.weekStart);
  return {
    effect: `${before ? `O cardápio da semana de ${week}, que está ${before.status === 'approved' ? 'aprovado' : 'em rascunho'}, é substituído por` : `A semana de ${week} ganha`} um rascunho com ${after.meals.length} refeições. A família continua decidindo se aprova.`,
    changes: [
      { field: 'week', after: after.weekStart },
      { field: 'status', ...(before ? { before: STATUS_NAMES[before.status] } : {}), after: STATUS_NAMES[after.status] },
    ],
  };
};

type Dish = MenuMeal['recipe'];

/** What the app warns about before a dish enters. Whose restriction it is, and which, stays out: the trail keeps no health data. */
const swapWarnings = (meal: MenuMeal['meal'], recipe: Dish, readOf: ReadOf): string[] => {
  const chosen = readOf<Recipe>('recipe').find((r) => r.recipeId === recipe.recipeId);
  const marked = readOf<FoodMenuMeals>('foodmeals').some((food) => food.foodId === recipe.recipeId && food.meals.includes(meal));
  return [
    ...(chosen && !chosen.meals.includes(meal) ? [`A receita não é indicada para ${MEAL_NAMES[meal]}.`] : []),
    ...(recipe.food && !marked ? [`O alimento não está marcado para ${MEAL_NAMES[meal]}.`] : []),
    ...(readOf<MemberRestrictions>('restrictions').some((r) => restrictionWarnings(recipe, r).length > 0) ? [`${recipe.food ? 'O alimento' : 'A receita'} não combina com a restrição alimentar de alguém da família.`] : []),
  ];
};

/** The dishes of a meal: its items (RN-ALI-CARDAPIO-026) or the only one it has. */
const dishesOf = (m: MenuMeal | undefined): Dish[] => (m ? (m.items?.map((i) => i.recipe) ?? [m.recipe]) : []);

const inPt = (parts: ReadonlyArray<string>) => new Intl.ListFormat('pt-BR').format(parts);
const quoted = (dishes: ReadonlyArray<Dish>) => inPt(dishes.map((d) => `"${d.name}"`)) || 'nada';

/** The meal is found by its place in the week: the command may read the menu twice, so the objects do not tell what changed. */
const describeMeal = ({ before, after: left }: Change<WeeklyMenu>, readOf: ReadOf, place: UpdateMenuMealBody): Described => {
  if (!left) throw new Error('A change of a meal always leaves a menu.');
  const after = unpacked(left);
  const inPlace = ({ date, meal }: MenuMeal) => date === place.date && meal === place.meal;
  const old = (before && unpacked(before))?.meals.find(inPlace);
  const current = after.meals.find(inPlace);
  const [had, has] = [dishesOf(old), dishesOf(current)];
  const without = (dishes: ReadonlyArray<Dish>, others: ReadonlyArray<Dish>) => dishes.filter((d) => !others.some((o) => o.recipeId === d.recipeId));
  const gone = without(had, has);
  const entered = without(has, had);
  const swapped = gone.length > 0 || entered.length > 0;
  const recopied = has.filter((d) => had.some((o) => o.recipeId === d.recipeId && o.food?.quantity === d.food?.quantity && o.food?.measureId === d.food?.measureId && !sameValue(o, d)));
  const servingsOf = (m: MenuMeal | undefined) => [
    m?.servings.map(({ memberId, servings, manual }) => ({ memberId, servings, manual })),
    m?.items?.map((i) => ({ quantity: i.quantity, servings: i.servings.map(({ memberId, quantity, manual }) => ({ memberId, quantity, manual })) })),
  ];
  const amountsOf = (m: MenuMeal | undefined) =>
    (m?.items ?? (m ? [m] : [])).map((part) => part.servings.map(({ memberId, ingredientAmounts = {}, manualIngredients = [] }) => ({ memberId, ingredientAmounts, manualIngredients })));
  const resized = !swapped && !sameValue(servingsOf(old), servingsOf(current));
  const adjusted = !swapped && !sameValue(amountsOf(old), amountsOf(current));
  const where = `${MEAL_NAMES[place.meal]} de ${dayInWords(place.date)}`;
  const inWords = () => {
    if (swapped) {
      // With the other items still there, only what changes is said.
      if (gone.length === 0 && old) return `entra ${quoted(entered)}`;
      if (entered.length === 0 && current) return `sai ${quoted(gone)}`;
      return `sai ${quoted(gone)} e entra ${quoted(entered)}`;
    }
    const parts = [...(recopied.length > 0 ? [`${quoted(recopied)} passa para a versão atual da receita`] : []), ...(resized ? [`mudam as porções de ${quoted(has)}`] : []), ...(adjusted ? [`mudam as quantidades dos ingredientes flexíveis de ${quoted(has)}`] : [])];
    return inPt(parts) || `${quoted(has)} fica como está`;
  };
  const [oldNames, newNames] = [had, has].map((dishes) => dishes.map((d) => d.name).join(', '));
  return {
    effect: [
      `No ${where}, ${inWords()}.`,
      ...new Set(entered.flatMap((d) => swapWarnings(place.meal, d, readOf))),
      after.status === 'approved' ? 'O cardápio continua aprovado, e a alteração fica registrada nele.' : 'O cardápio continua em rascunho.',
    ].join(' '),
    changes: [
      { field: 'meal', after: `${MEAL_NAMES[place.meal]} de ${place.date}` },
      // The servings follow the target of each member, so the trail only says that they changed.
      ...(swapped || recopied.length > 0 ? [{ field: 'recipe', ...(oldNames ? { before: oldNames } : {}), ...(newNames ? { after: newNames } : {}) }] : []),
      ...(resized ? [{ field: 'servings' }] : []),
      ...(adjusted ? [{ field: 'ingredientAmounts' }] : []),
    ],
  };
};

/** Scenario "Regra do domínio recusa": here the recipe is a value of the request, not what the operator looks for. */
const refuseUnknownRecipe = (error: unknown): never => {
  if (error instanceof NotFoundError && error.code === 'recipe-not-found') throw new DomainError(error.code, error.message, 422);
  throw error;
};

/** The marks of a food of the menu (RF-ALI-ALIMENTO-019), which the effect needs even when the family's command does not read them. */
const readMarks = async ({ store }: MenuDeps, { familyId, recipeId, items = [] }: UpdateMenuMealBody): Promise<void> => {
  const ids = new Set([...(recipeId ? [recipeId] : []), ...items.map((i) => i.itemId)]);
  await Promise.all([...ids].map((id) => store.get<FoodMenuMeals>(familyId, 'foodmeals', id)));
};

export const adminMenuCommands = (deps: MenuDeps) => ({
  generateWeeklyMenu: mirrorOf<MenuDeps, GenerateWeeklyMenuBody, WeeklyMenu>(deps, 'menu', (d) => menuCommands(d).generateWeeklyMenu, describeGeneration),
  updateMenuMeal: mirrorOf<MenuDeps, UpdateMenuMealBody, WeeklyMenu>(deps, 'menu', (d) => async (envelope, body) => {
    await readMarks(d, body);
    return menuCommands(d).updateMenuMeal(envelope, body).catch(refuseUnknownRecipe);
  }, describeMeal),
});

export type AdminMenuCommands = ReturnType<typeof adminMenuCommands>;
