import type { Meal } from '../src/domain/diary.ts';
import { snapshotOf, type MemberServing, type WeeklyMenu } from '../src/domain/menu.ts';
import type { Recipe } from '../src/domain/recipe.ts';
import { shownAmount, type ShoppingItem, type ShoppingList } from '../src/domain/shopping.ts';
import { FAMILY, MEMBERS, PEOPLE, makeHarness, type Person } from './helpers.ts';

/** Week of the scenarios: Monday 14 to Sunday 20 December 2026. */
export const WEEK = '2026-12-14';
export const NEXT_WEEK = '2026-12-21';
export const TUESDAY = '2026-12-15';
export const SATURDAY = '2026-12-19';
export const MONDAY_NOON = '2026-12-14T15:00:00.000Z';

const VALUES = { kcal: 100, proteinG: 5, carbsG: 10, fatG: 2 };
const FOODS = {
  Cebola: { category: 'vegetables', measures: [{ kind: 'custom', name: 'grande', baseAmount: 150 }] },
  'Arroz branco cru': { category: 'grains-and-cereals' },
  'Peito de frango': { category: 'poultry' },
  'Leite de coco': { category: 'fats-and-oils', state: 'liquid' },
  Abobrinha: { category: 'vegetables' },
} as const;
type FoodName = keyof typeof FOODS;

export interface Dish {
  readonly date: string;
  readonly meal?: Meal;
  readonly recipe: string;
  /** Portions of Guilherme, Marina and Lia. */
  readonly portions?: readonly [number, number, number];
  readonly ingredientAmounts?: ReadonlyArray<Readonly<Record<string, number>>>;
}

/** The scenarios' menu: the curry on Tuesday and Saturday, 1.5 + 1 + 1 portions each. */
export const CURRY_TWICE: ReadonlyArray<Dish> = [
  { date: TUESDAY, recipe: 'Frango ao curry com arroz' },
  { date: SATURDAY, recipe: 'Frango ao curry com arroz' },
];

/** The service with the foods and recipes of the scenarios; `clock.setTime` moves "now". */
export async function makeShopping(now = MONDAY_NOON) {
  const clock = new Date(now);
  const h = await makeHarness(undefined, clock);
  // The scenarios' family has three people at the table: Guilherme, Marina and Lia.
  const family = h.directory.families.get(FAMILY)!;
  h.directory.families.set(FAMILY, { ...family, members: family.members.filter((m) => m.memberId !== MEMBERS.theo) });
  const foods = {} as Record<FoodName, string>;
  for (const [name, food] of Object.entries(FOODS)) {
    const body = { familyId: FAMILY, name, state: 'solid', basis: { kind: 'per100' }, values: VALUES, ...food };
    foods[name as FoodName] = (await h.ok<{ foodId: string }>(PEOPLE.marina, 'CreateFood', body)).foodId;
  }
  const grande = (h.food(foods.Cebola)!.measures as Array<{ measureId: string; name: string }>).find((m) => m.name === 'grande')!.measureId;
  const grams = (name: FoodName, quantity: number) => ({ foodId: foods[name], measureId: name === 'Leite de coco' ? 'milliliter' : 'gram', quantity });
  const recipes: Record<string, string> = {};
  const addRecipe = async (name: string, servings: number, ingredients: ReadonlyArray<object>) => {
    recipes[name] = (await h.ok<{ recipeId: string }>(PEOPLE.marina, 'CreateRecipe', { familyId: FAMILY, name, servings, meals: ['lunch', 'dinner'], ingredients })).recipeId;
  };
  await addRecipe('Frango ao curry com arroz', 4, [grams('Peito de frango', 500), grams('Arroz branco cru', 185), { foodId: foods.Cebola, measureId: grande, quantity: 1 }]);
  await addRecipe('Arroz com frango grelhado', 1, [grams('Peito de frango', 150)]);
  await addRecipe('Sopa de abobrinha', 1, [grams('Abobrinha', 200)]);
  await addRecipe('Moqueca', 1, [grams('Leite de coco', 100)]);

  /** Saves a draft with exactly these dishes: the generation chooses its own, and the scenarios name theirs. */
  const draft = (dishes: ReadonlyArray<Dish>, weekStart = WEEK): string => {
    const key = `${FAMILY}#menu#${weekStart}`;
    const version = (h.store.records.get(key)?.version ?? 0) + 1;
    const menuId = `MENU-${weekStart}-${version}`;
    const meals = dishes.map(({ date, meal = 'lunch', recipe, portions = [1.5, 1, 1], ingredientAmounts }) => ({
      date,
      meal,
      recipe: snapshotOf(h.store.records.get(`${FAMILY}#recipe#${recipes[recipe]}`)!.data as Recipe),
      servings: [MEMBERS.guilherme, MEMBERS.marina, MEMBERS.lia].map(
        (memberId, i): MemberServing => ({ memberId, servings: portions[i]!, manual: true, ...(ingredientAmounts ? { ingredientAmounts: ingredientAmounts[i]! } : {}) }),
      ),
    }));
    const data: WeeklyMenu = {
      familyId: FAMILY, menuId, weekStart, status: 'draft', includeLateSnack: false, meals, coverage: [], warnings: [],
      approvedTargets: null, approvedAt: null, approvedBy: null, changes: [], createdBy: MEMBERS.guilherme, createdAt: now, updatedAt: now, version,
    };
    h.store.records.set(key, { familyId: FAMILY, kind: 'menu', id: weekStart, version, data });
    return menuId;
  };
  const approve = (menuId: string) => h.ok(PEOPLE.guilherme, 'ApproveWeeklyMenu', { familyId: FAMILY, menuId });
  const record = () => h.store.records.get(`${FAMILY}#shopping#list`)?.data as ShoppingList | undefined;
  const nameOf = (item: ShoppingItem) => (item.kind === 'written' ? item.text : item.name);
  /** What the screen shows: the text, or the food with its amount rounded up to buy (RN-ALI-COMPRAS-006). */
  const line = (item: ShoppingItem): string => {
    if (item.kind === 'written') return item.text;
    const amount = shownAmount(Object.values(item.weeks).reduce((a, b) => a + b, item.loose), item.measure);
    return `${item.name}: ${item.measure ? `${amount / item.measure.baseAmount} ${item.measure.measureName}` : `${amount} ${item.unit}`}`;
  };
  const toBuy = () => (record()?.toBuy ?? []).map(line);
  const bought = () => (record()?.checked ?? []).map(line);
  const idOf = (name: string): string => {
    const found = [...(record()?.toBuy ?? []), ...(record()?.checked ?? [])].find((i) => nameOf(i) === name);
    if (!found) throw new Error(`${name} is not on the list`);
    return found.itemId;
  };
  const send = (name: string, body: object = {}, who: Person = PEOPLE.guilherme) => h.send<{ itemIds?: string[] }>(who, name, { familyId: FAMILY, ...body });
  const ok = (name: string, body: object = {}, who: Person = PEOPLE.guilherme) => h.ok<{ itemIds?: string[] }>(who, name, { familyId: FAMILY, ...body });
  return {
    h, clock, foods, recipes, draft, approve, record, toBuy, bought, idOf, send, ok,
    write: (...texts: string[]) => ok('AddShoppingItems', { texts }),
    check: (name: string, checked = true, who: Person = PEOPLE.guilherme) => ok('SetShoppingItemsChecked', { itemIds: [idOf(name)], checked }, who),
    changeMeal: (menuId: string, body: object) => h.ok(PEOPLE.marina, 'UpdateMenuMeal', { familyId: FAMILY, menuId, meal: 'lunch', ...body }),
  };
}

export const portions = (guilherme: number, marina: number, lia: number) => [
  { memberId: MEMBERS.guilherme, servings: guilherme },
  { memberId: MEMBERS.marina, servings: marina },
  { memberId: MEMBERS.lia, servings: lia },
];
