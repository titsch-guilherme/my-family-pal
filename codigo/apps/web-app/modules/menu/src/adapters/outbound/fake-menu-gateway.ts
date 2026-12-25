// Fake MenuGateway (dev with `dev.fakeAdapters` and the tests): the example family of the prototype Cardapio
// (Guilherme, Marina and Lia; "today" Saturday 12 December 2026), the approved week of 7 to 13 December, the past
// weeks and an empty next week. Generating copies the family's pattern into the week, as a draft, with the coverage
// warnings of the prototype's `avisos` state; the commands follow the service's rules (DEC-104).

import { addDays, mondayOf, weekDays, type Coverage, type FlexibleIngredient, type FoodServing, type Meal, type MemberRestrictions, type MenuContext, type MenuGuide, type MenuMeal, type RecipeInfo, type RecipeOption, type WeeklyMenu } from '../../domain/menu.ts';
import { MenuError, type MenuGateway, type Slot } from '../../domain/menu-gateway.ts';
import { MAX_TO_BUY, withAdded, withChecked, withMoved, withText, without, type ShoppingItem, type ShoppingList } from '../../domain/shopping.ts';

/** `firstMenu`: a family that never had a menu, as in the prototype's `guia` (RF-ALI-CARDAPIO-013). `flexible`: the
 * bread, the rice and the chicken are flexible, as in `semanaFlexivel` (RF-ALI-CARDAPIO-014). */
export type FakePersona = 'adult' | 'dependent' | 'emptyFamily' | 'firstMenu' | 'flexible' | 'targetMet';

export const FAKE_TODAY = '2026-12-12';
const FAMILY = 'familia-exemplo';
const MEMBERS = [
  { memberId: 'guilherme', displayName: 'Guilherme', kind: 'adult' as const },
  { memberId: 'marina', displayName: 'Marina', kind: 'adult' as const },
  { memberId: 'lia', displayName: 'Lia', kind: 'dependent' as const },
];

/** A recipe, or with `serving` a food marked for the menu (RF-ALI-ALIMENTO-019). */
export interface FakeRecipe extends RecipeOption {
  readonly serving?: FoodServing;
  readonly protein: number;
  readonly carbs: number;
  readonly fat: number;
  readonly allergens: ReadonlyArray<string>;
  readonly notForDiets: ReadonlyArray<string>;
  readonly allergenSources?: Readonly<Record<string, ReadonlyArray<string>>>;
}

const recipe = (recipeId: string, name: string, meals: Meal[], kcal: number, [protein, carbs, fat]: [number, number, number], extra: Partial<FakeRecipe> = {}): FakeRecipe => ({
  recipeId,
  name,
  meals,
  kcal,
  protein,
  carbs,
  fat,
  allergens: [],
  notForDiets: [],
  ...extra,
});

export const FAKE_MENU_RECIPES: ReadonlyArray<FakeRecipe> = [
  recipe('receita-pao-com-ovos-mexidos', 'Pão com ovos mexidos', ['breakfast'], 380, [28, 43, 11], { allergens: ['egg', 'wheat', 'gluten-cereals'] }),
  recipe('receita-frango-ao-curry-com-arroz', 'Frango ao curry com arroz', ['lunch', 'dinner'], 620, [43, 65, 21], {
    allergens: ['milk'],
    notForDiets: ['vegetarian', 'vegan'],
    allergenSources: { milk: ['creme de leite'] },
  }),
  recipe('receita-iogurte-com-granola', 'Iogurte com granola', ['afternoon_snack'], 234, [12, 32, 6], { allergens: ['milk', 'gluten-cereals'], allergenSources: { milk: ['iogurte natural'] } }),
  recipe('receita-omelete-de-legumes', 'Omelete de legumes', ['breakfast', 'dinner'], 410, [36, 15, 23], { allergens: ['egg'] }),
  recipe('receita-arroz-com-frango-grelhado', 'Arroz com frango grelhado', ['lunch', 'dinner'], 620, [39, 62, 24], { notForDiets: ['vegetarian', 'vegan'] }),
  recipe('receita-sopa-de-legumes-com-frango', 'Sopa de legumes com frango', ['dinner'], 350, [28, 32, 11], { notForDiets: ['vegetarian', 'vegan'] }),
  recipe('receita-salada-de-grao-de-bico', 'Salada de grão-de-bico', ['lunch', 'dinner'], 350, [16, 44, 12]),
  recipe('receita-mamao-com-aveia', 'Mamão com aveia', ['breakfast', 'afternoon_snack'], 210, [7, 38, 4], { allergens: ['gluten-cereals'] }),
];

const RESTRICTIONS: Record<string, MemberRestrictions> = {
  guilherme: { memberId: 'guilherme', diet: null, restrictions: ['lactose-intolerance', 'allergy-peanut'], excludedAllergens: ['milk', 'peanut'] },
  marina: { memberId: 'marina', diet: 'vegetarian', restrictions: [], excludedAllergens: [] },
  lia: { memberId: 'lia', diet: null, restrictions: ['allergy-peanut'], excludedAllergens: ['peanut'] },
};

/** Flexible ingredients of the `flexible` persona, by recipe: grams per serving. */
const FLEXIBLE: Readonly<Record<string, ReadonlyArray<readonly [foodId: string, name: string, amountPerServing: number]>>> = {
  'receita-pao-com-ovos-mexidos': [['alimento-pao-frances', 'Pão francês', 60]],
  'receita-frango-ao-curry-com-arroz': [
    ['alimento-arroz-branco-cru', 'Arroz branco cru', 46.25],
    ['alimento-peito-de-frango', 'Peito de frango', 125],
  ],
};
/** What the menu of Saturday changed to reach the targets (prototype Cardapio, `semanaFlexivel`). */
const ADJUSTED: Readonly<Record<string, Readonly<Record<string, number>>>> = {
  'alimento-pao-frances': { guilherme: 150, marina: 75 },
  'alimento-arroz-branco-cru': { guilherme: 60, marina: 60 },
};

type Amounts = ReadonlyArray<{ readonly memberId: string; readonly foodId: string; readonly amount: number }>;

/** The meal with its flexible ingredients: `adjusted` by the menu and `byHand` by an adult, else the recipe's amount. */
function withFlexible(meal: MenuMeal, adjusted: Amounts, byHand: Amounts = []): MenuMeal {
  const of = (list: Amounts, foodId: string, memberId: string) => list.find((a) => a.foodId === foodId && a.memberId === memberId)?.amount;
  const flexibleIngredients = (FLEXIBLE[meal.recipeId] ?? []).map(([foodId, name, amountPerServing]): FlexibleIngredient => {
    const members = meal.servings.map(({ memberId, servings }) => {
      const manual = of(byHand, foodId, memberId);
      const amount = manual ?? of(adjusted, foodId, memberId) ?? amountPerServing * servings;
      return { memberId, amount, adjusted: amount !== amountPerServing * servings, manual: manual !== undefined };
    });
    return { foodId, name, unit: 'g', amountPerServing, members, totalAmount: members.reduce((sum, m) => sum + m.amount, 0) };
  });
  return flexibleIngredients.length > 0 ? { ...meal, flexibleIngredients } : meal;
}

const SATURDAY = '2026-12-12';
const flexibleWeek = (menu: WeeklyMenu): WeeklyMenu => {
  const adjusted = Object.entries(ADJUSTED).flatMap(([foodId, members]) => Object.entries(members).map(([memberId, amount]) => ({ foodId, memberId, amount })));
  const covered: Record<string, Coverage['percent']> = { guilherme: { kcal: 104, protein: 91, carbs: 90, fat: 128 }, marina: { kcal: 106, protein: 97, carbs: 92, fat: 128 } };
  return {
    ...menu,
    meals: menu.meals.map((m) => withFlexible(m, m.date === SATURDAY ? adjusted : [])),
    coverage: menu.coverage.map((c) => (c.date === SATURDAY ? { ...c, percent: covered[c.memberId] ?? c.percent } : c)),
  };
};

/** The day Marina's target is met: the calories and every macro (prototype Cardapio, `semanaAtendida`). */
const metWeek = (menu: WeeklyMenu): WeeklyMenu => ({
  ...menu,
  coverage: menu.coverage.map((c) => (c.date === SATURDAY && c.memberId === 'marina' ? { ...c, percent: { kcal: 101, protein: 95, carbs: 98, fat: 104 } } : c)),
});

const byId = (id: string) => FAKE_MENU_RECIPES.find((r) => r.recipeId === id);

const mealOf = (date: string, meal: Meal, recipeId: string, servings: [number, number, number]): MenuMeal => dishMeal(date, meal, byId(recipeId)!, servings);

const dishMeal = (date: string, meal: Meal, r: FakeRecipe, servings: [number, number, number]): MenuMeal => {
  return {
    date,
    meal,
    itemKind: r.serving ? 'food' : 'recipe',
    ...(r.serving ? { serving: r.serving } : {}),
    recipeId: r.recipeId,
    recipeName: r.name,
    servings: MEMBERS.map((m, i) => ({ memberId: m.memberId, servings: servings[i]!, manual: false })),
    perServing: { kcal: r.kcal, proteinG: r.protein, carbsG: r.carbs, fatG: r.fat },
  };
};

/** The family's usual day (prototype Cardapio, state `semana`). */
const usualDay = (date: string): MenuMeal[] => [
  mealOf(date, 'breakfast', 'receita-pao-com-ovos-mexidos', [2, 1, 1]),
  mealOf(date, 'lunch', 'receita-frango-ao-curry-com-arroz', [1, 1, 1]),
  mealOf(date, 'afternoon_snack', 'receita-iogurte-com-granola', [1.5, 1.75, 1]),
  mealOf(date, 'dinner', 'receita-omelete-de-legumes', [1, 1, 1]),
];

const coverageOf = (weekStart: string): Coverage[] =>
  weekDays(weekStart).flatMap((date) => [
    { memberId: 'guilherme', date, percent: { kcal: 97, protein: 89, carbs: 79, fat: 127 } },
    { memberId: 'marina', date, percent: { kcal: 101, protein: 95, carbs: 82, fat: 127 } },
  ]);

const week = (weekStart: string, menuId: string, mealCount = 28): WeeklyMenu => {
  const days = weekDays(weekStart);
  let meals = days.flatMap(usualDay);
  if (weekStart === '2026-12-07') meals = [...days.slice(0, 6).flatMap(usualDay), mealOf(days[6]!, 'lunch', 'receita-arroz-com-frango-grelhado', [1.5, 1, 1])];
  return { menuId, weekStart, status: 'approved', includeLateSnack: false, approvedAt: `${addDays(weekStart, -1)}T20:00:00.000Z`, meals: meals.slice(0, mealCount), coverage: coverageOf(weekStart), warnings: [] };
};

/** The service's rule in small (DEC-104 items 2 and 5): per day and meal, the least used recipe compatible with every
 * member's restrictions (at most twice a week while there is another), then the name; none leaves the meal empty. */
function planWeek(recipes: ReadonlyArray<FakeRecipe>, days: ReadonlyArray<string>, lateSnack: boolean): { meals: MenuMeal[]; warnings: string[] } {
  const excluded = new Set(Object.values(RESTRICTIONS).flatMap((r) => r.excludedAllergens));
  const diets = new Set(Object.values(RESTRICTIONS).flatMap((r) => (r.diet ? [r.diet] : [])));
  const limiting = new Map<string, number>();
  const compatible = (r: FakeRecipe) => {
    const allergens = r.allergens.filter((a) => excluded.has(a));
    const notFor = r.notForDiets.filter((d) => diets.has(d));
    for (const a of allergens) limiting.set(`allergen:${a}`, (limiting.get(`allergen:${a}`) ?? 0) + 1);
    for (const d of notFor) limiting.set(`diet:${d}`, (limiting.get(`diet:${d}`) ?? 0) + 1);
    return allergens.length === 0 && notFor.length === 0;
  };
  const eligible = recipes.filter(compatible);
  const uses = new Map<string, number>();
  const meals: MenuMeal[] = [];
  const warnings = new Set<string>();
  const slots: Meal[] = ['breakfast', 'lunch', 'afternoon_snack', 'dinner', ...(lateSnack ? (['late_snack'] as Meal[]) : [])];
  for (const date of days) {
    for (const meal of slots) {
      const options = eligible.filter((r) => r.meals.includes(meal) || (meal === 'late_snack' && r.meals.includes('afternoon_snack')));
      if (options.length === 0) {
        warnings.add(`no-recipes:${meal}`);
        continue;
      }
      const pick = [...options].sort((a, b) => (uses.get(a.recipeId) ?? 0) - (uses.get(b.recipeId) ?? 0) || a.name.localeCompare(b.name))[0]!;
      const used = (uses.get(pick.recipeId) ?? 0) + 1;
      uses.set(pick.recipeId, used);
      if (used > 2) warnings.add('repeated-recipes');
      meals.push(dishMeal(date, meal, pick, [meal === 'breakfast' ? 2 : 1, meal === 'afternoon_snack' ? 1.75 : 1, 1]));
    }
  }
  if (warnings.size > 0 && limiting.size > 0) {
    const top = [...limiting.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([code]) => code);
    warnings.add(`restrictions:${top.join(',')}`);
  }
  return { meals, warnings: [...warnings] };
}

const written = (itemId: string, text: string, checkedAt?: string): ShoppingItem => ({ itemId, kind: 'written', text, ...(checkedAt ? { checkedAt } : {}) });
const fromMenu = (foodId: string, name: string, value: number, unit: 'g' | 'mL' = 'g', measure?: { quantity: number; measureId: string; measureName: string }): ShoppingItem => ({
  itemId: foodId,
  kind: 'menu',
  food: { foodId, name },
  amount: { value, unit, ...(measure ? { measure } : {}) },
});

/** Two written items and what the menu of 14 to 20 December asks for: 7 servings of the curry (dados-de-exemplo). */
export const FAKE_SHOPPING: ShoppingList = {
  ready: true,
  toBuy: [
    written('parmesao', 'Parmesão'),
    written('papel-toalha', 'Papel-toalha'),
    fromMenu('cebola', 'Cebola', 262.5, 'g', { quantity: 1.75, measureId: 'medida-grande', measureName: 'large' }),
    fromMenu('arroz-branco-cru', 'Arroz branco cru', 323.75),
    fromMenu('creme-de-leite', 'Creme de leite', 350),
    fromMenu('peito-de-frango', 'Peito de frango', 875),
    fromMenu('azeite', 'Azeite', 23.33),
    fromMenu('curry-em-po', 'Curry em pó', 14),
    fromMenu('leite-de-coco', 'Leite de coco', 350, 'mL'),
  ],
  checked: [
    written('ovos', 'Ovos', '2026-12-12T15:00:00.000Z'),
    written('limao', 'Limão', '2026-12-12T14:00:00.000Z'),
    written('extrato-de-baunilha', 'Extrato de baunilha', '2026-12-12T13:00:00.000Z'),
    written('tortilha', 'Tortilha', '2026-12-12T12:00:00.000Z'),
  ],
};

export interface FakeMenuState {
  readonly persona: FakePersona;
  menus: Record<string, WeeklyMenu>;
  /** Adults with a macro target (the guide's first step). */
  withTargets: ReadonlyArray<string>;
  /** Members who dismissed the guide. */
  guideDismissed: ReadonlyArray<string>;
  /** Warnings each member dismissed, by week; any change to the menu forgets them (RN-ALI-CARDAPIO-015). */
  dismissedWarnings: Record<string, Record<string, ReadonlyArray<string>>>;
  recipes: ReadonlyArray<FakeRecipe>;
  /** Foods marked for the menu, each with its default measure. */
  foods: ReadonlyArray<FakeRecipe>;
  shopping: ShoppingList;
  /** The lists before a removal or a clearing, for "Desfazer". */
  shoppingBefore: ShoppingList | null;
  seq: number;
}

export function createFakeMenuState(persona: FakePersona = 'adult'): FakeMenuState {
  const empty = persona === 'emptyFamily';
  const first = persona === 'firstMenu';
  // The guide's example (prototype Cardapio, `guia`): Guilherme has a target and Marina not; 1 breakfast recipe, 3 for
  // lunch and dinner and none for a snack.
  const firstRecipes = ['receita-pao-com-ovos-mexidos', 'receita-frango-ao-curry-com-arroz', 'receita-arroz-com-frango-grelhado', 'receita-salada-de-grao-de-bico'];
  return {
    persona,
    recipes: empty ? [] : first ? FAKE_MENU_RECIPES.filter((r) => firstRecipes.includes(r.recipeId)) : FAKE_MENU_RECIPES,
    foods: [],
    dismissedWarnings: {},
    withTargets: first ? ['guilherme'] : ['guilherme', 'marina'],
    // The empty family's screens are the week without a menu (`vazio`); the guide has its own persona.
    guideDismissed: empty ? ['guilherme'] : [],
    menus: empty || first
      ? {}
      : {
          '2026-11-16': week('2026-11-16', 'cardapio-2026-11-16', 26),
          '2026-11-23': week('2026-11-23', 'cardapio-2026-11-23'),
          '2026-11-30': week('2026-11-30', 'cardapio-2026-11-30'),
          '2026-12-07': persona === 'flexible' ? flexibleWeek(week('2026-12-07', 'cardapio-2026-12-07')) : persona === 'targetMet' ? metWeek(week('2026-12-07', 'cardapio-2026-12-07')) : week('2026-12-07', 'cardapio-2026-12-07'),
        },
    shopping: empty || first ? { ready: true, toBuy: [], checked: [] } : FAKE_SHOPPING,
    shoppingBefore: null,
    seq: 0,
  };
}

const wait = (ms: number) => (ms > 0 ? new Promise((r) => setTimeout(r, ms)) : Promise.resolve());

export function createFakeMenuGateway(state: FakeMenuState = createFakeMenuState(), latency = 0): MenuGateway {
  const today = FAKE_TODAY;
  const isPast = (weekStart: string) => addDays(weekStart, 6) < today; // the service rule (DEC-333)
  const self = () => (state.persona === 'dependent' ? 'lia' : 'guilherme');
  const adult = () => {
    if (state.persona === 'dependent') throw new MenuError('adult-required');
  };
  const find = (menuId: string) => {
    const menu = Object.values(state.menus).find((m) => m.menuId === menuId);
    if (!menu) throw new MenuError('menu-not-found');
    if (isPast(menu.weekStart)) throw new MenuError('past-week');
    return menu;
  };
  const save = (menu: WeeklyMenu) => {
    state.menus = { ...state.menus, [menu.weekStart]: menu };
    delete state.dismissedWarnings[menu.weekStart];
  };
  const recover = (menu: WeeklyMenu, meals: MenuMeal[]): WeeklyMenu => ({ ...menu, meals: [...meals].sort((a, b) => a.date.localeCompare(b.date) || order(a.meal) - order(b.meal)) });
  const shoppingItem = (itemId: string) => {
    if (![...state.shopping.toBuy, ...state.shopping.checked].some((i) => i.itemId === itemId)) throw new MenuError('shopping-item-not-found');
  };
  const order = (m: Meal) => ['breakfast', 'lunch', 'afternoon_snack', 'dinner', 'late_snack'].indexOf(m);
  const same = (a: Slot, b: Slot) => a.date === b.date && a.meal === b.meal;

  return {
    async getContext() {
      await wait(latency);
      const me = state.persona === 'dependent' ? 'lia' : 'guilherme';
      const context: MenuContext = { familyId: FAMILY, memberId: me, canEdit: state.persona !== 'dependent', members: MEMBERS };
      return context;
    },
    async getWeeklyMenu(_familyId, weekStart) {
      await wait(latency);
      const menu = state.menus[mondayOf(weekStart)] ?? null;
      if (!menu) return null;
      const dismissed = state.dismissedWarnings[menu.weekStart]?.[self()] ?? [];
      const warnings = (menu.warnings ?? []).filter((w) => !dismissed.includes(w));
      if (state.persona !== 'dependent') return { ...structuredClone(menu), warnings };
      return { ...structuredClone(menu), coverage: [], warnings: warnings.filter((w) => !w.startsWith('coverage:') && (!w.startsWith('targets-changed:') || w === `targets-changed:${self()}`)) };
    },
    async generateMenu(_familyId, weekStart, options) {
      // Generating takes a few seconds in the service (ADR-0050): long enough to see the `gerando` state.
      await wait(latency * 20);
      adult();
      if (isPast(weekStart)) throw new MenuError('past-week');
      const dishes = [...state.recipes, ...state.foods];
      if (dishes.length === 0) throw new MenuError('no-recipes');
      if (state.menus[weekStart] && !options.replaceExisting) throw new MenuError('menu-exists');
      const { meals, warnings } = planWeek(dishes, weekDays(weekStart), options.includeLateSnack);
      const menu: WeeklyMenu = {
        menuId: `cardapio-gerado-${++state.seq}`,
        weekStart,
        status: 'draft',
        includeLateSnack: options.includeLateSnack,
        approvedAt: null,
        meals,
        coverage: coverageOf(weekStart),
        warnings: [...warnings, ...[1, 3, 5].map((d, i) => `coverage:marina:${addDays(weekStart, d)}:protein:${[82, 85, 88][i]}`)],
      };
      save(recover(menu, menu.meals as MenuMeal[]));
      return { menuId: menu.menuId, warnings: menu.warnings ?? [] };
    },
    async updateMeal(_familyId, menuId, input) {
      await wait(latency);
      adult();
      const menu = find(menuId);
      const current = menu.meals.find((m) => same(m, input));
      let meals = menu.meals.filter((m) => m !== current);
      if (input.recipeId || input.servings?.length || input.ingredientAmounts?.length) {
        const base = input.recipeId ? mealOf(input.date, input.meal, input.recipeId, [1, 1, 1]) : current;
        if (!base) throw new MenuError('recipe-required');
        if (input.recipeId && !byId(input.recipeId)) throw new MenuError('recipe-not-found');
        const servings = MEMBERS.map((m) => {
          const manual = input.servings?.find((s) => s.memberId === m.memberId);
          const kept = current?.servings.find((s) => s.memberId === m.memberId && s.manual);
          const auto = input.recipeId ? base.servings.find((s) => s.memberId === m.memberId)! : (current?.servings.find((s) => s.memberId === m.memberId) ?? { memberId: m.memberId, servings: 1, manual: false });
          return manual ? { memberId: m.memberId, servings: manual.servings, manual: true } : (kept ?? auto);
        });
        const kept = (manual: boolean): Amounts =>
          (input.recipeId ? [] : (current?.flexibleIngredients ?? [])).flatMap((i) => i.members.flatMap((m) => (m.adjusted && m.manual === manual ? [{ foodId: i.foodId, memberId: m.memberId, amount: m.amount }] : [])));
        const next = { ...base, servings };
        meals = [...meals, state.persona === 'flexible' ? withFlexible(next, kept(false), [...(input.ingredientAmounts ?? []), ...kept(true)]) : next];
      } else if (!current) {
        throw new MenuError('meal-not-found');
      }
      save(recover(menu, meals));
    },
    async approveMenu(_familyId, menuId) {
      await wait(latency);
      adult();
      const menu = find(menuId);
      if (menu.status === 'approved') throw new MenuError('already-approved');
      save({ ...menu, status: 'approved', approvedAt: `${today}T16:10:00.000Z` });
    },
    async dismissWarnings(_familyId, menuId, warnings) {
      await wait(latency);
      const { weekStart } = find(menuId);
      const ofWeek = state.dismissedWarnings[weekStart] ?? {};
      state.dismissedWarnings = { ...state.dismissedWarnings, [weekStart]: { ...ofWeek, [self()]: [...(ofWeek[self()] ?? []), ...warnings] } };
    },
    async duplicateMeal(_familyId, menuId, from, to) {
      await wait(latency);
      adult();
      const menu = find(menuId);
      const source = menu.meals.find((m) => same(m, from));
      if (!source) throw new MenuError('meal-not-found');
      const meals = [...menu.meals.filter((m) => !to.some((t) => same(t, m))), ...to.map((t) => ({ ...source, date: t.date, meal: t.meal, servings: source.servings.map((s) => ({ ...s })) }))];
      save(recover(menu, meals));
    },
    async duplicateWeek(_familyId, sourceWeekStart, targetWeekStart, replaceExisting) {
      await wait(latency);
      adult();
      if (isPast(targetWeekStart)) throw new MenuError('past-week');
      const source = state.menus[sourceWeekStart];
      if (!source) throw new MenuError('menu-not-found');
      if (state.menus[targetWeekStart] && !replaceExisting) throw new MenuError('menu-exists');
      const offset = Math.round((Date.parse(targetWeekStart) - Date.parse(sourceWeekStart)) / 86_400_000);
      save({
        menuId: `cardapio-copia-${++state.seq}`,
        weekStart: targetWeekStart,
        status: 'draft',
        includeLateSnack: source.includeLateSnack,
        approvedAt: null,
        meals: source.meals.map((m) => ({ ...m, date: addDays(m.date, offset) })),
        coverage: coverageOf(targetWeekStart),
        warnings: [],
      });
    },
    async listRecipes() {
      await wait(latency);
      return state.recipes.map(({ recipeId, name, meals, kcal }) => ({ recipeId, name, meals, kcal }));
    },
    async getRecipe(_familyId, recipeId) {
      await wait(latency);
      const r = state.recipes.find((x) => x.recipeId === recipeId);
      if (!r) throw new MenuError('recipe-not-found');
      const info: RecipeInfo = { recipeId: r.recipeId, name: r.name, meals: r.meals, allergens: r.allergens, notForDiets: r.notForDiets, allergenSources: r.allergenSources };
      return info;
    },
    async getFood(_familyId, foodId) {
      await wait(latency);
      const f = state.foods.find((x) => x.recipeId === foodId);
      if (!f) throw new MenuError('food-not-found');
      return { recipeId: f.recipeId, name: f.name, meals: f.meals, allergens: f.allergens, notForDiets: f.notForDiets };
    },
    async getRestrictions(_familyId, memberId) {
      await wait(latency);
      return RESTRICTIONS[memberId] ?? null;
    },
    // RN-ALI-CARDAPIO-014, as the service reads it (servico-alimentacao, menu-queries.ts).
    async getSetupGuide() {
      await wait(latency);
      const me = state.persona === 'dependent' ? 'lia' : 'guilherme';
      const adults = MEMBERS.filter((m) => m.kind === 'adult').map((m) => m.memberId);
      const withTargets = adults.filter((a) => state.withTargets.includes(a)).length;
      const ready = (meals: ReadonlyArray<Meal>) => state.recipes.filter((r) => r.meals.some((m) => meals.includes(m))).length;
      const recipeStep = (step: 'breakfast' | 'lunch_dinner' | 'snack', meals: ReadonlyArray<Meal>, required: number) => {
        const count = ready(meals);
        return { step, done: count >= required, count, required, memberId: null };
      };
      const steps = [
        { step: 'targets' as const, done: withTargets === adults.length, count: withTargets, required: adults.length, memberId: adults.find((a) => !state.withTargets.includes(a)) ?? null },
        recipeStep('breakfast', ['breakfast'], 2),
        recipeStep('lunch_dinner', ['lunch', 'dinner'], 3),
        recipeStep('snack', ['afternoon_snack', 'late_snack'], 2),
      ];
      const guide: MenuGuide = {
        visible: me !== 'lia' && Object.keys(state.menus).length === 0 && !state.guideDismissed.includes(me),
        completedSteps: steps.filter((s) => s.done).length,
        steps,
      };
      return guide;
    },
    async dismissSetupGuide() {
      await wait(latency);
      adult();
      state.guideDismissed = [...state.guideDismissed, 'guilherme'];
    },
    async getShoppingList() {
      await wait(latency);
      return structuredClone(state.shopping);
    },
    async prepareShoppingList() {
      await wait(latency);
      state.shopping = { ...state.shopping, ready: true };
    },
    async addShoppingItems(_familyId, texts) {
      await wait(latency);
      if (state.shopping.toBuy.length + texts.length > MAX_TO_BUY) throw new MenuError('shopping-list-full');
      const items = texts.map((text) => written(`item-${++state.seq}`, text));
      state.shopping = withAdded(state.shopping, items);
      return items.map((i) => i.itemId);
    },
    async updateShoppingItem(_familyId, itemId, { text, beforeItemId }) {
      await wait(latency);
      shoppingItem(itemId);
      if (text !== undefined) state.shopping = withText(state.shopping, itemId, text);
      if (beforeItemId !== undefined) state.shopping = withMoved(state.shopping, itemId, beforeItemId);
    },
    async setShoppingItemsChecked(_familyId, itemIds, checked) {
      await wait(latency);
      itemIds.forEach(shoppingItem);
      for (const id of itemIds) state.shopping = withChecked(state.shopping, id, checked, `${today}T16:10:00.000Z`);
    },
    async removeShoppingItem(_familyId, itemId) {
      await wait(latency);
      shoppingItem(itemId);
      state.shoppingBefore = state.shopping;
      state.shopping = without(state.shopping, itemId);
    },
    async clearCheckedShoppingItems() {
      await wait(latency);
      state.shoppingBefore = state.shopping;
      state.shopping = { ...state.shopping, checked: [] };
      return state.shoppingBefore.checked.map((i) => i.itemId);
    },
    async restoreShoppingItems() {
      await wait(latency);
      state.shopping = state.shoppingBefore ?? state.shopping;
    },
  };
}
