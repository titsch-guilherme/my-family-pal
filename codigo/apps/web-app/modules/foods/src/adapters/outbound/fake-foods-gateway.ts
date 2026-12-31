// Fake FoodsGateway (dev with `dev.fakeAdapters`, standalone, tests and captures). Follows the service's rules
// (search, family first, split, per-100 storage) over the prototype's example data.

import { calorieSplit, round2, scaleMacros, servingOf, servingToPer100, type CompositeFoodInput, type Composition, type FoodDetail, type FoodState, type FoodSummary, type FoodsContext, type Macros, type Measure, type MenuMealId } from '../../domain/food.ts';
import { FoodsError, type FoodsGateway } from '../../domain/foods-gateway.ts';
import { UNIVERSAL_MEASURES } from '../../domain/reference-names.generated.ts';
import { createFakeDiaryState, fakeDiaryMethods, type FakeDiaryState } from './fake-diary.ts';
import { ABOVE_TARGET_ENTRIES, PLANNED_LUNCH, PLANNED_PLATE, PLANNED_SALAD, PLANNING_RECENTS, STALE_WEIGHTS } from './fake-diary-data.ts';
import { compositeCoffee } from './fake-dishes.ts';
import { asPlanning, DIARY_FOODS } from './fake-diary-foods.ts';
import { BASE_FOODS, FAMILY_FOODS } from './fake-foods-data.ts';

/** Page size of QRY-SearchFoods in the service (`queries.ts`). */
export const SEARCH_PAGE_SIZE = 25;

export interface FakeFood {
  readonly foodId: string;
  readonly name: string;
  readonly brand: string | null;
  readonly barcode: string | null;
  readonly state: FoodState | string;
  readonly category: string | null;
  readonly per100: Macros;
  readonly nutrientsPer100: Readonly<Record<string, number>>;
  readonly measures: readonly Measure[] | ReadonlyArray<Record<string, unknown>>;
  readonly allergens: readonly string[];
  readonly notForDiets: readonly string[];
  readonly verified: boolean;
  readonly createdBy?: string;
  readonly createdAt?: string;
  readonly fromBaseFoodId?: string | null;
  /** Display preference of the example data ("3 colheres de sopa"). */
  readonly defaultQuantity?: number;
  readonly active?: boolean;
  readonly composition?: Composition;
  readonly dataSource?: FoodDetail['dataSource'];
}

export interface FakeFoodsState {
  context: FoodsContext | null;
  base: FakeFood[];
  family: FakeFood[];
  /** Base foods of the diary's example data, found only by text (fake-diary-foods.ts). */
  extra: FakeFood[];
  diary: FakeDiaryState;
  /** Meals marked for the menu, by food id, base items too: the marking is the family's, apart from the food (DEC-1185). */
  menuMeals: Record<string, readonly MenuMealId[]>;
  /** Family recipes that use a food, by food id: a food in use cannot be deleted (RF-ALI-ALIMENTO-007 C02). */
  recipesUsing: Record<string, string[]>;
  nextId: number;
}

export const FAKE_FAMILY = 'familia-guilherme';
export const FAKE_MEMBER_NAMES = { guilherme: 'Guilherme', marina: 'Marina', lia: 'Lia' } as const;
export const FAKE_MEMBERS = [
  { memberId: 'guilherme', displayName: 'Guilherme', kind: 'adult' },
  { memberId: 'marina', displayName: 'Marina', kind: 'adult' },
  { memberId: 'lia', displayName: 'Lia', kind: 'dependent' },
] as const;

/**
 * `aboveTarget`: Marina past her target today (prototype Diario, state `acima`); `noTarget`: Guilherme without a target
 * (MetaNutricional, `sem`); `alreadyInFamily`: the family already copied "Arroz branco cozido" (RF-ALI-ALIMENTO-004 C02).
 */
export type FakePersona = 'adult' | 'dependent' | 'emptyFamily' | 'aboveTarget' | 'noTarget' | 'alreadyInFamily' | 'emptyDay' | 'staleTarget' | 'beforeLunch' | 'noFlexible' | 'twoPlanned' | 'plannedPlate' | 'planning' | 'unreadMember' | 'unreadMembers';

/** The family's copy of a base item, as CMD-AddFoodToFamilyCatalog writes it. */
const copyOfBase = (baseFoodId: string): FakeFood[] => {
  const base = BASE_FOODS.find((f) => f.foodId === baseFoodId);
  return base ? [{ ...structuredClone(base), foodId: `copia-${baseFoodId}`, fromBaseFoodId: baseFoodId, createdBy: 'marina', createdAt: '2026-12-08T12:00:00.000Z' }] : [];
};

export function createFakeFoodsState(persona: FakePersona = 'adult'): FakeFoodsState {
  return {
    context: {
      familyId: FAKE_FAMILY,
      memberId: persona === 'dependent' ? 'lia' : 'guilherme',
      canEdit: persona !== 'dependent',
      memberNames: { ...FAKE_MEMBER_NAMES },
      // `unreadMembers`: the list of members could not be read (RF-ALI-RESTRICAO-004 C07).
      ...(persona === 'unreadMembers' ? {} : { members: persona === 'dependent' ? FAKE_MEMBERS.filter((m) => m.memberId === 'lia') : [...FAKE_MEMBERS] }),
    },
    base: persona === 'planning' ? asPlanning(structuredClone(BASE_FOODS)) : structuredClone(BASE_FOODS),
    family: persona === 'emptyFamily' ? [] : [...structuredClone(FAMILY_FOODS), ...(persona === 'alreadyInFamily' ? copyOfBase('alimento-arroz-branco-cozido') : [])],
    extra: persona === 'planning' ? asPlanning(structuredClone(DIARY_FOODS)) : structuredClone(DIARY_FOODS),
    diary: diaryFor(persona),
    menuMeals: persona === 'emptyFamily' ? {} : { 'alimento-pao-de-queijo-da-vo': ['breakfast', 'afternoon_snack', 'late_snack'] },
    recipesUsing: { 'alimento-pao-de-queijo-da-vo': ['Café colonial de domingo'] },
    nextId: 1,
  };
}

function diaryFor(persona: FakePersona): FakeDiaryState {
  const diary = createFakeDiaryState();
  if (persona === 'aboveTarget') diary.entries.push(...structuredClone(ABOVE_TARGET_ENTRIES));
  if (persona === 'noTarget') diary.targets['guilherme'] = { targets: null, history: [] };
  // MetaNutricional `antiga`: the weight moved 2,6 kg since the suggestion (RF-ALI-MACRO-012 C01).
  if (persona === 'staleTarget') diary.health['guilherme']!.weights = structuredClone(STALE_WEIGHTS);
  // Nothing logged today by the person (RF-ALI-DIARIO-001 C04, "Dia vazio").
  if (persona === 'emptyDay') diary.entries = diary.entries.filter((e) => !(e.memberId === 'guilherme' && e.date === '2026-12-12'));
  // No recipe has a flexible ingredient (prototype AdicionarAlimento, state `receita`).
  if (persona === 'noFlexible') diary.flexibleRecipes = false;
  // Only the breakfast is logged, and the menu has a lunch with flexible ingredients (RF-ALI-DIARIO-019 C01).
  if (persona === 'beforeLunch') {
    diary.entries = diary.entries.filter((e) => !(e.memberId === 'guilherme' && e.date === '2026-12-12' && e.meal !== 'breakfast')).map((e) => (e.entryId === 'registro-003' ? compositeCoffee(e) : e));
    diary.planned['guilherme']!['2026-12-12'] = [structuredClone(PLANNED_LUNCH), ...diary.planned['guilherme']!['2026-12-12']!];
  }
  // The lunch of the menu has four foods (RF-ALI-CARDAPIO-021 C09).
  if (persona === 'plannedPlate') {
    diary.entries = diary.entries.filter((e) => !(e.memberId === 'guilherme' && e.date === '2026-12-12' && e.meal !== 'breakfast'));
    diary.planned['guilherme']!['2026-12-12'] = [structuredClone(PLANNED_PLATE), ...diary.planned['guilherme']!['2026-12-12']!];
  }
  // The dinner of the menu with two items (prototype Diario, state `avisoPlanejado`).
  // The recents of the search of the menu (prototype AdicionarAlimento, state `cardapioBusca`).
  // The restrictions of Lia cannot be read (RF-ALI-RESTRICAO-004 C06).
  if (persona === 'unreadMember') diary.unreadRestrictions = 'lia';
  if (persona === 'planning') diary.entries = structuredClone(PLANNING_RECENTS);
  if (persona === 'twoPlanned') diary.planned['guilherme']!['2026-12-12']!.push(structuredClone(PLANNED_SALAD));
  return diary;
}

const normalize = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/\s+/g, ' ').trim();
const measures = (f: FakeFood) => f.measures as readonly Measure[];

function summary(f: FakeFood, source: 'base' | 'family'): FoodSummary {
  const m = measures(f)[0];
  const amount = m?.baseAmount ?? 100;
  return {
    foodId: f.foodId,
    source,
    name: f.name,
    brand: f.brand,
    verified: f.verified,
    ...(m ? { defaultMeasure: m.name ?? m.kind, defaultQuantity: f.defaultQuantity ?? 1 } : {}),
    perDefault: scaleMacros(f.per100, amount),
    baseAmount: amount,
    baseUnit: f.state === 'liquid' ? 'mL' : 'g',
    ...(Object.keys(f.nutrientsPer100).length > 0
      ? { nutrients: Object.fromEntries(Object.entries(f.nutrientsPer100).map(([k, v]) => [k, Math.round((v * amount) / 100)])) }
      : {}),
  };
}

function detail(f: FakeFood, source: 'base' | 'family', menuMeals: readonly MenuMealId[] = []): FoodDetail {
  return {
    foodId: f.foodId,
    source,
    name: f.name,
    brand: f.brand,
    state: f.state as FoodState,
    category: f.category,
    per100: f.per100,
    nutrientsPer100: f.nutrientsPer100,
    measures: measures(f),
    defaultMeasureId: measures(f)[0]?.measureId ?? null,
    split: calorieSplit(f.per100),
    allergens: f.allergens,
    notForDiets: f.notForDiets,
    verified: f.verified,
    barcode: f.barcode,
    menuMeals,
    ...(f.createdBy ? { createdBy: f.createdBy, createdAt: f.createdAt! } : {}),
    ...(f.composition ? { composition: f.composition } : {}),
    ...(f.dataSource ? { dataSource: f.dataSource } : {}),
  };
}

const wait = (ms: number) => (ms > 0 ? new Promise((r) => setTimeout(r, ms)) : Promise.resolve());

export function createFakeFoodsGateway(state: FakeFoodsState = createFakeFoodsState(), latencyMs = 0): FoodsGateway {
  const family = (foodId: string) => {
    const f = state.family.find((x) => x.foodId === foodId);
    if (!f) throw new FoodsError('food-not-found');
    return f;
  };
  const edit = (foodId: string, change: (f: FakeFood) => FakeFood) => {
    const f = family(foodId);
    state.family = state.family.map((x) => (x === f ? { ...change(f), verified: false } : x));
  };
  const id = () => `fake-food-${state.nextId++}`;
  const anyFood = (foodId: string) => [...state.family, ...state.base, ...state.extra].find((f) => f.foodId === foodId);
  /** What a composite food takes from its ingredients (RN-ALI-ALIMENTO-020, -023). */
  const compose = (input: Pick<CompositeFoodInput, 'servingName' | 'servings' | 'ingredients'>, servingMeasureId: string) => {
    const ingredients = input.ingredients.map(({ foodId, measureId, quantity }) => {
      const f = anyFood(foodId);
      if (!f) throw new FoodsError('food-not-found');
      const measure = [...measures(f), ...UNIVERSAL_MEASURES.map((m) => ({ measureId: m.id, kind: 'custom' as const, name: m.id, baseAmount: m.baseAmount }))].find((m) => m.measureId === measureId);
      if (!measure) throw new FoodsError('measure-not-found');
      const baseAmount = round2(measure.baseAmount * quantity);
      return { foodId, measureId, quantity, name: f.name, measureName: measure.name ?? measure.kind, values: scaleMacros(f.per100, baseAmount), baseAmount, baseUnit: f.state === 'liquid' ? ('mL' as const) : ('g' as const) };
    });
    const { amount, values } = servingOf(ingredients, input.servings);
    const of = (list: 'allergens' | 'notForDiets') => [...new Set(ingredients.flatMap((i) => anyFood(i.foodId)![list]))];
    return {
      state: 'solid',
      per100: { kcal: round2((values.kcal * 100) / amount), proteinG: round2((values.proteinG * 100) / amount), carbsG: round2((values.carbsG * 100) / amount), fatG: round2((values.fatG * 100) / amount) },
      serving: { measureId: servingMeasureId, kind: 'serving' as const, name: input.servingName.replace(/^1\s+/, ''), baseAmount: amount },
      allergens: of('allergens'),
      notForDiets: of('notForDiets'),
      composition: { servingName: input.servingName, servings: input.servings, servingAmount: amount, ingredients, partialNutrients: [] },
    };
  };
  return {
    async getContext() {
      await wait(latencyMs);
      return state.context;
    },
    async searchFoods(_familyId, params) {
      await wait(latencyMs);
      const needle = params.text ? normalize(params.text) : '';
      if (params.text !== undefined && params.text !== '' && needle.length < 2) throw new FoodsError('search-too-short');
      const ok = (f: FakeFood) => (!params.category || f.category === params.category) && (normalize(f.name).includes(needle) || (!!f.brand && normalize(f.brand).includes(needle)));
      const copied = new Set(state.family.map((f) => f.fromBaseFoodId).filter(Boolean));
      // Same order as the service: family first, then base, each by name without accents.
      const byName = (a: FakeFood, b: FakeFood) => normalize(a.name).localeCompare(normalize(b.name));
      const base = needle ? [...state.base, ...state.extra] : state.base;
      const items = [
        ...state.family.filter(ok).sort(byName).map((f) => summary(f, 'family')),
        ...base.filter((b) => b.active !== false && !copied.has(b.foodId) && ok(b)).sort(byName).map((b) => summary(b, 'base')),
      ];
      // Pages of the same size as the service (QRY-SearchFoods); the cursor is the offset of the next page.
      const offset = params.cursor ? Number(params.cursor) : 0;
      const next = offset + SEARCH_PAGE_SIZE;
      return { items: items.slice(offset, next), nextCursor: next < items.length ? String(next) : null };
    },
    async getFood(_familyId, foodId) {
      await wait(latencyMs);
      const f = state.family.find((x) => x.foodId === foodId);
      if (f) return detail(f, 'family', state.menuMeals[f.foodId]);
      const b = [...state.base, ...state.extra].find((x) => x.foodId === foodId);
      if (!b) throw new FoodsError('food-not-found');
      return { ...detail(b, 'base', state.menuMeals[b.foodId]), inFamily: state.family.some((x) => x.fromBaseFoodId === b.foodId) };
    },
    async lookupFoodByBarcode(_familyId, barcode) {
      await wait(latencyMs);
      // The family's food first, then the base's (QRY-LookupFoodByBarcode); nobody with the code can be created.
      const found = state.family.find((f) => f.barcode === barcode) ?? [...state.base, ...state.extra].find((b) => b.active !== false && b.barcode === barcode);
      return { foodId: found?.foodId ?? null, canCreate: !found };
    },
    async createFood(_familyId, input) {
      await wait(latencyMs);
      if (input.barcode && state.family.some((f) => f.barcode === input.barcode)) throw new FoodsError('barcode-in-family');
      const serving = input.basis.kind === 'perServing' ? input.basis.servingAmount! : undefined;
      const per100 = serving ? servingToPer100(input.values, serving) : input.values;
      const nutrients = Object.fromEntries(Object.entries(input.nutrients ?? {}).map(([k, v]) => [k, serving ? round2((v * 100) / serving) : v]));
      const food: FakeFood = {
        foodId: id(),
        name: input.name,
        brand: input.brand ?? null,
        barcode: input.barcode ?? null,
        state: input.state,
        category: input.category ?? null,
        per100,
        nutrientsPer100: nutrients,
        measures: (input.measures ?? []).map((m) => ({ measureId: id(), ...m })),
        allergens: input.allergens ?? [],
        notForDiets: input.notForDiets ?? [],
        verified: false,
        createdBy: state.context?.memberId ?? 'guilherme',
        createdAt: new Date('2026-12-08T12:00:00Z').toISOString(),
        fromBaseFoodId: null,
      };
      state.family = [...state.family, food];
      return { foodId: food.foodId };
    },
    async createCompositeFood(_familyId, input) {
      await wait(latencyMs);
      const { serving, ...composed } = compose(input, id());
      const food: FakeFood = {
        foodId: id(),
        name: input.name,
        brand: null,
        barcode: null,
        category: input.category ?? null,
        nutrientsPer100: {},
        ...composed,
        measures: [serving],
        verified: false,
        createdBy: state.context?.memberId ?? 'guilherme',
        createdAt: '2026-12-08T12:00:00.000Z',
        fromBaseFoodId: null,
      };
      state.family = [...state.family, food];
      if (input.menuMeals?.length) state.menuMeals = { ...state.menuMeals, [food.foodId]: [...input.menuMeals] };
      return { foodId: food.foodId };
    },
    async updateCompositeFood(_familyId, foodId, changes) {
      await wait(latencyMs);
      if (changes.ingredients.some((i) => i.foodId === foodId)) throw new FoodsError('composite-cycle');
      edit(foodId, (f) => {
        const [current, ...others] = measures(f);
        const { serving, ...composed } = compose(changes, current!.measureId);
        return { ...f, name: changes.name, category: changes.category ?? f.category, ...composed, measures: [serving, ...others] };
      });
    },
    async addFoodToFamilyCatalog(_familyId, baseFoodId, defaultMeasure) {
      await wait(latencyMs);
      const b = [...state.base, ...state.extra].find((x) => x.foodId === baseFoodId);
      if (!b) throw new FoodsError('base-food-not-found');
      if (state.family.some((f) => f.fromBaseFoodId === baseFoodId)) throw new FoodsError('already-in-family');
      const copy = structuredClone(b);
      const own = measures(copy);
      const picked = defaultMeasure?.measureId ? own.find((m) => m.measureId === defaultMeasure.measureId) : undefined;
      const ordered = picked ? [picked, ...own.filter((m) => m !== picked)] : defaultMeasure ? [{ measureId: id(), ...defaultMeasure }, ...own] : own;
      const food: FakeFood = { ...copy, measures: ordered, foodId: id(), fromBaseFoodId: baseFoodId, createdBy: state.context?.memberId ?? 'guilherme', createdAt: '2026-12-08T12:00:00.000Z' };
      state.family = [...state.family, food];
      // The marking of the base item goes to the copy (DEC-1185).
      const { [baseFoodId]: marked, ...others } = state.menuMeals;
      if (marked) state.menuMeals = { ...others, [food.foodId]: marked };
      return { foodId: food.foodId };
    },
    async updateFood(_familyId, foodId, changes) {
      await wait(latencyMs);
      edit(foodId, (f) => ({
        ...f,
        ...(changes.name !== undefined ? { name: changes.name } : {}),
        ...(changes.category !== undefined ? { category: changes.category } : {}),
        ...(changes.values ? { per100: changes.values } : {}),
        ...(changes.nutrients ? { nutrientsPer100: changes.nutrients } : {}),
      }));
    },
    async deleteFood(_familyId, foodId) {
      await wait(latencyMs);
      family(foodId);
      const using = state.recipesUsing[foodId] ?? [];
      if (using.length > 0) throw new FoodsError('food-in-recipe', 'food-in-recipe', using);
      const composites = state.family.filter((f) => f.composition?.ingredients.some((i) => i.foodId === foodId)).map((f) => f.name);
      if (composites.length > 0) throw new FoodsError('food-in-composite', 'food-in-composite', composites);
      state.family = state.family.filter((f) => f.foodId !== foodId);
      delete state.menuMeals[foodId];
    },
    async addFoodMeasure(_familyId, foodId, measure) {
      await wait(latencyMs);
      if (!(measure.baseAmount > 0)) throw new FoodsError('invalid-measure');
      edit(foodId, (f) => ({ ...f, measures: [...measures(f), { measureId: id(), ...measure }] }));
    },
    async setFoodAllergens(_familyId, foodId, allergens, notForDiets) {
      await wait(latencyMs);
      edit(foodId, (f) => ({ ...f, allergens: [...allergens], notForDiets: [...notForDiets] }));
    },
    async setFoodMenuMeals(_familyId, foodId, meals) {
      await wait(latencyMs);
      if (state.family.some((f) => f.fromBaseFoodId === foodId)) throw new FoodsError('already-in-family');
      if (![...state.family, ...state.base, ...state.extra].some((f) => f.foodId === foodId)) throw new FoodsError('food-not-found');
      state.menuMeals = { ...state.menuMeals, [foodId]: [...meals] };
    },
    ...fakeDiaryMethods(state.diary, {
      self: () => (state.context ? { memberId: state.context.memberId, dependent: !state.context.canEdit } : null),
      foods: () => [...state.family, ...state.base, ...state.extra],
      wait: async () => void (await wait(latencyMs)),
    }),
  };
}
