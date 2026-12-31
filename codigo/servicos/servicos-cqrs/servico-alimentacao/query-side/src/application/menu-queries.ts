// Query of the family's weekly menu (QRY-GetWeeklyMenu). Any member reads it (RN-ALI-CARDAPIO-013); a dependent sees
// only his own coverage (the contract's authorization), adults see everyone's (PQ-028).

import type { Actor } from '@mfp/service-kit';
import { DomainError, ForbiddenError } from '@mfp/service-kit/errors';
import { actingMember } from '../domain/access.ts';
import { addDays, isDate } from '../domain/dates.ts';
import { ingredientView, type Meal, type MemberTargetsRecord } from '../domain/diary-view.ts';
import type { RecipeRecord } from '../domain/recipe-view.ts';
import type { ReadModel, RecordMirror } from '../ports/read-model.ts';

export interface WeeklyMenuQuery {
  readonly actor: Actor;
  readonly familyId: string;
  readonly weekStart?: string | undefined;
  readonly date?: string | undefined;
}

type Macros = { readonly kcal: number; readonly proteinG: number; readonly carbsG: number; readonly fatG: number };

/** The dish of a meal: a recipe, or a marked food (`food`) with its id in `recipeId` (RF-ALI-ALIMENTO-019). */
export interface PlannedDish {
  readonly recipeId: string;
  readonly name: string;
  readonly perServing: Macros;
  /** Ingredients whose amount the menu changes for each member (RN-ALI-CARDAPIO-017): what one serving takes and is worth. */
  readonly flexibleIngredients?: ReadonlyArray<{
    readonly foodId: string;
    readonly name: string;
    readonly unit: 'g' | 'mL';
    readonly amount: number;
    readonly measure: { readonly measureId: string; readonly measureName: string; readonly baseAmount: number } | null;
    readonly values: Macros;
  }>;
  /** The ones that are not flexible; absent in a simple food and in the menus from before the list (RN-ALI-DIARIO-021). */
  readonly otherIngredients?: PlannedDish['flexibleIngredients'];
  readonly food?: {
    readonly measureId: string;
    readonly quantity: number;
    readonly basis: { readonly unit: 'g' | 'mL'; readonly measures: ReadonlyArray<{ readonly measureId: string; readonly name: string; readonly baseAmount: number }> };
  };
}

/** What a planned meal says about its dish: for a food, what one serving is ("1 xícara", "100 g"). */
export const dishKind = ({ food }: PlannedDish) => {
  if (!food) return { itemKind: 'recipe' as const };
  const measure = food.basis.measures.find((m) => m.measureId === food.measureId);
  return {
    itemKind: 'food' as const,
    serving: { quantity: food.quantity, measureId: food.measureId, measureName: measure?.name ?? food.measureId, baseAmount: round2((measure?.baseAmount ?? 1) * food.quantity), baseUnit: food.basis.unit },
  };
};

/** What was picked for a meal with several foods and recipes (RN-ALI-CARDAPIO-026): `quantity` in one serving of the plate. */
export interface PlannedItem {
  readonly recipe: PlannedDish;
  readonly quantity: number;
  readonly servings: ReadonlyArray<Omit<ServingRecord, 'servings'> & { readonly quantity: number }>;
}

/** A meal of the menu. With `items`, `recipe` and `servings` are of the whole plate. */
export interface PlannedMeal {
  readonly date: string;
  readonly meal: Meal;
  readonly recipe: PlannedDish;
  readonly servings: ReadonlyArray<ServingRecord>;
  readonly items?: ReadonlyArray<PlannedItem>;
}

/** The item as a dish: a food's serving is the quantity that was picked. */
export const partOfItem = ({ recipe, servings }: PlannedItem): Pick<PlannedMeal, 'recipe' | 'servings'> => ({
  recipe,
  servings: servings.map(({ quantity, ...s }) => ({ ...s, servings: quantity / (recipe.food?.quantity ?? 1) })),
});

const partsOf = (meal: PlannedMeal) => meal.items?.map(partOfItem) ?? [meal];

/** A member's part of a planned meal. `ingredientAmounts` has the flexible ingredients that differ from the recipe, in g or mL. */
export interface ServingRecord {
  readonly memberId: string;
  readonly servings: number;
  readonly manual: boolean;
  readonly ingredientAmounts?: Readonly<Record<string, number>>;
  readonly manualIngredients?: ReadonlyArray<string>;
}

/** Calories and macros of the member's part, with the adjusted amounts (RN-ALI-CARDAPIO-017). */
export const eatenOf = (recipe: PlannedDish, serving: Pick<ServingRecord, 'servings' | 'ingredientAmounts'>): Macros => {
  // Not below zero: the recipe's values are rounded and the ingredient's are not.
  const total = (key: keyof Macros) =>
    Math.max(0, (recipe.flexibleIngredients ?? []).reduce((sum, i) => {
      const adjusted = serving.ingredientAmounts?.[i.foodId];
      return adjusted === undefined ? sum : sum + (adjusted / i.amount - serving.servings) * i.values[key];
    }, serving.servings * recipe.perServing[key]));
  return { kcal: total('kcal'), proteinG: total('proteinG'), carbsG: total('carbsG'), fatG: total('fatG') };
};

/** The member's part of a meal, all its items together; one serving of a dish that does not have him yet. */
export const eatenInMeal = (meal: PlannedMeal, memberId: string): Macros => {
  const eaten = partsOf(meal).map(({ recipe, servings }, i) => eatenOf(recipe, servings.find((s) => s.memberId === memberId) ?? { servings: meal.items && !recipe.food ? meal.items[i]!.quantity : 1 }));
  const total = (key: keyof Macros) => eaten.reduce((sum, e) => sum + e[key], 0);
  return { kcal: total('kcal'), proteinG: total('proteinG'), carbsG: total('carbsG'), fatG: total('fatG') };
};

/** An item with what each member eats of it and how much to prepare in all. */
const itemView = (item: PlannedItem) => {
  const { recipe, quantity, servings } = item;
  const part = partOfItem(item);
  return {
    itemId: recipe.recipeId,
    name: recipe.name,
    quantity,
    ...dishKind(recipe),
    perServing: roundMacros(recipe.perServing),
    members: servings.map((s) => ({ memberId: s.memberId, quantity: s.quantity, manual: s.manual })),
    totalQuantity: round2(servings.reduce((sum, s) => sum + s.quantity, 0)),
    ...(recipe.flexibleIngredients ? { flexibleIngredients: flexibleView(recipe, part.servings) } : {}),
    ...ingredientsView(recipe),
  };
};

/** RN-ALI-CARDAPIO-018: what each member eats of each flexible ingredient and how much to prepare in all. */
const flexibleView = (recipe: PlannedDish, servings: ReadonlyArray<ServingRecord>) =>
  (recipe.flexibleIngredients ?? []).map(({ foodId, name, unit, amount, measure }) => {
    const members = servings.map((s) => {
      const ofRecipe = amount * s.servings;
      const eaten = s.ingredientAmounts?.[foodId] ?? ofRecipe;
      return { memberId: s.memberId, amount: eaten, adjusted: round2(eaten) !== round2(ofRecipe), manual: s.manualIngredients?.includes(foodId) ?? false };
    });
    return {
      foodId,
      name,
      unit,
      ...(measure ? { measure } : {}),
      amountPerServing: round2(amount),
      members: members.map((m) => ({ ...m, amount: round2(m.amount) })),
      totalAmount: round2(members.reduce((sum, m) => sum + m.amount, 0)),
    };
  });

/** Every ingredient of one serving, with what it is worth: what the screens recompute while the person drags. */
const ingredientsView = ({ flexibleIngredients = [], otherIngredients }: PlannedDish) => {
  if (!otherIngredients) return {};
  const line = (flexible: boolean) => ({ foodId, name, unit, amount, measure, values }: NonNullable<PlannedDish['flexibleIngredients']>[number]) => ({
    foodId,
    name,
    unit,
    ...(measure ? { measure } : {}),
    flexible,
    amountPerServing: round2(amount),
    values: roundMacros(values),
  });
  return { ingredients: [...flexibleIngredients.map(line(true)), ...otherIngredients.map(line(false))] };
};

/** What the member has of each ingredient in the menu: where "Comi o planejado" starts from (RN-ALI-DIARIO-022). */
export const plannedIngredients = ({ flexibleIngredients = [], otherIngredients }: PlannedDish, serving: Pick<ServingRecord, 'servings' | 'ingredientAmounts'>) => {
  if (!otherIngredients || flexibleIngredients.length + otherIngredients.length === 0) return {};
  const line = (flexible: boolean) => ({ foodId, name, unit, amount, measure, values }: NonNullable<PlannedDish['flexibleIngredients']>[number]) => {
    const recipeAmount = amount * serving.servings;
    const { kcal, proteinG, carbsG, fatG } = values;
    const k = serving.servings;
    return ingredientView({ foodId, name, unit, measure, flexible, recipeAmount, amount: serving.ingredientAmounts?.[foodId] ?? recipeAmount, values: { kcal: kcal * k, proteinG: proteinG * k, carbsG: carbsG * k, fatG: fatG * k } });
  };
  return { ingredients: [...flexibleIngredients.map(line(true)), ...otherIngredients.map(line(false))] };
};

/** What the member has of one item of the meal, to record or leave out one by one (RF-ALI-CARDAPIO-021 C09). */
export const plannedItem = (item: PlannedItem, memberId: string) => {
  const { recipe } = item;
  const serving = partOfItem(item).servings.find((s) => s.memberId === memberId) ?? { servings: recipe.food ? 1 : item.quantity };
  return {
    itemId: recipe.recipeId,
    name: recipe.name,
    ...dishKind(recipe),
    quantity: round2(serving.servings * (recipe.food?.quantity ?? 1)),
    kcal: round1(eatenOf(recipe, serving).kcal),
    ...plannedIngredients(recipe, serving),
  };
};

/** RN-ALI-CARDAPIO-020: what each member eats in each day with a meal, the daily foods included. */
const dayTotalsOf = ({ meals, dailyTotals = {} }: MenuRecord) => {
  const totals = new Map<string, { memberId: string; date: string; values: Macros }>();
  for (const planned of meals) {
    const { date } = planned;
    for (const serving of planned.servings) {
      const key = `${date}|${serving.memberId}`;
      const before = totals.get(key)?.values ?? dailyTotals[serving.memberId] ?? { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 };
      const eaten = eatenInMeal(planned, serving.memberId);
      totals.set(key, { memberId: serving.memberId, date, values: { kcal: before.kcal + eaten.kcal, proteinG: before.proteinG + eaten.proteinG, carbsG: before.carbsG + eaten.carbsG, fatG: before.fatG + eaten.fatG } });
    }
  }
  return [...totals.values()].map((t) => ({ ...t, values: roundMacros(t.values) }));
};

/** The menu as the command side stores it (only what the query reads). */
export interface MenuRecord {
  readonly menuId: string;
  readonly weekStart: string;
  readonly status: 'draft' | 'approved';
  readonly includeLateSnack: boolean;
  readonly meals: ReadonlyArray<PlannedMeal>;
  readonly dailyTotals?: Readonly<Record<string, Macros>>;
  readonly coverage: ReadonlyArray<{ readonly memberId: string; readonly date: string; readonly percent: Readonly<Record<string, number>> }>;
  readonly warnings: ReadonlyArray<string>;
  readonly approvedAt: string | null;
  /** Grows with every change to the menu. */
  readonly version: number;
}

/** Warnings a member dismissed, of one version of the week's menu (RN-ALI-CARDAPIO-015). */
export interface DismissedWarningsRecord {
  readonly menuId: string;
  readonly menuVersion: number;
  readonly warnings: ReadonlyArray<string>;
}

const round1 = (n: number) => Math.round(n * 10) / 10;
const round2 = (n: number) => Math.round(n * 100) / 100;
const roundMacros = (m: Macros): Macros => ({ kcal: round1(m.kcal), proteinG: round1(m.proteinG), carbsG: round1(m.carbsG), fatG: round1(m.fatG) });

/**
 * RN-ALI-CARDAPIO-014: the guide's steps, in order, with the minimum of eligible recipes of each meal step (product
 * parameters, decided in 2026-12-19, ALI-P-37). A recipe counts in each meal it applies to.
 */
export const GUIDE_RECIPE_STEPS = [
  { step: 'breakfast', meals: ['breakfast'], required: 2 },
  { step: 'lunch_dinner', meals: ['lunch', 'dinner'], required: 3 },
  { step: 'snack', meals: ['afternoon_snack', 'late_snack'], required: 2 },
] as const;

/** RN-ALI-RECEITA-007: at least one ingredient and one serving. */
const eligible = (r: RecipeRecord) => r.ingredients.length > 0 && r.servings >= 1;

/** The recipe steps of the guide: how many eligible recipes each one has. The Home sums them (RN-INI-PASSOS-005). */
export const guideRecipeCounts = (recipes: ReadonlyArray<RecipeRecord>) => {
  const ready = recipes.filter(eligible);
  return GUIDE_RECIPE_STEPS.map((s) => ({
    step: s.step,
    required: s.required,
    count: ready.filter((r) => r.meals.some((m) => (s.meals as readonly string[]).includes(m))).length,
  }));
};

/** Monday of the week of a date (AAAA-MM-DD). */
export const mondayOf = (date: string): string => addDays(date, -((new Date(`${date}T00:00:00.000Z`).getUTCDay() + 6) % 7));

/** What is left of a menu the family discarded: the week has none (RN-ALI-CARDAPIO-025), but it had one (`GetMenuSetupGuide`). */
type DiscardedRecord = { readonly status: 'discarded' };

/** The record keeps once a dish that repeats in the items of the week (ADR-0096 §5); each item says where it is in `dishes`. */
const unpacked = (stored: MenuRecord & { readonly dishes?: ReadonlyArray<PlannedDish> }): MenuRecord => {
  const { dishes, ...menu } = stored;
  if (!dishes) return stored;
  type Packed = Omit<PlannedItem, 'recipe'> & { readonly dish: number };
  return { ...menu, meals: menu.meals.map((m) => (m.items ? { ...m, items: (m.items as unknown as ReadonlyArray<Packed>).map(({ dish, ...item }) => ({ ...item, recipe: dishes[dish]! })) } : m)) };
};

/** The menu of a week, by its Monday. */
export const menuOfWeek = async (views: RecordMirror, familyId: string, weekStart: string): Promise<MenuRecord | undefined> => {
  const record = await views.getRecord<MenuRecord | DiscardedRecord>(familyId, 'menu', weekStart);
  return !record || record.status === 'discarded' ? undefined : unpacked(record);
};

export const listMenus = async (views: RecordMirror, familyId: string): Promise<MenuRecord[]> =>
  (await views.listRecords<MenuRecord | DiscardedRecord>(familyId, 'menu', '')).filter((record) => record.status !== 'discarded').map(unpacked);

/** The menu a week query asks for; `undefined` when the week has none. */
export const findMenu = async (views: ReadModel, q: Pick<WeeklyMenuQuery, 'familyId' | 'weekStart' | 'date'>): Promise<MenuRecord | undefined> => {
  const day = q.weekStart ?? q.date;
  if (!day || !isDate(day)) throw new DomainError('invalid-week', 'Inform the week (Monday) or a date.');
  const weekStart = mondayOf(day);
  if (q.weekStart && weekStart !== q.weekStart) throw new DomainError('invalid-week', 'The week starts on a Monday (AAAA-MM-DD).');
  return menuOfWeek(views, q.familyId, weekStart);
};

/** The menu as the contract answers it; who asks decides which coverage, totals (`only` one member's) and warnings are seen. */
export const menuView = (menu: MenuRecord, { coverage, warnings, only }: Pick<MenuRecord, 'coverage' | 'warnings'> & { readonly only?: string | undefined }) => ({
  menuId: menu.menuId,
  weekStart: menu.weekStart,
  status: menu.status,
  includeLateSnack: menu.includeLateSnack,
  approvedAt: menu.approvedAt,
  meals: menu.meals.map((m) => ({
    date: m.date,
    meal: m.meal,
    recipeId: m.recipe.recipeId,
    recipeName: m.recipe.name,
    ...dishKind(m.recipe),
    servings: m.servings.map((s) => ({ memberId: s.memberId, servings: s.servings, manual: s.manual })),
    ...(m.recipe.flexibleIngredients ? { flexibleIngredients: flexibleView(m.recipe, m.servings) } : {}),
    ...ingredientsView(m.recipe),
    leftoverOf: null,
    perServing: roundMacros(m.recipe.perServing),
    ...(m.items ? { items: m.items.map(itemView) } : {}),
  })),
  dayTotals: dayTotalsOf(menu).filter((t) => !only || t.memberId === only),
  coverage,
  warnings,
});

/** Warnings about one member's target, which another dependent does not see. */
const ofOneMember = (warning: string) => warning.startsWith('coverage:') || warning.startsWith('targets-changed:');

export function createMenuQueries(views: ReadModel) {
  return {
    /** QRY-GetWeeklyMenu (RF-ALI-CARDAPIO-001, -003, -008, -011): by `weekStart`, or the week of `date`. */
    getWeeklyMenu: async (q: WeeklyMenuQuery) => {
      if (q.actor.type !== 'user' && q.actor.type !== 'assistant') throw new ForbiddenError('Only a family member can do this.', 'user-required');
      const stored = await views.getDirectory(q.familyId);
      const me = actingMember(stored?.directory, q.actor.userId);
      const menu = await findMenu(views, q);
      if (!menu) return { menu: null };
      const dismissal = await views.getRecord<DismissedWarningsRecord>(q.familyId, 'menuwarnings', `${me.memberId}#${menu.weekStart}`);
      // Of another version of the menu, the dismissal no longer counts: the warnings that still apply are back (C06).
      const dismissed = dismissal?.menuId === menu.menuId && dismissal.menuVersion === menu.version ? dismissal.warnings : [];
      const seesAll = me.kind === 'adult';
      return {
        menu: menuView(menu, {
          only: seesAll ? undefined : me.memberId,
          coverage: menu.coverage.filter((c) => seesAll || c.memberId === me.memberId),
          warnings: menu.warnings.filter((w) => !dismissed.includes(w)).filter((w) => seesAll || !ofOneMember(w) || w.startsWith(`coverage:${me.memberId}:`) || w === `targets-changed:${me.memberId}`),
        }),
      };
    },

    /**
     * QRY-GetMenuSetupGuide (RF-ALI-CARDAPIO-013, RN-ALI-CARDAPIO-014): read from the family's data on every call,
     * nothing kept twice. Visible for an adult while the family never generated nor duplicated a menu (any menu record,
     * live or discarded) and the member did not dismiss it.
     */
    getMenuSetupGuide: async (q: { readonly actor: Actor; readonly familyId: string }) => {
      if (q.actor.type !== 'user' && q.actor.type !== 'assistant') throw new ForbiddenError('Only a family member can do this.', 'user-required');
      const stored = await views.getDirectory(q.familyId);
      const me = actingMember(stored?.directory, q.actor.userId);
      const adults = (stored?.directory.members ?? []).filter((m) => m.kind === 'adult' && m.status === 'active');
      const [menus, dismissed, recipes, targets] = await Promise.all([
        views.listStored(q.familyId, 'menu', ''),
        views.getRecord(q.familyId, 'guide', `${me.memberId}#menu`),
        views.listRecords<RecipeRecord>(q.familyId, 'recipe', ''),
        Promise.all(adults.map((a) => views.getRecord<MemberTargetsRecord>(q.familyId, 'targets', a.memberId))),
      ]);
      const withTargets = targets.filter((t) => t?.targets).length;
      const firstWithout = adults.find((_, i) => !targets[i]?.targets)?.memberId ?? null;
      const steps = [
        { step: 'targets', done: withTargets === adults.length, count: withTargets, required: Math.max(adults.length, 1), memberId: firstWithout },
        ...guideRecipeCounts(recipes).map(({ step, count, required }) => ({ step, done: count >= required, count, required, memberId: null })),
      ];
      return {
        visible: me.kind === 'adult' && menus.length === 0 && !dismissed,
        completedSteps: steps.filter((s) => s.done).length,
        steps,
      };
    },
  };
}
