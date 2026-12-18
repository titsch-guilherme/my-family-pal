// Fake of the diary, targets and restrictions part of FoodsGateway. Follows servico-alimentacao's rules (values
// frozen at record time, meal ranges, partial nutrients, recents of 30 days, monotonic targets) over the example
// data of the prototypes (fake-diary-data.ts).

import {
  MEALS,
  addDays,
  effectiveKcal,
  type DiaryEntry,
  type DietaryRestrictions,
  type FoodDiary,
  type LogItem,
  type Meal,
  type MealSummary,
  type PlannedMeal,
  type QuickItem,
  type Targets,
  type TargetsHistoryItem,
} from '../../domain/diary.ts';
import type { Macros, Measure } from '../../domain/food.ts';
import { FoodsError, type FoodsGateway } from '../../domain/foods-gateway.ts';
import { RESTRICTIONS as RESTRICTION_NAMES, UNIVERSAL_MEASURES } from '../../domain/reference-names.generated.ts';
import { DIARY_ENTRIES, DIARY_TODAY, FAVORITES, PLANNED_TODAY, PLANNED_TODAY_LIA, PLANNED_TOMORROW, PLANNED_TOMORROW_TOTALS, RESTRICTIONS, TARGETS, type StoredEntry } from './fake-diary-data.ts';
import type { FakeFood } from './fake-foods-gateway.ts';

export interface FakeRecipe {
  readonly recipeId: string;
  readonly name: string;
  readonly perServing: Macros;
  readonly allergens: readonly string[];
  readonly servings: number;
}

/** Recipes the diary can record before the recipe catalog exists in the fake (servings only). */
export const FAKE_DIARY_RECIPES: FakeRecipe[] = [
  { recipeId: 'receita-frango-ao-curry-com-arroz', name: 'Frango ao curry com arroz', perServing: { kcal: 620, proteinG: 43, carbsG: 65, fatG: 19 }, allergens: ['milk'], servings: 4 },
  { recipeId: 'receita-omelete-de-legumes', name: 'Omelete de legumes', perServing: { kcal: 410, proteinG: 27, carbsG: 6, fatG: 31 }, allergens: ['egg'], servings: 2 },
  { recipeId: 'receita-feijoada', name: 'Feijoada', perServing: { kcal: 810, proteinG: 48, carbsG: 62, fatG: 40 }, allergens: [], servings: 8 },
  { recipeId: 'receita-salada-de-grao-de-bico', name: 'Salada de grão-de-bico', perServing: { kcal: 350, proteinG: 14, carbsG: 45, fatG: 12 }, allergens: [], servings: 3 },
];

export interface FakeDiaryState {
  today: string;
  entries: StoredEntry[];
  targets: Record<string, { targets: Targets | null; history: TargetsHistoryItem[] }>;
  restrictions: Record<string, DietaryRestrictions>;
  favorites: Record<string, QuickItem[]>;
  /** Approved menu per member and date (future days show it as planned). */
  planned: Record<string, Record<string, PlannedMeal[]>>;
  /** The family uses the late-night snack in the menu (RN-ALI-CARDAPIO-003). */
  lateSnack: boolean;
  nextId: number;
}

export function createFakeDiaryState(): FakeDiaryState {
  return {
    today: DIARY_TODAY,
    entries: structuredClone(DIARY_ENTRIES),
    targets: structuredClone(TARGETS),
    restrictions: structuredClone(RESTRICTIONS),
    favorites: structuredClone(FAVORITES),
    planned: {
      guilherme: { [DIARY_TODAY]: structuredClone(PLANNED_TODAY), [addDays(DIARY_TODAY, 1)]: structuredClone(PLANNED_TOMORROW) },
      lia: { [DIARY_TODAY]: structuredClone(PLANNED_TODAY_LIA) },
    },
    lateSnack: false,
    nextId: 1,
  };
}

const round1 = (n: number) => Math.round(n * 10) / 10;
const round2 = (n: number) => Math.round(n * 100) / 100;
const round10 = (n: number) => Math.round(n / 10) * 10;
const ZERO: Macros = { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 };
const scale = (m: Macros, k: number): Macros => ({ kcal: round1(m.kcal * k), proteinG: round1(m.proteinG * k), carbsG: round1(m.carbsG * k), fatG: round1(m.fatG * k) });
const add = (a: Macros, b: Macros): Macros => ({ kcal: a.kcal + b.kcal, proteinG: a.proteinG + b.proteinG, carbsG: a.carbsG + b.carbsG, fatG: a.fatG + b.fatG });
const sum = (items: ReadonlyArray<{ values: Macros }>) => scale(items.reduce((acc, e) => add(acc, e.values), ZERO), 1);

const SHARES: Record<'with' | 'without', Record<Meal, number>> = {
  without: { breakfast: 25, lunch: 35, afternoon_snack: 10, dinner: 30, late_snack: 0 },
  with: { breakfast: 25, lunch: 30, afternoon_snack: 10, dinner: 25, late_snack: 10 },
};

function mealSummaries(totals: Record<Meal, number>, target: number | null, lateSnack: boolean, estimated: boolean): MealSummary[] {
  const shares = SHARES[lateSnack ? 'with' : 'without'];
  return MEALS.map((meal) => {
    const totalKcal = round1(totals[meal]);
    const share = shares[meal];
    if (target === null || share === 0) return { meal, totalKcal, range: null, status: null };
    const range = { minKcal: round10((target * Math.max(0, share - 5)) / 100), maxKcal: round10((target * (share + 5)) / 100) };
    if (estimated) return { meal, totalKcal, range, status: null };
    return { meal, totalKcal, range, status: totalKcal < range.minKcal ? 'below' : totalKcal > range.maxKcal ? 'above' : 'within' };
  });
}

/** Units the diary records a food in: its own measures, then grams or milliliters (and the other universal ones). */
export function recordableMeasures(food: FakeFood): Measure[] {
  const unit = food.state === 'liquid' ? 'mL' : 'g';
  const own = food.measures as readonly Measure[];
  const universal = UNIVERSAL_MEASURES.filter((m) => m.unit === unit).map((m) => ({ measureId: m.id, kind: 'custom' as const, name: m.id, baseAmount: m.baseAmount }));
  return [...own, ...universal];
}

const normalize = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();

export function fakeDiaryMethods(
  state: FakeDiaryState,
  deps: { readonly self: () => { memberId: string; dependent: boolean } | null; readonly foods: () => readonly FakeFood[]; readonly wait: () => Promise<void> },
): Pick<
  FoodsGateway,
  | 'getFoodDiary'
  | 'listRecentAndFavoriteItems'
  | 'logFood'
  | 'updateDiaryEntry'
  | 'deleteDiaryEntry'
  | 'logPlannedMeal'
  | 'copyDiaryMeal'
  | 'setFavoriteItem'
  | 'searchRecipes'
  | 'getRecipe'
  | 'getMemberMacroTargets'
  | 'setMemberMacroTargets'
  | 'deleteMemberMacroTargets'
  | 'getDietaryRestrictions'
  | 'setDietaryRestrictions'
> {
  const { wait } = deps;
  const access = (memberId: string, adultOnly = false) => {
    const me = deps.self();
    if (!me) throw new FoodsError('not-a-family-member');
    if (me.dependent && adultOnly) throw new FoodsError('adult-required');
    if (me.dependent && me.memberId !== memberId) throw new FoodsError('dependent-own-data-only');
    return me;
  };
  const restrictionsOf = (memberId: string): DietaryRestrictions => state.restrictions[memberId] ?? { diet: null, restrictions: [], excludedAllergens: [] };
  const sourceAllergens = (e: DiaryEntry): { allergens: readonly string[]; notForDiets: readonly string[] } => {
    const food = e.kind === 'food' && e.sourceId ? deps.foods().find((f) => f.foodId === e.sourceId) : undefined;
    if (food) return { allergens: food.allergens, notForDiets: food.notForDiets };
    const recipe = e.sourceId ? FAKE_DIARY_RECIPES.find((r) => r.recipeId === e.sourceId) : undefined;
    return { allergens: recipe?.allergens ?? [], notForDiets: [] };
  };
  const warningsOf = (e: DiaryEntry, memberId: string) => {
    const r = restrictionsOf(memberId);
    const src = sourceAllergens(e);
    return [...src.allergens.filter((a) => r.excludedAllergens.includes(a)).map((a) => `allergen:${a}`), ...(r.diet && src.notForDiets.includes(r.diet) ? [`diet:${r.diet}`] : [])];
  };
  const view = (e: StoredEntry): DiaryEntry => {
    const { memberId, date: _date, ...rest } = e;
    return { ...rest, warnings: warningsOf(e, memberId) };
  };
  const id = () => `fake-entry-${state.nextId++}`;
  const findEntry = (entryId: string) => {
    const e = state.entries.find((x) => x.entryId === entryId);
    if (!e) throw new FoodsError('entry-not-found');
    return e;
  };
  const assertNotFuture = (date: string) => {
    if (date > addDays(state.today, 1)) throw new FoodsError('future-date');
  };
  const recordedAt = () => `${state.today}T16:10:00-03:00`;

  const foodEntry = (item: LogItem, base: { memberId: string; date: string; meal: Meal; recordedBy: string }): StoredEntry => {
    if (item.kind === 'quick') {
      const q = item.quick!;
      if (!(q.kcal >= 1 && q.kcal <= 5000)) throw new FoodsError('invalid-quick-calories');
      const name = item.quickName?.trim() || 'Calorias rápidas';
      return { entryId: id(), ...base, kind: 'quick', name, values: { ...q }, nutrients: {}, recordedAt: recordedAt() };
    }
    if (item.kind === 'recipe') {
      const recipe = FAKE_DIARY_RECIPES.find((r) => r.recipeId === item.recipeId);
      if (!recipe) throw new FoodsError('recipe-not-found');
      const quantity = item.quantity ?? 1;
      if (!(quantity > 0)) throw new FoodsError('invalid-quantity');
      return { entryId: id(), ...base, kind: 'recipe', name: recipe.name, sourceId: recipe.recipeId, quantity, measureName: 'serving', values: scale(recipe.perServing, quantity), nutrients: {}, recordedAt: recordedAt() };
    }
    const food = deps.foods().find((f) => f.foodId === item.foodId);
    if (!food) throw new FoodsError('food-not-found');
    const measures = recordableMeasures(food);
    const own = food.measures as readonly Measure[];
    const measure = item.measureId ? measures.find((m) => m.measureId === item.measureId) : (own[0] ?? measures[0]);
    if (!measure) throw new FoodsError('invalid-measure');
    const quantity = item.quantity ?? (item.measureId || own[0] ? 1 : 100);
    if (!(quantity > 0) || quantity > 9999) throw new FoodsError('invalid-quantity');
    const amount = measure.baseAmount * quantity;
    return {
      entryId: id(),
      ...base,
      kind: 'food',
      name: food.name,
      sourceId: food.foodId,
      quantity,
      measureName: measure.name ?? measure.kind,
      measureId: measure.measureId,
      baseAmount: round2(amount),
      baseUnit: food.state === 'liquid' ? 'mL' : 'g',
      values: scale(food.per100, amount / 100),
      nutrients: Object.fromEntries(Object.entries(food.nutrientsPer100).map(([k, v]) => [k, round2((v * amount) / 100)])),
      recordedAt: recordedAt(),
    };
  };

  return {
    async getFoodDiary(_familyId, memberId, date) {
      await wait();
      access(memberId);
      const targets = state.targets[memberId]?.targets ?? null;
      const target = effectiveKcal(targets);
      if (date > state.today) {
        const planned = state.planned[memberId]?.[date] ?? [];
        const totals = Object.fromEntries(MEALS.map((m) => [m, planned.filter((p) => p.meal === m).reduce((a, p) => a + p.kcal, 0)])) as Record<Meal, number>;
        const kcal = planned.reduce((a, p) => a + p.kcal, 0);
        // The estimate counts the macros too (RN-ALI-DIARIO-005); the fake keeps the example data's totals for its one
        // planned day and scales them for others.
        const k = PLANNED_TOMORROW_TOTALS.kcal > 0 ? kcal / PLANNED_TOMORROW_TOTALS.kcal : 0;
        const estimate = { kcal, proteinG: round1(PLANNED_TOMORROW_TOTALS.proteinG * k), carbsG: round1(PLANNED_TOMORROW_TOTALS.carbsG * k), fatG: round1(PLANNED_TOMORROW_TOTALS.fatG * k) };
        return {
          date,
          entries: [],
          totals: kcal > 0 ? estimate : { ...ZERO, kcal },
          targets,
          remainingKcal: target === null ? null : Math.round(target - kcal),
          meals: mealSummaries(totals, target, state.lateSnack, true),
          nutrients: {},
          partialNutrients: [],
          estimated: true,
          plannedMeals: planned,
        } satisfies FoodDiary;
      }
      const day = state.entries.filter((e) => e.memberId === memberId && e.date === date).sort((a, b) => a.recordedAt.localeCompare(b.recordedAt) || a.entryId.localeCompare(b.entryId));
      const totals = sum(day);
      const perMeal = Object.fromEntries(MEALS.map((m) => [m, sum(day.filter((e) => e.meal === m)).kcal])) as Record<Meal, number>;
      const ids = [...new Set(day.flatMap((e) => Object.keys(e.nutrients ?? {})))].sort();
      const nutrients = Object.fromEntries(ids.map((n) => [n, round2(day.reduce((a, e) => a + (e.nutrients?.[n] ?? 0), 0))]));
      return {
        date,
        entries: day.map(view),
        totals,
        targets,
        remainingKcal: target === null ? null : Math.round(target - totals.kcal),
        meals: mealSummaries(perMeal, target, state.lateSnack, false),
        nutrients,
        partialNutrients: ids.filter((n) => day.some((e) => e.nutrients?.[n] === undefined)),
        // Any day the menu covers comes with its plan, so today offers "Comi o planejado" (DEC-104 item 10).
        ...(state.planned[memberId]?.[date] ? { plannedMeals: state.planned[memberId][date] } : {}),
      };
    },
    async listRecentAndFavoriteItems(_familyId, memberId) {
      await wait();
      access(memberId);
      const since = addDays(state.today, -31);
      const seen = new Set<string>();
      const recent: QuickItem[] = [];
      const own = state.entries
        .filter((e) => e.memberId === memberId && e.date >= since && (e.kind === 'food' || e.kind === 'recipe' || e.kind === 'planned') && e.sourceId)
        .sort((a, b) => b.recordedAt.localeCompare(a.recordedAt));
      for (const e of own) {
        const itemKind = e.kind === 'food' ? 'food' : 'recipe';
        const key = `${itemKind}#${e.sourceId}`;
        if (seen.has(key) || recent.length >= 20) continue;
        seen.add(key);
        const food = itemKind === 'food' ? deps.foods().find((f) => f.foodId === e.sourceId) : undefined;
        recent.push({
          itemKind,
          itemId: e.sourceId!,
          name: e.name,
          values: e.values,
          ...(food ? { verified: food.verified } : {}),
          ...(e.quantity !== undefined ? { lastQuantity: e.quantity } : {}),
          ...(e.measureId ? { lastMeasureId: e.measureId } : {}),
          ...(e.measureName ? { measureName: e.measureName } : {}),
          ...(e.baseAmount !== undefined ? { baseAmount: e.baseAmount, baseUnit: e.baseUnit } : {}),
          ...(e.nutrients && Object.keys(e.nutrients).length > 0 ? { nutrients: e.nutrients } : {}),
        });
      }
      return { recent, favorites: state.favorites[memberId] ?? [] };
    },
    async logFood(_familyId, input) {
      await wait();
      const me = access(input.memberId);
      assertNotFuture(input.date);
      if (input.items.length < 1 || input.items.length > 20) throw new FoodsError('invalid-items');
      // All or nothing, as the service's transaction.
      const created = input.items.map((item) => foodEntry(item, { memberId: input.memberId, date: input.date, meal: input.meal, recordedBy: me.memberId }));
      state.entries = [...state.entries, ...created];
      return { entryIds: created.map((e) => e.entryId), warnings: [...new Set(created.flatMap((e) => warningsOf(e, input.memberId)))] };
    },
    async logPlannedMeal(_familyId, input) {
      await wait();
      const me = access(input.memberId);
      assertNotFuture(input.date);
      const plan = state.planned[input.memberId]?.[input.date]?.find((p) => p.meal === input.meal);
      if (!plan) throw new FoodsError('planned-meal-not-found');
      const recipe = FAKE_DIARY_RECIPES.find((r) => r.recipeId === plan.recipeId);
      const per = recipe?.perServing ?? { kcal: plan.kcal / plan.portion, proteinG: 0, carbsG: 0, fatG: 0 };
      const entry: StoredEntry = {
        entryId: id(),
        memberId: input.memberId,
        date: input.date,
        meal: input.meal,
        recordedBy: me.memberId,
        kind: 'planned',
        name: plan.recipeName,
        sourceId: plan.recipeId,
        quantity: plan.portion,
        measureName: 'serving',
        values: scale(per, plan.portion),
        nutrients: {},
        recordedAt: recordedAt(),
      };
      state.entries = [...state.entries, entry];
      return { entryIds: [entry.entryId] };
    },
    async updateDiaryEntry(_familyId, entryId, changes) {
      await wait();
      const e = findEntry(entryId);
      access(e.memberId);
      let next: StoredEntry = { ...e, ...(changes.meal ? { meal: changes.meal } : {}) };
      if (changes.quantity !== undefined || changes.measureId !== undefined) {
        const quantity = changes.quantity ?? e.quantity ?? 1;
        if (!(quantity > 0) || quantity > 9999) throw new FoodsError('invalid-quantity');
        const food = e.kind === 'food' && e.sourceId ? deps.foods().find((f) => f.foodId === e.sourceId) : undefined;
        if (food && (changes.measureId || e.measureId)) {
          const measureId = changes.measureId ?? e.measureId;
          const rebuilt = foodEntry({ kind: 'food', foodId: food.foodId, ...(measureId ? { measureId } : {}), quantity }, e);
          next = { ...rebuilt, entryId: e.entryId, meal: next.meal, recordedAt: e.recordedAt };
        } else {
          // Frozen basis: the values scale with the quantity (RN-ALI-DIARIO-001).
          const k = quantity / (e.quantity ?? 1);
          next = { ...next, quantity, values: scale(e.values, k), ...(e.baseAmount !== undefined ? { baseAmount: round2(e.baseAmount * k) } : {}), nutrients: Object.fromEntries(Object.entries(e.nutrients ?? {}).map(([n, v]) => [n, round2(v * k)])) };
        }
      }
      state.entries = state.entries.map((x) => (x.entryId === entryId ? next : x));
    },
    async deleteDiaryEntry(_familyId, entryId) {
      await wait();
      const e = findEntry(entryId);
      access(e.memberId);
      state.entries = state.entries.filter((x) => x.entryId !== entryId);
    },
    async copyDiaryMeal(_familyId, input) {
      await wait();
      const me = access(input.memberId);
      assertNotFuture(input.toDate);
      const from = state.entries.filter((e) => e.memberId === input.memberId && e.date === input.fromDate && e.meal === input.fromMeal);
      if (from.length === 0) throw new FoodsError('nothing-to-copy');
      const copies = from.map((e) => ({ ...e, entryId: id(), date: input.toDate, meal: input.toMeal, recordedBy: me.memberId, recordedAt: recordedAt() }));
      state.entries = [...state.entries, ...copies];
      return { entryIds: copies.map((e) => e.entryId) };
    },
    async setFavoriteItem(_familyId, memberId, itemKind, itemId, favorite) {
      await wait();
      access(memberId);
      const list = state.favorites[memberId] ?? [];
      const without = list.filter((f) => !(f.itemKind === itemKind && f.itemId === itemId));
      if (!favorite) {
        state.favorites[memberId] = without;
        return;
      }
      if (without.length !== list.length) return;
      const food = itemKind === 'food' ? deps.foods().find((f) => f.foodId === itemId) : undefined;
      const recipe = itemKind === 'recipe' ? FAKE_DIARY_RECIPES.find((r) => r.recipeId === itemId) : undefined;
      if (!food && !recipe) throw new FoodsError(itemKind === 'food' ? 'food-not-found' : 'recipe-not-found');
      const m = food ? (food.measures as readonly Measure[])[0] : undefined;
      const amount = m?.baseAmount ?? 100;
      const item: QuickItem = food
        ? { itemKind, itemId, name: food.name, values: scale(food.per100, amount / 100), verified: food.verified, ...(m ? { measureName: m.name ?? m.kind, lastQuantity: 1 } : {}), baseAmount: amount, baseUnit: food.state === 'liquid' ? 'mL' : 'g' }
        : { itemKind, itemId, name: recipe!.name, values: recipe!.perServing, measureName: 'serving', lastQuantity: 1 };
      state.favorites[memberId] = [item, ...list];
    },
    async getMemberMacroTargets(_familyId, memberId, includeHistory) {
      await wait();
      access(memberId);
      const t = state.targets[memberId] ?? { targets: null, history: [] };
      return { targets: t.targets, staleSuggestion: false, ...(includeHistory ? { history: t.history } : {}) };
    },
    async setMemberMacroTargets(_familyId, memberId, input) {
      await wait();
      const me = access(memberId);
      if (input.proteinG === null && input.carbsG === null && input.fatG === null) throw new FoodsError('macro-required');
      if (input.mode === 'percent' && input.percent && input.percent.carbs + input.percent.protein + input.percent.fat !== 100) throw new FoodsError('percent-not-100');
      const targets: Targets = { kcal: input.kcal, proteinG: input.proteinG, carbsG: input.carbsG, fatG: input.fatG, mode: input.mode, percent: input.mode === 'percent' ? (input.percent ?? null) : null, origin: input.origin ?? 'manual' };
      const current = state.targets[memberId] ?? { targets: null, history: [] };
      state.targets[memberId] = { targets, history: [{ targets, changedBy: me.memberId, changedAt: `${state.today}T16:10:00-03:00` }, ...current.history] };
    },
    async deleteMemberMacroTargets(_familyId, memberId) {
      await wait();
      access(memberId);
      const current = state.targets[memberId];
      if (!current?.targets) throw new FoodsError('targets-not-found');
      state.targets[memberId] = { targets: null, history: current.history };
    },
    async searchRecipes(_familyId, text) {
      await wait();
      const needle = normalize(text);
      return { items: FAKE_DIARY_RECIPES.filter((r) => normalize(r.name).includes(needle)).map((r) => ({ ...r })) };
    },
    async getRecipe(_familyId, recipeId) {
      await wait();
      const recipe = FAKE_DIARY_RECIPES.find((r) => r.recipeId === recipeId);
      if (!recipe) throw new FoodsError('recipe-not-found');
      return { ...recipe };
    },
    async getDietaryRestrictions(_familyId, memberId) {
      await wait();
      access(memberId);
      return restrictionsOf(memberId);
    },
    async setDietaryRestrictions(_familyId, memberId, diet, restrictions) {
      await wait();
      access(memberId);
      const excluded = [...new Set(restrictions.flatMap((r) => RESTRICTION_NAMES.find((x) => x.id === r)?.allergens ?? []))].sort();
      state.restrictions[memberId] = { diet, restrictions: [...restrictions], excludedAllergens: excluded };
    },
  };
}
