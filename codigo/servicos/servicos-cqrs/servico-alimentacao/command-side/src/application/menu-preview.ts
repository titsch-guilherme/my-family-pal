// QRY-PreviewMenuDay (RF-ALI-CARDAPIO-016, ADR-0092): a day of the week being planned step by step. It is a query, but it
// runs on this side of the service because the calculation is the one that generates the menu. It writes nothing.

import type { Actor } from '@mfp/service-kit';
import { DomainError, NotFoundError } from '@mfp/service-kit/errors';
import { isDate } from '../domain/dates.ts';
import { restrictionWarnings, type Meal, type RecipeSnapshot } from '../domain/diary.ts';
import { amountEaten } from '../domain/flexible.ts';
import type { Locale, Macros } from '../domain/food.ts';
import { asServing, eatenInMeal, type MealPart, type MenuItem } from '../domain/menu-items.ts';
import { dailyTotal, mondayOf, updateMeal, type MenuMeal, type MenuMember } from '../domain/menu.ts';
import { chosenDishes, completeWeek, plansLateSnack, previewDay, type MealChoice, type PickedItem } from '../domain/menu-plan.ts';
import { dishFor, itemFinder, loadDishes, loadMembers, plateItems, type MenuDeps, type UpdateMenuMealBody } from './menu-commands.ts';
import { weekOf } from './menu-records.ts';
import { adultMember } from './run.ts';

export interface PreviewMenuDayQuery {
  readonly actor: Actor;
  readonly familyId: string;
  readonly date: string;
  /** Everything chosen in the week so far: the other days only say what is already in it. */
  readonly choices: ReadonlyArray<MealChoice>;
  readonly includeLateSnack?: boolean;
  /** The open meal, which gets the suggestions. */
  readonly suggestFor?: Meal;
  /** Everything the family can choose, for "Ver todas". */
  readonly listDishes?: boolean;
  /** "Completar com o app": the choices of the week, from `date` on, with what was missing. */
  readonly complete?: boolean;
  /** A change to a meal of the menu, before it is saved (RF-ALI-CARDAPIO-015). */
  readonly adjust?: Pick<UpdateMenuMealBody, 'meal' | 'recipeId' | 'items' | 'servings' | 'itemAmounts' | 'ingredientAmounts' | 'recalculate'>;
  readonly locale?: Locale;
}

const round1 = (n: number) => Math.round(n * 10) / 10;
const round2 = (n: number) => Math.round(n * 100) / 100;
const roundMacros = (m: Macros): Macros => ({ kcal: round1(m.kcal), proteinG: round1(m.proteinG), carbsG: round1(m.carbsG), fatG: round1(m.fatG) });

/** Restrictions of who eats: `allergen:<x>` or `diet:<y>`. */
const warningsOf = (dish: Parameters<typeof restrictionWarnings>[0], members: ReadonlyArray<MenuMember>) =>
  [...new Set(members.flatMap((m) => restrictionWarnings(dish, m.restrictions)))].slice(0, 20);

const flexibleView = ({ recipe, servings }: MealPart) =>
  recipe.flexibleIngredients?.length
    ? {
        flexibleIngredients: recipe.flexibleIngredients.map((i) => ({
          foodId: i.foodId,
          name: i.name,
          unit: i.unit,
          ...(i.measure ? { measure: i.measure } : {}),
          amountPerServing: round2(i.amount),
          members: servings.map((s) => ({ memberId: s.memberId, amount: round2(amountEaten(i, s)) })),
        })),
      }
    : {};

/** What one serving of a food is ("1 xícara", "150 g"). */
const servingView = ({ food }: RecipeSnapshot) => {
  if (!food) return {};
  const measure = food.basis.measures.find((m) => m.measureId === food.measureId);
  return { serving: { quantity: food.quantity, measureId: food.measureId, measureName: measure?.name ?? food.measureId, baseAmount: round2((measure?.baseAmount ?? 1) * food.quantity), baseUnit: food.basis.unit } };
};

/** An item of the meal with what each member eats of it (RN-ALI-CARDAPIO-026). */
const itemView = (item: MenuItem, members: ReadonlyArray<MenuMember>, planned: boolean) => {
  const { recipe, quantity, servings } = item;
  const part = { recipe, servings: servings.map((s) => asServing(recipe, s)) };
  return {
    itemKind: recipe.food ? ('food' as const) : ('recipe' as const),
    itemId: recipe.recipeId,
    name: recipe.name,
    quantity,
    ...servingView(recipe),
    perServing: roundMacros(recipe.perServing),
    warnings: warningsOf(recipe, members),
    members: servings.map((s) => ({ memberId: s.memberId, quantity: s.quantity, manual: s.manual })),
    totalQuantity: round2(servings.reduce((sum, s) => sum + s.quantity, 0)),
    ...(planned ? plannedParts(part) : flexibleView(part)),
  };
};

const mealView = (planned: MenuMeal, members: ReadonlyArray<MenuMember>) => {
  const { meal, recipe, servings, items } = planned;
  return {
    meal,
    recipeId: recipe.recipeId,
    recipeName: recipe.name,
    itemKind: recipe.food ? ('food' as const) : ('recipe' as const),
    ...servingView(recipe),
    perServing: roundMacros(recipe.perServing),
    warnings: warningsOf(recipe, members),
    servings: servings.map((s) => ({ memberId: s.memberId, servings: s.servings })),
    ...(items ? { items: items.map((item) => itemView(item, members, false)) } : flexibleView(planned)),
  };
};

/** Every ingredient of a dish, and how the flexible ones changed for each member. */
const plannedParts = (part: MealPart) => {
  const { flexibleIngredients = [], otherIngredients } = part.recipe;
  const view = flexibleView(part);
  return {
    ...('flexibleIngredients' in view
      ? {
          flexibleIngredients: view.flexibleIngredients.map((i) => ({
            ...i,
            members: i.members.map((m, n) => ({ ...m, adjusted: m.amount !== round2(flexibleIngredients.find((f) => f.foodId === i.foodId)!.amount * part.servings[n]!.servings), manual: part.servings[n]!.manualIngredients?.includes(i.foodId) ?? false })),
            totalAmount: round2(i.members.reduce((sum, m) => sum + m.amount, 0)),
          })),
        }
      : {}),
    ...(otherIngredients
      ? {
          ingredients: [...flexibleIngredients.map((i) => ({ ...i, flexible: true })), ...otherIngredients.map((i) => ({ ...i, flexible: false }))].map((i) => ({
            foodId: i.foodId,
            name: i.name,
            unit: i.unit,
            ...(i.measure ? { measure: i.measure } : {}),
            flexible: i.flexible,
            amountPerServing: round2(i.amount),
            values: roundMacros(i.values),
          })),
        }
      : {}),
  };
};

/** The meal as QRY-GetWeeklyMenu shows it, so the screen reads both the same way. */
const plannedView = (planned: MenuMeal, members: ReadonlyArray<MenuMember>) => ({
  date: planned.date,
  ...mealView(planned, members),
  servings: planned.servings.map(({ memberId, servings, manual }) => ({ memberId, servings, manual })),
  ...(planned.items ? { items: planned.items.map((item) => itemView(item, members, true)) } : plannedParts(planned)),
});

export function menuPreview(deps: MenuDeps) {
  /** The meal and everyone's day as `UpdateMenuMeal` would leave them. */
  const adjusted = async (q: PreviewMenuDayQuery, { meal, recipeId, items: picks, servings, itemAmounts, ingredientAmounts, recalculate }: NonNullable<PreviewMenuDayQuery['adjust']>, members: ReadonlyArray<MenuMember>) => {
    const { menu } = await weekOf(deps.store, q.familyId, mondayOf(q.date));
    if (!menu) throw new NotFoundError('Menu not found in the family.', 'menu-not-found');
    const items = picks ? await plateItems(deps, q.familyId, menu, { date: q.date, meal }, picks, q.locale) : undefined;
    const recipe = recipeId && !items ? await dishFor(deps, q.familyId, menu, recipeId, q.locale) : undefined;
    const input = {
      date: q.date,
      meal,
      ...(recipe ? { recipe } : {}),
      ...(items ? { items, locale: q.locale } : {}),
      ...(servings?.length ? { servings } : {}),
      ...(itemAmounts?.length ? { itemAmounts } : {}),
      ...(ingredientAmounts?.length ? { ingredientAmounts } : {}),
      // Always there: without any change, `updateMeal` would empty the meal.
      recalculate: recalculate ?? [],
    };
    const day = updateMeal(menu, input, members, q.actor.userId, deps.clock.now()).meals.filter((m) => m.date === q.date);
    return {
      meal: plannedView(day.find((m) => m.meal === meal)!, members),
      dayTotals: members.map((m) => {
        const total = (key: keyof Macros) =>
          day.reduce((sum, planned) => sum + eatenInMeal(planned, m.memberId)[key], dailyTotal(m, key));
        return { memberId: m.memberId, date: q.date, values: roundMacros({ kcal: total('kcal'), proteinG: total('proteinG'), carbsG: total('carbsG'), fatG: total('fatG') }) };
      }),
    };
  };

  return {
    previewMenuDay: async (q: PreviewMenuDayQuery) => {
      await adultMember(deps, q.actor, q.familyId);
      if (!isDate(q.date)) throw new DomainError('invalid-date', 'Invalid date.');
      const [dishes, members] = await Promise.all([loadDishes(deps, q.familyId, q.locale), loadMembers(deps, q.familyId)]);
      const unavailable: Array<Pick<MealChoice, 'date' | 'meal'> & { readonly itemIds?: ReadonlyArray<string> }> = [];
      const findItem = await itemFinder(deps, q.familyId, q.choices.flatMap((c) => c.items ?? []), q.locale, dishes);
      const chosen = chosenDishes(q.choices, dishes, mondayOf(q.date), {
        findItem,
        locale: q.locale,
        missing: ({ date, meal, items }, itemIds) => void unavailable.push({ date, meal, ...(items ? { itemIds } : {}) }),
      });
      const includeLateSnack = plansLateSnack(q.includeLateSnack, q.choices);
      const day = previewDay({ date: q.date, chosen, dishes, members, includeLateSnack, suggestFor: q.suggestFor });
      return {
        date: day.date,
        partial: day.partial,
        meals: day.meals.map((meal) => mealView(meal, members)),
        coverage: day.coverage,
        suggestions: day.suggestions.map((dish) => ({
          recipeId: dish.recipeId,
          name: dish.name,
          perServing: roundMacros(dish.perServing),
          flexibleNames: dish.ingredients.flatMap((i) => ('baseAmount' in i && i.flexible ? [i.name] : [])),
        })),
        ...(q.listDishes
          ? {
              dishes: dishes
                .filter((dish) => dish.ingredients.length > 0 && dish.servings >= 1)
                .sort((a, b) => a.name.localeCompare(b.name, q.locale ?? 'pt-BR'))
                .map((dish) => ({ recipeId: dish.recipeId, itemKind: dish.food ? 'food' : 'recipe', name: dish.name, meals: dish.meals, perServing: roundMacros(dish.perServing), warnings: warningsOf(dish, members) })),
            }
          : {}),
        ...(q.complete ? { completed: completeWeek({ from: q.date, choices: q.choices, chosen, dishes, members, includeLateSnack }) } : {}),
        ...(q.adjust ? { adjusted: await adjusted(q, q.adjust, members) } : {}),
        unavailable,
      };
    },
  };
}

export type MenuPreview = ReturnType<typeof menuPreview>;
