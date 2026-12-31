import { unpacked } from '../src/application/menu-records.ts';
import type { WeeklyMenu } from '../src/domain/menu.ts';
import { FAMILY, MEMBERS, PEOPLE, type Person, type makeHarness } from './helpers.ts';

type Harness = Awaited<ReturnType<typeof makeHarness>>;

/** Week of the example data: Monday 7 to Sunday 13 December 2026 ("today" is Tuesday 8). */
export const WEEK = '2026-12-07';
export const NEXT_WEEK = '2026-12-14';
export const PAST_WEEK = '2026-11-30';

/** Family food of 100 kcal per 100 g, so a recipe's calories per serving follow its grams. */
const BASE = { familyId: FAMILY, name: 'Base do cardápio', state: 'solid', basis: { kind: 'per100' }, values: { kcal: 100, proteinG: 7.5, carbsG: 12.5, fatG: 2.2 } } as const;

export interface RecipeSpec {
  readonly name: string;
  readonly meals: ReadonlyArray<string>;
  /** Calories of one serving (the recipe has 1 serving of this many grams of the base food). */
  readonly kcal: number;
  readonly allergens?: ReadonlyArray<string>;
  readonly notForDiets?: ReadonlyArray<string>;
}

/** Enough recipes to vary a week: 4 breakfasts, 4 afternoon snacks and 7 lunch or dinner dishes. */
export const VARIED: ReadonlyArray<RecipeSpec> = [
  ...['Omelete de legumes', 'Mingau de aveia', 'Pão com ovo', 'Tapioca com queijo'].map((name) => ({ name, meals: ['breakfast'], kcal: 450 })),
  ...['Iogurte com frutas', 'Banana com aveia', 'Sanduíche natural', 'Vitamina de morango'].map((name) => ({ name, meals: ['afternoon_snack'], kcal: 200 })),
  ...[
    'Frango ao curry com arroz integral',
    'Sopa de legumes com frango',
    'Strogonoff leve de carne',
    'Peixe assado com batatas',
    'Feijoada light',
    'Escondidinho de mandioca',
    'Salada de grão-de-bico',
  ].map((name) => ({ name, meals: ['lunch', 'dinner'], kcal: 600 })),
];

/** Creates the recipes (one family food per allergen/diet combination) and returns their ids by name. */
export const seedRecipes = async (h: Harness, specs: ReadonlyArray<RecipeSpec> = VARIED): Promise<Record<string, string>> => {
  const foods = new Map<string, string>();
  const foodFor = async (spec: RecipeSpec) => {
    const key = JSON.stringify([spec.allergens ?? [], spec.notForDiets ?? []]);
    if (!foods.has(key)) {
      const body = { ...BASE, name: `${BASE.name} ${foods.size + 1}`, allergens: spec.allergens ?? [], notForDiets: spec.notForDiets ?? [] };
      foods.set(key, (await h.ok<{ foodId: string }>(PEOPLE.marina, 'CreateFood', body)).foodId);
    }
    return foods.get(key)!;
  };
  const ids: Record<string, string> = {};
  for (const spec of specs) {
    const foodId = await foodFor(spec);
    const body = { familyId: FAMILY, name: spec.name, servings: 1, meals: spec.meals, ingredients: [{ foodId, measureId: 'gram', quantity: spec.kcal }] };
    ids[spec.name] = (await h.ok<{ recipeId: string }>(PEOPLE.marina, 'CreateRecipe', body)).recipeId;
  }
  return ids;
};

export const setTargets = (h: Harness, memberId: string, targets: object, who: Person = PEOPLE.guilherme) => h.ok(who, 'SetMemberMacroTargets', { familyId: FAMILY, memberId, targets });

/** Targets of the example: Guilherme 2,400 kcal (by %), Marina 120 g protein / 200 g carbs / 60 g fat. */
export const exampleTargets = async (h: Harness) => {
  await setTargets(h, MEMBERS.guilherme, { mode: 'percent', kcal: 2400, proteinG: null, carbsG: null, fatG: null, percent: { carbs: 45, protein: 25, fat: 30 } });
  await setTargets(h, MEMBERS.marina, { mode: 'grams', proteinG: 120, carbsG: 200, fatG: 60 });
};

export const generate = (h: Harness, weekStart = WEEK, extra: object = {}, who: Person = PEOPLE.guilherme) =>
  h.send<{ menuId: string; coverageOk: boolean; warnings: string[] }>(who, 'GenerateWeeklyMenu', { familyId: FAMILY, weekStart, ...extra });

export const menuOf = (h: Harness, weekStart = WEEK) => {
  const stored = h.store.records.get(`${FAMILY}#menu#${weekStart}`)?.data as WeeklyMenu | undefined;
  return stored && (unpacked(stored) as Record<string, any>);
};

export const mealOf = (h: Harness, date: string, meal: string, weekStart = WEEK) =>
  (menuOf(h, weekStart)?.meals as Array<Record<string, any>> | undefined)?.find((m) => m.date === date && m.meal === meal);
