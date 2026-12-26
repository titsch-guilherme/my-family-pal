// Query of the family's weekly menu (QRY-GetWeeklyMenu). Any member reads it (RN-ALI-CARDAPIO-013); a dependent sees
// only his own coverage (the contract's authorization), adults see everyone's (PQ-028).

import type { Actor } from '@mfp/service-kit';
import { DomainError, ForbiddenError } from '@mfp/service-kit/errors';
import { actingMember } from '../domain/access.ts';
import { addDays, isDate } from '../domain/dates.ts';
import type { Meal } from '../domain/diary-view.ts';
import type { MemberTargetsRecord } from '../domain/diary-view.ts';
import type { RecipeRecord } from '../domain/recipe-view.ts';
import type { ReadModel } from '../ports/read-model.ts';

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

/** The menu as the command side stores it (only what the query reads). */
export interface MenuRecord {
  readonly menuId: string;
  readonly weekStart: string;
  readonly status: 'draft' | 'approved';
  readonly includeLateSnack: boolean;
  readonly meals: ReadonlyArray<{
    readonly date: string;
    readonly meal: Meal;
    readonly recipe: PlannedDish;
    readonly servings: ReadonlyArray<ServingRecord>;
  }>;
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

/** The menu a week query asks for; `undefined` when the week has none. */
export const findMenu = async (views: ReadModel, q: Pick<WeeklyMenuQuery, 'familyId' | 'weekStart' | 'date'>): Promise<MenuRecord | undefined> => {
  const day = q.weekStart ?? q.date;
  if (!day || !isDate(day)) throw new DomainError('invalid-week', 'Inform the week (Monday) or a date.');
  const weekStart = mondayOf(day);
  if (q.weekStart && weekStart !== q.weekStart) throw new DomainError('invalid-week', 'The week starts on a Monday (AAAA-MM-DD).');
  return views.getRecord<MenuRecord>(q.familyId, 'menu', weekStart);
};

/** The menu as the contract answers it; who asks decides which coverage and warnings are seen. */
export const menuView = (menu: MenuRecord, { coverage, warnings }: Pick<MenuRecord, 'coverage' | 'warnings'>) => ({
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
    leftoverOf: null,
    perServing: { kcal: round1(m.recipe.perServing.kcal), proteinG: round1(m.recipe.perServing.proteinG), carbsG: round1(m.recipe.perServing.carbsG), fatG: round1(m.recipe.perServing.fatG) },
  })),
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
          coverage: menu.coverage.filter((c) => seesAll || c.memberId === me.memberId),
          warnings: menu.warnings.filter((w) => !dismissed.includes(w)).filter((w) => seesAll || !ofOneMember(w) || w.startsWith(`coverage:${me.memberId}:`) || w === `targets-changed:${me.memberId}`),
        }),
      };
    },

    /**
     * QRY-GetMenuSetupGuide (RF-ALI-CARDAPIO-013, RN-ALI-CARDAPIO-014): read from the family's data on every call,
     * nothing kept twice. Visible for an adult while the family never generated nor duplicated a menu (any menu record,
     * live or removed) and the member did not dismiss it.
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
