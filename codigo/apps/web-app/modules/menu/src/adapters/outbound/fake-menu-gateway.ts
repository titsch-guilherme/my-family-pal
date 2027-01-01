// Fake MenuGateway (dev with `dev.fakeAdapters` and the tests): the example family of the prototype Cardapio
// (Guilherme, Marina and Lia; "today" Saturday 12 December 2026), the approved week of 7 to 13 December, the past
// weeks and an empty next week. Generating copies the family's pattern into the week, as a draft, with the coverage
// warnings of the prototype's `avisos` state; the commands follow the service's rules (DEC-104).

import { addDays, itemsOf, MEAL_ITEMS_MAX, MEALS, mondayOf, weekDays, type Coverage, type DayPreview, type DayTotal, type Dish, type FlexibleIngredient, type FoodServing, type MacroTargets, type Macros, type Meal, type MealChoice, type MemberRestrictions, type MenuContext, type MenuGuide, type MenuItem, type MenuMeal, type PickedItem, type RecipeInfo, type WeeklyMenu } from '../../domain/menu.ts';
import { portionOf, quantityAt, reworks, valuesOf } from '../../domain/adjust.ts';
import { MenuError, type MealChange, type MenuGateway, type Slot } from '../../domain/menu-gateway.ts';
import { idsOf, isPlanned } from '../../domain/plan.ts';
import { MAX_TO_BUY, withAdded, withChecked, withMoved, withText, without, type ShoppingItem, type ShoppingList } from '../../domain/shopping.ts';

/** `planning`: the recipes of the prototype's step by step and the menu of the week before (RF-ALI-CARDAPIO-016).
 * `firstMenu`: a family that never had a menu, as in the prototype's `guia` (RF-ALI-CARDAPIO-013). `flexible`: the
 * bread, the rice and the chicken are flexible, as in `semanaFlexivel` (RF-ALI-CARDAPIO-014). `several`: the same week with
 * a lunch of four foods, as in `semanaVarios` (RF-ALI-CARDAPIO-021). */
export type FakePersona = 'adult' | 'dependent' | 'emptyFamily' | 'firstMenu' | 'flexible' | 'several' | 'targetMet' | 'planning' | 'unreadMember';

export const FAKE_TODAY = '2026-12-12';
const FAMILY = 'familia-exemplo';
const MEMBERS = [
  { memberId: 'guilherme', displayName: 'Guilherme', kind: 'adult' as const },
  { memberId: 'marina', displayName: 'Marina', kind: 'adult' as const },
  { memberId: 'lia', displayName: 'Lia', kind: 'dependent' as const },
];

/** A recipe, or with `serving` a food marked for the menu (RF-ALI-ALIMENTO-019). */
export interface FakeRecipe {
  readonly recipeId: string;
  readonly name: string;
  readonly meals: ReadonlyArray<Meal>;
  readonly kcal: number;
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
  recipe('receita-iogurte-com-granola', 'Iogurte com granola', ['afternoon_snack'], 234.3, [12, 32, 6], { allergens: ['milk', 'gluten-cereals'], allergenSources: { milk: ['iogurte natural'] } }),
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

/** The swap of the prototype with somebody's restrictions unread (Cardapio, `trocarNaoLida`). */
const STROGONOFF = recipe('receita-strogonoff-leve-de-frango', 'Strogonoff leve de frango', ['lunch', 'dinner'], 520, [38, 48, 19], { allergens: ['milk'], allergenSources: { milk: ['creme de leite'] } });

/** The dishes of the prototype's step by step (Cardapio, `montarDia` to `montarResumo`). */
export const FAKE_PLAN_RECIPES: ReadonlyArray<FakeRecipe> = [
  recipe('receita-pao-com-ovos-mexidos', 'Pão com ovos mexidos', ['breakfast'], 380, [28.5, 42.8, 10.6]),
  recipe('receita-mingau-de-aveia', 'Mingau de aveia com banana', ['breakfast'], 330, [14, 52, 8]),
  recipe('receita-panqueca-de-banana', 'Panqueca de banana e aveia', ['breakfast'], 350, [18, 48, 10]),
  recipe('receita-tofu-xadrez', 'Tofu xadrez com arroz', ['lunch'], 540, [36, 58, 17]),
  recipe('receita-arroz-feijao-e-ovo', 'Arroz, feijão e ovo', ['lunch'], 560, [27, 78, 15]),
  recipe('receita-macarrao-com-lentilha', 'Macarrão com lentilha', ['lunch'], 530, [28, 84, 9]),
  recipe('receita-vitamina-de-morango', 'Vitamina de morango com soja', ['afternoon_snack'], 230, [14, 30, 6]),
  recipe('receita-fruta-com-castanhas', 'Fruta com castanhas', ['afternoon_snack'], 210, [5, 26, 11]),
  recipe('receita-sanduiche-de-homus', 'Sanduíche de homus', ['afternoon_snack'], 290, [12, 40, 9]),
  recipe('receita-omelete-de-legumes', 'Omelete de legumes', ['dinner'], 410, [35.9, 15.4, 22.8]),
  recipe('receita-sopa-de-lentilha', 'Sopa de lentilha', ['lunch', 'dinner'], 380, [24, 52, 8]),
  recipe('receita-escondidinho-de-legumes', 'Escondidinho de legumes', ['lunch', 'dinner'], 430, [22, 52, 14]),
  recipe('receita-salada-de-grao-de-bico', 'Salada de grão-de-bico', ['lunch', 'dinner'], 350, [14, 45, 12]),
  recipe('receita-frango-ao-curry-com-arroz', 'Frango ao curry com arroz', ['lunch', 'dinner'], 620, [43, 65, 19], { allergens: ['milk'], notForDiets: ['vegetarian', 'vegan'], allergenSources: { milk: ['creme de leite'] } }),
  recipe('receita-feijoada', 'Feijoada', ['lunch', 'dinner'], 810, [48, 62, 40], { notForDiets: ['vegetarian', 'vegan'] }),
];

const food = (recipeId: string, name: string, kcal: number, macros: [number, number, number], serving: FoodServing): FakeRecipe => recipe(recipeId, name, [], kcal, macros, { serving });
const grams = (quantity: number): FoodServing => ({ quantity, measureId: 'gram', measureName: 'gram', baseAmount: quantity, baseUnit: 'g' });
/** Foods of the search that nobody marked for the menu (prototype Cardapio, `montarVarios` and `refeicaoVarios`). */
export const FAKE_PLATE_FOODS: ReadonlyArray<FakeRecipe> = [
  food('alimento-arroz-integral-cozido', 'Arroz integral cozido', 184.5, [4.05, 37.95, 1.5], grams(150)),
  food('alimento-feijao-preto-cozido', 'Feijão preto cozido', 132, [8.9, 23.7, 0.5], { quantity: 1, measureId: 'medida-concha', measureName: 'concha', baseAmount: 100, baseUnit: 'g' }),
  food('alimento-ovo-cozido', 'Ovo cozido', 78, [6.3, 0.6, 5.3], { quantity: 1, measureId: 'medida-unidade', measureName: 'unit', baseAmount: 50, baseUnit: 'g' }),
  food('alimento-salada-de-folhas', 'Salada de folhas', 12, [0.72, 2.04, 0.12], grams(60)),
];
const PLATE: ReadonlyArray<PickedItem> = FAKE_PLATE_FOODS.map((f) => ({ itemKind: 'food', itemId: f.recipeId, measureId: f.serving!.measureId, quantity: f.serving!.quantity }));

type FakeFlexible = readonly [foodId: string, name: string, amountPerServing: number, perGram: readonly [kcal: number, protein: number, carbs: number, fat: number]];
const RICE = (amount: number): FakeFlexible => ['alimento-arroz-branco-cru', 'Arroz branco cru', amount, [3.622, 0.07, 0.8, 0.005]];
/** The rice of the step by step, which the prototype calls only "arroz". */
const PLAIN_RICE: FakeFlexible = ['alimento-arroz', 'Arroz', 50, RICE(50)[3]];
const BREAD: FakeFlexible = ['alimento-pao-frances', 'Pão francês', 60, [2.7, 0.09, 0.55, 0.02]];
/** Flexible ingredients of the personas `flexible` and `planning`, by recipe: g per serving and what each g is worth. */
const FLEXIBLE: Readonly<Record<string, ReadonlyArray<FakeFlexible>>> = {
  'receita-pao-com-ovos-mexidos': [BREAD],
  'receita-frango-ao-curry-com-arroz': [RICE(46.25), ['alimento-peito-de-frango', 'Peito de frango', 125, [1.65, 0.31, 0, 0.036]]],
  'receita-tofu-xadrez': [PLAIN_RICE],
  'receita-arroz-feijao-e-ovo': [PLAIN_RICE],
  'receita-macarrao-com-lentilha': [['alimento-macarrao', 'Macarrão', 80, [3.6, 0.12, 0.74, 0.015]]],
  'receita-sanduiche-de-homus': [BREAD],
};
/** In a plate, no recipe is flexible here. */
const flexibleOf = (meal: MenuMeal) => (meal.items ? [] : (FLEXIBLE[meal.recipeId] ?? []));
/** What the menu of Saturday changed to reach the targets (prototype Cardapio, `semanaFlexivel`). */
const ADJUSTED: Readonly<Record<string, Readonly<Record<string, number>>>> = {
  'alimento-pao-frances': { guilherme: 100, marina: 80 },
  'alimento-arroz-branco-cru': { guilherme: 80, marina: 60 },
};
const TARGETS: Readonly<Record<string, MacroTargets>> = {
  guilherme: { kcal: 2200, proteinG: 138, carbsG: 248, fatG: 73 },
  marina: { kcal: 1800, proteinG: 110, carbsG: 200, fatG: 62 },
};

type Amounts = ReadonlyArray<{ readonly memberId: string; readonly foodId: string; readonly amount: number }>;

/** The meal with its flexible ingredients: `adjusted` by the menu and `byHand` by an adult, else the recipe's amount. */
function withFlexible(meal: MenuMeal, adjusted: Amounts, byHand: Amounts = []): MenuMeal {
  const of = (list: Amounts, foodId: string, memberId: string) => list.find((a) => a.foodId === foodId && a.memberId === memberId)?.amount;
  const flexible = flexibleOf(meal);
  if (flexible.length === 0) return meal;
  const flexibleIngredients = flexible.map(([foodId, name, amountPerServing]): FlexibleIngredient => {
    const members = meal.servings.map(({ memberId, servings }) => {
      const manual = of(byHand, foodId, memberId);
      const amount = manual ?? of(adjusted, foodId, memberId) ?? amountPerServing * servings;
      return { memberId, amount, adjusted: amount !== amountPerServing * servings, manual: manual !== undefined };
    });
    return { foodId, name, unit: 'g', amountPerServing, members, totalAmount: members.reduce((sum, m) => sum + m.amount, 0) };
  });
  const ingredients = flexible.map(([foodId, name, amount, [kcal, protein, carbs, fat]]) => ({
    foodId,
    name,
    unit: 'g' as const,
    flexible: true,
    amountPerServing: amount,
    values: { kcal: kcal * amount, proteinG: protein * amount, carbsG: carbs * amount, fatG: fat * amount },
  }));
  return { ...meal, flexibleIngredients, ingredients };
}

/** What each member eats in each day with meals, as the service adds it up. */
export const totalsOf = (meals: ReadonlyArray<MenuMeal>): DayTotal[] =>
  [...new Set(meals.map((m) => m.date))].flatMap((date) =>
    MEMBERS.map(({ memberId }) => {
      const values = meals.filter((m) => m.date === date).reduce<Macros>((sum, m) => {
        const v = valuesOf(m, portionOf(m, memberId));
        return { kcal: sum.kcal + v.kcal, proteinG: sum.proteinG + v.proteinG, carbsG: sum.carbsG + v.carbsG, fatG: sum.fatG + v.fatG };
      }, { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 });
      return { memberId, date, values };
    }),
  );
const percentOf = (values: Macros, target: MacroTargets, part = 1): Coverage['percent'] => {
  const of = (value: number, goal: number | null | undefined) => Math.round((value / ((goal ?? 1) * part)) * 100);
  return { kcal: of(values.kcal, target.kcal), protein: of(values.proteinG, target.proteinG), carbs: of(values.carbsG, target.carbsG), fat: of(values.fatG, target.fatG) };
};

/** The part of the day's target of each meal (RN-ALI-DIARIO-004, as the prototype's calculation). */
const SHARE: Readonly<Record<Meal, number>> = { breakfast: 0.22, lunch: 0.35, afternoon_snack: 0.13, dinner: 0.3, late_snack: 0.05 };

/** What "Completar com o app" chooses in the prototype, from Monday on; what is not there follows the usual choice. */
const PLAN_WEEK: ReadonlyArray<Partial<Record<Meal, string>>> = [
  ['pao-com-ovos-mexidos', 'tofu-xadrez', 'vitamina-de-morango', 'omelete-de-legumes'],
  ['mingau-de-aveia', 'arroz-feijao-e-ovo', 'sanduiche-de-homus', 'omelete-de-legumes'],
  ['panqueca-de-banana', 'macarrao-com-lentilha', 'vitamina-de-morango', 'sopa-de-lentilha'],
  ['pao-com-ovos-mexidos', 'arroz-feijao-e-ovo', 'fruta-com-castanhas', 'escondidinho-de-legumes'],
  ['mingau-de-aveia', 'tofu-xadrez', 'vitamina-de-morango', 'escondidinho-de-legumes'],
  ['panqueca-de-banana', 'salada-de-grao-de-bico', 'sanduiche-de-homus', 'sopa-de-lentilha'],
  ['pao-com-ovos-mexidos', 'macarrao-com-lentilha', 'fruta-com-castanhas', 'omelete-de-legumes'],
].map(([breakfast, lunch, snack, dinner]) => ({ breakfast: `receita-${breakfast}`, lunch: `receita-${lunch}`, afternoon_snack: `receita-${snack}`, dinner: `receita-${dinner}` }));

const FIT_SERVINGS = [0.75, 1, 1.25, 1.5, 1.75, 2];
const FIT_FACTORS = Array.from({ length: 21 }, (_, i) => 0.5 + i * 0.125);
const inFives = (amount: number) => Math.round(amount / 5) * 5;

/** What brings a member's day closest to the target, by trial as in the prototype: the servings and the factor of the flexible ingredients. */
function fitMember(meals: ReadonlyArray<MenuMeal>, target: MacroTargets, part: number): { readonly servings: ReadonlyArray<number>; readonly factor: number } {
  const goals = [target.kcal, target.proteinG, target.carbsG, target.fatG].map((g) => (g ?? 1) * part);
  const perServing = meals.map(({ perServing: v }) => [v.kcal, v.proteinG, v.carbsG, v.fatG]);
  const flexible = meals.flatMap(flexibleOf);
  const factors = flexible.length > 0 ? FIT_FACTORS : [1];
  // What the flexible ingredients add to a day with one serving of each recipe, by factor.
  const added = factors.map((f) => goals.map((_, n) => flexible.reduce((sum, [, , amount, perGram]) => sum + (inFives(amount * f) - amount) * perGram[n]!, 0)));
  let best: { readonly cost: number; readonly servings: ReadonlyArray<number>; readonly factor: number } = { cost: Infinity, servings: meals.map(() => 1), factor: 1 };
  const walk = (i: number, servings: ReadonlyArray<number>) => {
    if (i < meals.length) {
      for (const s of flexibleOf(meals[i]!).length > 0 ? [1] : FIT_SERVINGS) walk(i + 1, [...servings, s]);
      return;
    }
    const base = goals.map((_, n) => servings.reduce((sum, s, m) => sum + s * perServing[m]![n]!, 0));
    const away = servings.reduce((sum, s) => sum + Math.abs(s - 1), 0);
    factors.forEach((factor, f) => {
      const missed = goals.reduce((sum, goal, n) => sum + (((base[n]! + added[f]![n]!) / goal - 1) * (n === 0 ? 1.6 : 1)) ** 2, 0);
      const cost = missed + 0.004 * (away + Math.abs(factor - 1));
      if (cost < best.cost) best = { cost, servings, factor };
    });
  };
  walk(0, []);
  return best;
}

/** The amounts of a day, in small: the flexible ingredients cover what is missing, and the servings of the other recipes. */
function fitDay(meals: ReadonlyArray<MenuMeal>, decided: ReadonlyArray<Meal>): { readonly meals: MenuMeal[]; readonly coverage: Coverage[] } {
  const part = Math.min(1, decided.reduce((sum, m) => sum + SHARE[m], 0)) || 1;
  const fits = Object.entries(TARGETS).map(([memberId, target]) => ({ memberId, ...fitMember(meals, target, part) }));
  const amounts: Amounts = fits.flatMap(({ memberId, factor }) =>
    meals.flatMap(flexibleOf).map(([foodId, , amount]) => ({ memberId, foodId, amount: inFives(amount * factor) })),
  );
  const fitted = meals.map((m, i) => withFlexible(served({ ...m, servings: m.servings.map((s) => ({ ...s, servings: fits.find((f) => f.memberId === s.memberId)?.servings[i] ?? 1 })) }), amounts));
  const totals = totalsOf(fitted);
  return { meals: fitted, coverage: Object.entries(TARGETS).flatMap(([memberId, target]) => totals.filter((t) => t.memberId === memberId).map((t) => ({ memberId, date: t.date, percent: percentOf(t.values, target, part) }))) };
}

const SATURDAY = '2026-12-12';
const FLEXIBLE_SERVINGS: Partial<Record<Meal, Readonly<Record<string, number>>>> = { afternoon_snack: { guilherme: 1.5 }, dinner: { guilherme: 1.25 } };
const flexibleWeek = (menu: WeeklyMenu): WeeklyMenu => {
  const adjusted = Object.entries(ADJUSTED).flatMap(([foodId, members]) => Object.entries(members).map(([memberId, amount]) => ({ foodId, memberId, amount })));
  const covered: Record<string, Coverage['percent']> = { guilherme: { kcal: 95, protein: 101, carbs: 91, fat: 94 }, marina: { kcal: 96, protein: 110, carbs: 87, fat: 96 } };
  return {
    ...menu,
    // A recipe with a flexible ingredient stays at one serving (RF-ALI-CARDAPIO-017).
    meals: menu.meals.map((m) => (m.date === SATURDAY ? withFlexible({ ...m, servings: m.servings.map((s) => ({ ...s, servings: FLEXIBLE_SERVINGS[m.meal]?.[s.memberId] ?? 1 })) }, adjusted) : withFlexible(m, []))),
    coverage: menu.coverage.map((c) => (c.date === SATURDAY ? { ...c, percent: covered[c.memberId] ?? c.percent } : c)),
  };
};

/** The lunch of Saturday with four foods, by the short names of the prototype (Cardapio, `semanaVarios`), and its coverage. */
const SHORT_NAMES = ['Arroz integral', 'Feijão preto', 'Ovo', 'Salada'];
const SEVERAL_COVERAGE: Record<string, Coverage['percent']> = { guilherme: { kcal: 97, protein: 89, carbs: 79, fat: 127 }, marina: { kcal: 101, protein: 95, carbs: 82, fat: 127 } };
/** The prototype has no "Para você" but in the lunch. */
const unadjusted = (meal: MenuMeal): MenuMeal =>
  meal.flexibleIngredients ? { ...meal, flexibleIngredients: meal.flexibleIngredients.map((i) => ({ ...i, members: i.members.map((m) => ({ ...m, adjusted: false })) })) } : meal;
const severalWeek = (menu: WeeklyMenu): WeeklyMenu => {
  const week = flexibleWeek(menu);
  const foods = FAKE_PLATE_FOODS.map((f, i) => ({ ...f, name: SHORT_NAMES[i] ?? f.name }));
  return {
    ...week,
    coverage: week.coverage.map((c) => (c.date === SATURDAY ? { ...c, percent: SEVERAL_COVERAGE[c.memberId] ?? c.percent } : c)),
    meals: week.meals.map((m) => (m.date === SATURDAY && m.meal === 'lunch' ? plateMeal(m.date, m.meal, PLATE, foods, [1.75, 1.5, 1]) : unadjusted(m))),
  };
};

/** The day Marina's target is met: the calories and every macro (prototype Cardapio, `semanaAtendida`). */
const metWeek = (menu: WeeklyMenu): WeeklyMenu => ({
  ...menu,
  coverage: menu.coverage.map((c) => (c.date === SATURDAY && c.memberId === 'marina' ? { ...c, percent: { kcal: 101, protein: 95, carbs: 98, fat: 104 } } : c)),
});

const byId = (id: string) => [...FAKE_MENU_RECIPES, ...FAKE_PLAN_RECIPES].find((r) => r.recipeId === id);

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

type Quantities = ReadonlyArray<{ readonly memberId: string; readonly itemId: string; readonly quantity: number }>;
/** The quantity of each item follows the serving of the plate, but for what was set `byHand`. */
const served = (meal: MenuMeal, byHand: Quantities = []): MenuMeal => ({
  ...meal,
  ...(meal.items
    ? {
        items: meal.items.map((item) => ({
          ...item,
          members: meal.servings.map(({ memberId, servings }) => {
            const manual = byHand.find((a) => a.memberId === memberId && a.itemId === item.itemId);
            return { memberId, quantity: manual?.quantity ?? quantityAt(item, servings), manual: !!manual };
          }),
        })),
      }
    : {}),
});

/** A meal with the picked items; the plate's name and values are of all of them. */
const plateMeal = (date: string, meal: Meal, picked: ReadonlyArray<PickedItem>, dishes: ReadonlyArray<FakeRecipe>, servings: [number, number, number]): MenuMeal => {
  const items = picked.flatMap(({ itemKind, itemId, quantity }): MenuItem[] => {
    const dish = dishes.find((d) => d.recipeId === itemId);
    if (!dish) return [];
    const one = scaled(macrosOf(dish), dish.serving ? quantity / dish.serving.quantity : 1);
    return [{ itemKind, itemId, name: dish.name, quantity, perServing: one, members: [], ...(dish.serving ? { serving: { ...dish.serving, quantity } } : {}) }];
  });
  const first = items[0]!;
  const perServing = items.map((i) => scaled(i.perServing, i.serving ? 1 : i.quantity)).reduce((a, b) => ({ kcal: a.kcal + b.kcal, proteinG: a.proteinG + b.proteinG, carbsG: a.carbsG + b.carbsG, fatG: a.fatG + b.fatG }));
  return served({ date, meal, itemKind: first.itemKind, ...(first.serving ? { serving: first.serving } : {}), recipeId: first.itemId, recipeName: first.name, servings: MEMBERS.map((m, i) => ({ memberId: m.memberId, servings: servings[i]!, manual: false })), perServing, items });
};
const scaled = (v: Macros, k: number): Macros => ({ kcal: v.kcal * k, proteinG: v.proteinG * k, carbsG: v.carbsG * k, fatG: v.fatG * k });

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

/** The week before the one being planned: only its Sunday matters (prototype Cardapio, `montarCopiarPrimeiro`). */
const planningWeek = (menu: WeeklyMenu): WeeklyMenu => {
  const sunday = addDays(menu.weekStart, 6);
  const meals: ReadonlyArray<readonly [Meal, string]> = [['breakfast', 'receita-mingau-de-aveia'], ['lunch', 'receita-frango-ao-curry-com-arroz'], ['afternoon_snack', 'receita-fruta-com-castanhas'], ['dinner', 'receita-sopa-de-lentilha']];
  return { ...menu, meals: [...menu.meals.filter((m) => m.date !== sunday), ...meals.map(([meal, id]) => mealOf(sunday, meal, id, [1, 1, 1]))] };
};

/** Restrictions of the table the dish does not respect, as the service's codes. */
const conflictsOf = (r: FakeRecipe): string[] => {
  const rules = Object.values(RESTRICTIONS);
  return [...r.allergens.filter((a) => rules.some((x) => x.excludedAllergens.includes(a))).map((a) => `allergen:${a}`), ...r.notForDiets.filter((d) => rules.some((x) => x.diet === d)).map((d) => `diet:${d}`)];
};
const macrosOf = (r: FakeRecipe): Macros => ({ kcal: r.kcal, proteinG: r.protein, carbsG: r.carbs, fatG: r.fat });
const dishOf = (r: FakeRecipe): Dish => ({ recipeId: r.recipeId, itemKind: r.serving ? 'food' : 'recipe', name: r.name, meals: r.meals, perServing: macrosOf(r), warnings: conflictsOf(r) });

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
  /** A menu was discarded: the guide does not come back (RN-ALI-CARDAPIO-025). */
  hadMenu?: boolean;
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
    recipes: persona === 'planning' ? FAKE_PLAN_RECIPES : persona === 'unreadMember' ? [...FAKE_MENU_RECIPES, STROGONOFF] : empty ? [] : first ? FAKE_MENU_RECIPES.filter((r) => firstRecipes.includes(r.recipeId)) : FAKE_MENU_RECIPES,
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
          '2026-12-07': persona === 'planning' ? planningWeek(week('2026-12-07', 'cardapio-2026-12-07')) : persona === 'flexible' ? flexibleWeek(week('2026-12-07', 'cardapio-2026-12-07')) : persona === 'several' ? severalWeek(week('2026-12-07', 'cardapio-2026-12-07')) : persona === 'targetMet' ? metWeek(week('2026-12-07', 'cardapio-2026-12-07')) : week('2026-12-07', 'cardapio-2026-12-07'),
        },
    shopping: empty || first ? { ready: true, toBuy: [], checked: [] } : FAKE_SHOPPING,
    shoppingBefore: null,
    seq: 0,
  };
}

const wait = (ms: number) => (ms > 0 ? new Promise((r) => setTimeout(r, ms)) : Promise.resolve());

export function createFakeMenuGateway(state: FakeMenuState = createFakeMenuState(), latency = 0, generatingMs = latency * 20): MenuGateway {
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
  const recoverOrder = (meals: MenuMeal[]) => [...meals].sort((a, b) => order(a.meal) - order(b.meal));
  const catalog = () => [...state.recipes, ...state.foods];
  /** What the search finds: also what nobody marked for the menu. */
  const searchable = () => [...catalog(), ...FAKE_PLATE_FOODS];
  const hasFlexible = ['flexible', 'several', 'planning'].includes(state.persona);
  const setByHand = (meal: MenuMeal | undefined): Quantities => (meal?.items ?? []).flatMap((i) => i.members.flatMap((m) => (m.manual ? [{ memberId: m.memberId, itemId: i.itemId, quantity: m.quantity }] : [])));
  const keepingKcal = (before: MenuMeal, after: MenuMeal): MenuMeal => served({
    ...after,
    servings: after.servings.map((s) =>
      s.manual || !TARGETS[s.memberId] || after.flexibleIngredients
        ? s
        : { ...s, servings: Math.min(3, Math.max(0.5, Math.round((valuesOf(before, portionOf(before, s.memberId)).kcal / after.perServing.kcal) * 4) / 4)) },
    ),
  }, setByHand(after));
  /** The meals of the menu after CMD-UpdateMenuMeal, or as its preview shows them. */
  const changed = (menu: WeeklyMenu, input: MealChange): MenuMeal[] => {
    const current = menu.meals.find((m) => same(m, input));
    const others = menu.meals.filter((m) => m !== current);
    if (!input.recipeId && !input.items && !input.servings?.length && !input.itemAmounts?.length && !input.ingredientAmounts?.length && !input.recalculate) {
      if (!current) throw new MenuError('meal-not-found');
      return others;
    }
    const dish = input.recipeId ? catalog().find((r) => r.recipeId === input.recipeId) : undefined;
    if (input.recipeId && !dish) throw new MenuError('recipe-not-found');
    const { items } = input;
    if (items && items.length > MEAL_ITEMS_MAX) throw new MenuError('meal-full');
    if (items?.some((i) => !searchable().some((r) => r.recipeId === i.itemId))) throw new MenuError('recipe-not-found');
    const plate = items && plateMeal(input.date, input.meal, items, searchable(), [1, 1, 1]);
    const base = plate ?? (dish ? dishMeal(input.date, input.meal, dish, [1, 1, 1]) : current);
    if (!base) throw new MenuError('recipe-required');
    const back = (memberId: string) => input.recalculate?.includes(memberId) ?? false;
    const servings = MEMBERS.map(({ memberId }) => {
      const manual = input.servings?.find((s) => s.memberId === memberId);
      if (manual) return { memberId, servings: manual.servings, manual: true };
      const had = current?.servings.find((s) => s.memberId === memberId);
      if (had?.manual && !back(memberId)) return had;
      return (dish || back(memberId) ? undefined : had) ?? { memberId, servings: 1, manual: false };
    });
    const kept = (manual: boolean): Amounts =>
      (input.recipeId ? [] : (current?.flexibleIngredients ?? [])).flatMap((i) => i.members.flatMap((m) => (m.adjusted && m.manual === manual && !back(m.memberId) ? [{ foodId: i.foodId, memberId: m.memberId, amount: m.amount }] : [])));
    const calculated: Amounts = Object.entries(ADJUSTED).flatMap(([foodId, members]) => Object.entries(members).flatMap(([memberId, amount]) => (back(memberId) ? [{ foodId, memberId, amount }] : [])));
    // What an adult set of an item stays, unless its plate was set again; the serving of a meal without items is its dish's.
    const quantities = [...(input.itemAmounts ?? []), ...setByHand(current).filter((a) => !back(a.memberId) && !input.servings?.some((s) => s.memberId === a.memberId))];
    // RN-ALI-CARDAPIO-009: with other items, the rest of the plate makes up for what was set by hand.
    const reworked = !!plate && !!current && !!items && reworks(current, items);
    const again = servings.map((s) => {
      const fixed = quantities.filter((a) => a.memberId === s.memberId);
      if (!reworked || s.manual || !TARGETS[s.memberId] || fixed.length === 0) return s;
      const kcal = (meal: MenuMeal) => valuesOf(meal, portionOf(meal, s.memberId)).kcal;
      const only = (set: boolean) => plate.items!.filter((i) => fixed.some((a) => a.itemId === i.itemId) === set);
      const rest = only(false).reduce((sum, i) => sum + i.perServing.kcal * (i.serving ? 1 : i.quantity), 0);
      if (rest === 0) return s;
      const left = kcal(served({ ...plate, servings })) - kcal(served({ ...plate, servings, items: only(true) }, fixed));
      return { ...s, servings: Math.min(3, Math.max(0.5, Math.round((left / rest) * 4) / 4)) };
    });
    const next = served({ ...base, servings: again }, quantities);
    return [...others, hasFlexible ? withFlexible(next, [...kept(false), ...calculated], [...(input.ingredientAmounts ?? []), ...kept(true)]) : next];
  };
  const mealFrom = (choice: MealChoice | undefined): MenuMeal[] => {
    if (!isPlanned(choice)) return [];
    if (choice.items) return [plateMeal(choice.date, choice.meal, choice.items, searchable(), [1, 1, 1])];
    const dish = catalog().find((r) => r.recipeId === choice.recipeId);
    return dish ? [dishMeal(choice.date, choice.meal, dish, [1, 1, 1])] : [];
  };
  /** The menu of the step by step: what was chosen, day by day, and a warning for each meal left open. */
  const planned = (weekStart: string, choices: ReadonlyArray<MealChoice>, lateSnack: boolean) => {
    const slots = MEALS.filter((m) => m !== 'late_snack' || lateSnack);
    const days = weekDays(weekStart).filter((d) => d >= today);
    const chosen = (date: string, meal: Meal) => choices.find((c) => same(c, { date, meal }));
    return {
      meals: days.flatMap((date) => fitDay(slots.flatMap((meal) => {
        return mealFrom(chosen(date, meal));
      }), slots).meals),
      warnings: days.flatMap((date) => slots.filter((meal) => !chosen(date, meal)).map((meal) => `empty-meal:${date}:${meal}`)),
    };
  };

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
      const dayTotals = totalsOf(menu.meals);
      if (state.persona !== 'dependent') return { ...structuredClone(menu), dayTotals, warnings };
      return { ...structuredClone(menu), coverage: [], dayTotals: dayTotals.filter((t) => t.memberId === self()), warnings: warnings.filter((w) => !w.startsWith('coverage:') && (!w.startsWith('targets-changed:') || w === `targets-changed:${self()}`)) };
    },
    async generateMenu(_familyId, weekStart, options) {
      // Generating takes a few seconds in the service (ADR-0050): long enough to see the `gerando` state.
      await wait(generatingMs);
      adult();
      if (isPast(weekStart)) throw new MenuError('past-week');
      const dishes = [...state.recipes, ...state.foods];
      if (dishes.length === 0) throw new MenuError('no-recipes');
      if (state.menus[weekStart] && !options.replaceExisting) throw new MenuError('menu-exists');
      const { meals, warnings } = options.choices ? planned(weekStart, options.choices, options.includeLateSnack) : planWeek(dishes, weekDays(weekStart), options.includeLateSnack);
      const menu: WeeklyMenu = {
        menuId: `cardapio-gerado-${++state.seq}`,
        weekStart,
        status: 'draft',
        includeLateSnack: options.includeLateSnack,
        approvedAt: null,
        meals,
        coverage: coverageOf(weekStart),
        warnings: options.choices ? warnings : [...warnings, ...[1, 3, 5].map((d, i) => `coverage:marina:${addDays(weekStart, d)}:protein:${[82, 85, 88][i]}`)],
      };
      save(recover(menu, menu.meals as MenuMeal[]));
      return { menuId: menu.menuId, warnings: menu.warnings ?? [] };
    },
    async updateMeal(_familyId, menuId, input) {
      await wait(latency);
      adult();
      const menu = find(menuId);
      save(recover(menu, changed(menu, input)));
    },
    async previewDay(_familyId, input) {
      await wait(latency);
      adult();
      const { date, choices, includeLateSnack = choices.some((c) => c.meal === 'late_snack' && isPlanned(c)) } = input;
      const known = (id: string) => searchable().find((r) => r.recipeId === id);
      const gone = (c: MealChoice) => idsOf(c).filter((id) => !known(id));
      const slots = MEALS.filter((m) => m !== 'late_snack' || includeLateSnack);
      const usable = choices.flatMap((c) => (gone(c).length === 0 ? c : c.items && gone(c).length < idsOf(c).length ? { ...c, items: c.items.filter((i) => known(i.itemId)) } : []));
      const chosenToday = usable.filter((c) => c.date === date && slots.includes(c.meal));
      const own = chosenToday.flatMap(mealFrom);
      const day = fitDay(recoverOrder(own), chosenToday.map((c) => c.meal));
      const used = new Set(usable.flatMap(idsOf));
      const fits = (meal: Meal) => catalog().filter((r) => conflictsOf(r).length === 0 && (r.meals.includes(meal) || (meal === 'late_snack' && r.meals.includes('afternoon_snack'))));
      const { suggestFor } = input;
      const preview: DayPreview = {
        date,
        partial: chosenToday.length < slots.length,
        meals: day.meals.map(({ date: _date, ingredients: _ingredients, items, ...m }) => ({ ...m, warnings: [...new Set((items ?? [{ itemId: m.recipeId }]).flatMap((i) => conflictsOf(known(i.itemId)!)))], ...(items ? { items } : {}) })),
        coverage: day.coverage,
        suggestions: suggestFor
          ? fits(suggestFor)
              .sort((a, b) => Number(used.has(a.recipeId)) - Number(used.has(b.recipeId)))
              .slice(0, 3)
              .map((r) => ({ recipeId: r.recipeId, name: r.name, perServing: macrosOf(r), flexibleNames: (FLEXIBLE[r.recipeId] ?? []).map(([, name]) => name) }))
          : [],
        unavailable: choices.filter((c) => gone(c).length > 0).map((c) => ({ date: c.date, meal: c.meal, ...(c.items ? { itemIds: gone(c) } : {}) })),
      };
      const completed = () => {
        const out = [...usable];
        for (const [weekday, d] of weekDays(mondayOf(date)).entries()) {
          if (d < date) continue;
          for (const meal of slots.filter((m) => !out.some((c) => c.date === d && c.meal === m))) {
            const uses = (r: FakeRecipe) => out.filter((c) => idsOf(c).includes(r.recipeId)).length;
            const planned = state.persona === 'planning' ? PLAN_WEEK[weekday]?.[meal] : undefined;
            const options = fits(meal);
            const pick = options.find((r) => r.recipeId === planned) ?? options.sort((a, b) => uses(a) - uses(b))[0];
            if (pick) out.push({ date: d, meal, recipeId: pick.recipeId });
          }
        }
        return out;
      };
      const adjusted = (change: NonNullable<typeof input.adjust>) => {
        const { meal, recipeId, items } = change;
        const menu = state.menus[mondayOf(date)];
        if (!menu) throw new MenuError('menu-not-found');
        const before = menu.meals.find((m) => same(m, { date, meal }));
        const meals = changed(menu, { date, recalculate: [], ...change });
        const after = meals.find((m) => same(m, { date, meal }))!;
        // RN-ALI-CARDAPIO-009: the new dish keeps the calories each member with a target had.
        const had = before ? itemsOf(before).map((i) => i.itemId) : [];
        const isSwap = items ? items.length === had.length && items.filter((i) => !had.includes(i.itemId)).length === 1 : !!recipeId && !had.includes(recipeId);
        const kept = isSwap ? keepingKcal(before!, after) : after;
        return { meal: kept, dayTotals: totalsOf(meals.map((m) => (m === after ? kept : m)).filter((m) => m.date === date)) };
      };
      return structuredClone({
        ...preview,
        ...(input.listDishes ? { dishes: catalog().map(dishOf) } : {}),
        ...(input.complete ? { completed: completed() } : {}),
        ...(input.adjust ? { adjusted: adjusted(input.adjust) } : {}),
      });
    },
    async getTargets(_familyId, memberId) {
      await wait(latency);
      return state.withTargets.includes(memberId) ? (TARGETS[memberId] ?? null) : null;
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
    async clearDay(_familyId, menuId, date) {
      await wait(latency);
      adult();
      const menu = find(menuId);
      const meals = menu.meals.filter((m) => m.date !== date);
      if (meals.length === menu.meals.length) throw new MenuError('day-already-empty');
      save({ ...recover(menu, meals), warnings: (menu.warnings ?? []).filter((w) => !w.includes(date)), coverage: menu.coverage.map((c) => (c.date === date ? { ...c, percent: { kcal: 0, protein: 0, carbs: 0, fat: 0 } } : c)) });
    },
    async discardMenu(_familyId, menuId) {
      await wait(latency);
      adult();
      const { weekStart } = find(menuId);
      state.menus = Object.fromEntries(Object.entries(state.menus).filter(([week]) => week !== weekStart));
      state.hadMenu = true;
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
    async getRecipe(_familyId, recipeId) {
      await wait(latency);
      const r = state.recipes.find((x) => x.recipeId === recipeId);
      if (!r) throw new MenuError('recipe-not-found');
      const info: RecipeInfo = { recipeId: r.recipeId, name: r.name, meals: r.meals, allergens: r.allergens, notForDiets: r.notForDiets, allergenSources: r.allergenSources };
      return info;
    },
    async getFood(_familyId, foodId) {
      await wait(latency);
      const f = [...state.foods, ...FAKE_PLATE_FOODS].find((x) => x.recipeId === foodId);
      if (!f) throw new MenuError('food-not-found');
      return { recipeId: f.recipeId, name: f.name, meals: f.meals, allergens: f.allergens, notForDiets: f.notForDiets };
    },
    async getRestrictions(_familyId, memberId) {
      await wait(latency);
      if (state.persona === 'unreadMember' && memberId === 'lia') throw new Error('restrictions unavailable');
      return RESTRICTIONS[memberId] ?? { memberId, diet: null, restrictions: [], excludedAllergens: [] };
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
        visible: me !== 'lia' && Object.keys(state.menus).length === 0 && !state.hadMenu && !state.guideDismissed.includes(me),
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
