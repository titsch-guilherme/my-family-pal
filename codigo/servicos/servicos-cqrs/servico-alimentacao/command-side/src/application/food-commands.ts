// Commands of the family food catalog (capability catalogo-de-alimentos; contracts CMD-CreateFood, -UpdateFood,
// -DeleteFood, -AddFoodToFamilyCatalog, -AddFoodMeasure, -SetFoodAllergens,
// -SetFoodMenuMeals, -CreateCompositeFood, -UpdateCompositeFood).

import type { CommandOutput } from '@mfp/service-kit';
import { DomainError, NotFoundError, ConflictError } from '@mfp/service-kit/errors';
import { assertNoCycle, isComposite, newCompositeFood, updateComposite, type CompositeChanges } from '../domain/composite.ts';
import type { Meal } from '../domain/diary.ts';
import { event } from '../domain/events.ts';
import {
  addMeasure,
  copyBaseFood,
  newFamilyFood,
  setAllergens,
  updateFamilyFood,
  type BaseFood,
  type Locale,
  type FamilyFood,
  type FoodChanges,
  type FoodState,
  type Macros,
  type MeasureInput,
} from '../domain/food.ts';
import { menuMealsOf, type FoodMenuMeals } from '../domain/menu.ts';
import type { BaseCatalog, Put, StoredRecord } from '../ports/write-store.ts';
import { usesFood, type IngredientInput } from '../domain/recipe.ts';
import { foodEvent, madeWithAfterFoodChange, putFood } from './made-with.ts';
import { listRecipes, loadFoods, namesOf, recipeSetGuard } from './recipe-commands.ts';
import { adultMember, run, type CommandEnvelope, type RunDeps } from './run.ts';

export interface FoodDeps extends RunDeps {
  readonly baseCatalog: BaseCatalog<BaseFood>;
}

export interface CreateFoodBody {
  readonly familyId: string;
  readonly name: string;
  readonly brand?: string;
  readonly barcode?: string;
  readonly state: FoodState;
  readonly category?: string;
  readonly basis: { readonly kind: 'per100' | 'perServing'; readonly servingAmount?: number };
  readonly values: Macros;
  readonly nutrients?: Record<string, number>;
  readonly measures?: MeasureInput[];
  readonly allergens?: string[];
  readonly notForDiets?: string[];
}

export interface CreateCompositeFoodBody {
  readonly familyId: string;
  readonly name: string;
  readonly category?: string;
  readonly servingName: string;
  readonly servings?: number;
  readonly ingredients: ReadonlyArray<IngredientInput>;
  readonly menuMeals?: ReadonlyArray<Meal>;
  /** Language of the names of base ingredients (DEC-347). */
  readonly locale?: Locale;
}

export interface UpdateCompositeFoodBody extends CompositeChanges {
  readonly familyId: string;
  readonly foodId: string;
  /** Language of the names of base ingredients (DEC-347). */
  readonly locale?: Locale;
}

export interface AddFoodToFamilyCatalogBody {
  readonly familyId: string;
  readonly baseFoodId: string;
  readonly defaultMeasure?: MeasureInput;
  /** Language of the app (DEC-347): the copy keeps the name in it. */
  readonly locale?: Locale;
}

export interface UpdateFoodBody extends FoodChanges {
  readonly familyId: string;
  readonly foodId: string;
}

export interface FoodRef {
  readonly familyId: string;
  readonly foodId: string;
}

export interface AddFoodMeasureBody extends FoodRef {
  readonly measure: MeasureInput;
}

export interface SetFoodAllergensBody extends FoodRef {
  readonly allergens: string[];
  readonly notForDiets?: string[];
}

export interface SetFoodMenuMealsBody extends FoodRef {
  readonly meals: ReadonlyArray<Meal>;
}

/**
 * Uniqueness guards (RN-ALI-ALIMENTO-003 one copy per base item, RN-ALI-ALIMENTO-006 barcode unique in the family).
 * The list-then-put check gives the right error code; the guard, created with `expectedVersion: 0` in the same
 * transaction, makes it hold under concurrency: the loser gets a version conflict, `run` decides again on fresh
 * state and the list check then answers with the 409.
 */
const barcodeGuard = (barcode: string) => `barcode:${barcode}`;
const baseGuard = (baseFoodId: string) => `base:${baseFoodId}`;

const guardsOf = (food: FamilyFood): string[] => [
  ...(food.barcode ? [barcodeGuard(food.barcode)] : []),
  ...(food.fromBaseFoodId ? [baseGuard(food.fromBaseFoodId)] : []),
];

const putGuard = (familyId: string, id: string, foodId: string) => ({
  record: { familyId, kind: 'guard' as const, id, version: 1, data: { foodId } },
  expectedVersion: 0,
});

/** Deletes the guards that exist (records written before the guards existed have none). */
const deleteGuards = async (deps: FoodDeps, familyId: string, ids: ReadonlyArray<string>) => {
  const found = await Promise.all(ids.map((id) => deps.store.get(familyId, 'guard', id)));
  return found.flatMap((g) => (g ? [{ familyId, kind: 'guard' as const, id: g.id, expectedVersion: g.version }] : []));
};

const listFoods = async (deps: FoodDeps, familyId: string) =>
  (await deps.store.list<FamilyFood>(familyId, 'food')).map((r) => r.data);

const loadFood = async (deps: FoodDeps, ref: FoodRef): Promise<StoredRecord<FamilyFood>> => {
  const found = await deps.store.get<FamilyFood>(ref.familyId, 'food', ref.foodId);
  if (!found) throw new NotFoundError('Food not found in the family catalog.', 'food-not-found');
  return found;
};

/** RN-ALI-ALIMENTO-006: a barcode is unique in each family's catalog. */
const assertBarcodeFree = (foods: ReadonlyArray<FamilyFood>, barcode: string | null) => {
  if (barcode && foods.some((f) => f.barcode === barcode)) {
    throw new ConflictError('This barcode is already in the family catalog.', 'barcode-in-family');
  }
};

export function foodCommands(deps: FoodDeps) {
  const nextId = () => deps.ids.next();
  /** The food and what is made with it, recomputed in the same transaction (RN-ALI-RECEITA-005, RN-ALI-ALIMENTO-020). */
  const updatedPlan = async (food: FamilyFood, expectedVersion: number, guards: ReadonlyArray<Put> = []) => {
    const madeWith = await madeWithAfterFoodChange(deps, food);
    return {
      puts: [putFood(food, expectedVersion), ...madeWith.puts, ...guards],
      events: [foodEvent(deps, food, 'FoodUpdated'), ...madeWith.events],
      aggregateId: food.foodId,
      ...(madeWith.followUp ? { followUp: madeWith.followUp } : {}),
    };
  };
  /**
   * The family's marking of a food, a record of its own (RN-ALI-ALIMENTO-021): a base food is marked without a copy.
   * The version only grows, so an empty list stays recorded.
   */
  const markMeals = (familyId: string, foodId: string, meals: ReadonlyArray<Meal>, by: string, current: StoredRecord<FoodMenuMeals> | undefined) => {
    const at = deps.clock.now();
    const data: FoodMenuMeals = { foodId, meals, updatedBy: by, updatedAt: at.toISOString() };
    const version = current?.version ?? 0;
    const record: Put = { record: { familyId, kind: 'foodmeals', id: foodId, version: version + 1, data }, expectedVersion: version };
    return { put: record, event: event('FoodMenuMealsSet', { eventId: nextId(), kind: 'foodmeals', aggregateId: foodId, familyId, now: at, data: { foodId } }) };
  };
  const mealsRecord = (ref: FoodRef) => deps.store.get<FoodMenuMeals>(ref.familyId, 'foodmeals', ref.foodId);

  return {
    /** CMD-CreateFood. */
    createFood: (env: CommandEnvelope, body: CreateFoodBody): Promise<CommandOutput> => {
      return run(deps, env, async () => {
        const member = await adultMember(deps, env.actor, body.familyId);
        const food = newFamilyFood({ ...body, foodId: nextId(), createdBy: member.memberId, now: deps.clock.now(), nextId });
        assertBarcodeFree(await listFoods(deps, body.familyId), food.barcode);
        return {
          puts: [putFood(food, 0), ...guardsOf(food).map((g) => putGuard(food.familyId, g, food.foodId))],
          events: [foodEvent(deps, food, 'FoodCreated', { fromBaseFoodId: null })],
          aggregateId: food.foodId,
          result: { foodId: food.foodId },
        };
      });
    },

    /** CMD-CreateCompositeFood (RF-ALI-ALIMENTO-018); the marked meals go in the same transaction (RN-ALI-ALIMENTO-021). */
    createCompositeFood: (env: CommandEnvelope, body: CreateCompositeFoodBody): Promise<CommandOutput> => {
      return run(deps, env, async () => {
        const member = await adultMember(deps, env.actor, body.familyId);
        const foods = await loadFoods(deps, body.familyId, body.ingredients, new Map(), { locale: body.locale });
        const food = newCompositeFood({ ...body, foodId: nextId(), foods, createdBy: member.memberId, now: deps.clock.now(), nextId });
        const meals = menuMealsOf(body.menuMeals ?? []);
        const marked = meals.length > 0 ? [markMeals(body.familyId, food.foodId, meals, member.memberId, undefined)] : [];
        return {
          puts: [putFood(food, 0), await recipeSetGuard(deps.store, body.familyId), ...marked.map((m) => m.put)],
          events: [foodEvent(deps, food, 'FoodCreated', { fromBaseFoodId: null }), ...marked.map((m) => m.event)],
          aggregateId: food.foodId,
          result: { foodId: food.foodId },
        };
      });
    },

    /** CMD-UpdateCompositeFood (RF-ALI-ALIMENTO-018): what is made with it is recomputed too. */
    updateCompositeFood: (env: CommandEnvelope, body: UpdateCompositeFoodBody): Promise<CommandOutput> => {
      return run(deps, env, async () => {
        await adultMember(deps, env.actor, body.familyId);
        const found = await loadFood(deps, body);
        if (!isComposite(found.data)) throw new DomainError('not-composite-food', 'This food is not made of other foods.');
        const current = found.data.composition.ingredients;
        const ingredients = body.ingredients ?? current;
        assertNoCycle(body.foodId, ingredients, await listFoods(deps, body.familyId));
        const foods = await loadFoods(deps, body.familyId, ingredients, namesOf(current), { locale: body.locale });
        const food = updateComposite(found.data, body, foods, deps.clock.now());
        if (food === found.data) return { events: [], aggregateId: food.foodId };
        return updatedPlan(food, found.version, [await recipeSetGuard(deps.store, body.familyId)]);
      });
    },

    /** CMD-AddFoodToFamilyCatalog (RN-ALI-ALIMENTO-003: one copy per base item and family). */
    addFoodToFamilyCatalog: (env: CommandEnvelope, body: AddFoodToFamilyCatalogBody): Promise<CommandOutput> => {
      return run(deps, env, async () => {
        const member = await adultMember(deps, env.actor, body.familyId);
        const base = await deps.baseCatalog.get(body.baseFoodId);
        if (!base) throw new NotFoundError('Base food not found.', 'base-food-not-found');
        const foods = await listFoods(deps, body.familyId);
        const existing = foods.find((f) => f.fromBaseFoodId === base.foodId);
        if (existing) throw new ConflictError('This base food is already in the family catalog.', 'already-in-family');
        const food = copyBaseFood({ base, foodId: nextId(), familyId: body.familyId, defaultMeasure: body.defaultMeasure, locale: body.locale, createdBy: member.memberId, now: deps.clock.now(), nextId });
        assertBarcodeFree(foods, food.barcode);
        // The copy takes the place of the base item in the family's lists, so the marked meals go with it.
        const marked = await mealsRecord({ familyId: body.familyId, foodId: base.foodId });
        const moved = marked?.data.meals.length
          ? [markMeals(body.familyId, base.foodId, [], member.memberId, marked), markMeals(body.familyId, food.foodId, marked.data.meals, member.memberId, undefined)]
          : [];
        return {
          puts: [putFood(food, 0), ...guardsOf(food).map((g) => putGuard(food.familyId, g, food.foodId)), ...moved.map((m) => m.put)],
          events: [foodEvent(deps, food, 'FoodCreated', { fromBaseFoodId: base.foodId }), ...moved.map((m) => m.event)],
          aggregateId: food.foodId,
          result: { foodId: food.foodId },
        };
      });
    },

    /** CMD-UpdateFood (never the base catalog: only records of the family exist in the write model). */
    updateFood: (env: CommandEnvelope, body: UpdateFoodBody): Promise<CommandOutput> => {
      return run(deps, env, async () => {
        await adultMember(deps, env.actor, body.familyId);
        const found = await loadFood(deps, body);
        const food = updateFamilyFood(found.data, body, deps.clock.now(), nextId);
        // Nothing to change: only the idempotency record is written, no event, no recipe recomputed (cr01 ALI-004).
        if (food === found.data) return { events: [], aggregateId: food.foodId };
        // The barcode and the base item never change after creation (CMD-UpdateFood has neither), so the guards stay.
        return updatedPlan(food, found.version);
      });
    },

    /**
     * CMD-DeleteFood. Diary entries and menus keep their frozen values (ADR-0047). RN-ALI-ALIMENTO-010: a food used
     * by a recipe cannot be deleted; the refusal lists the recipes (`errors[].detail`, pointer `/recipes/<recipeId>`).
     */
    deleteFood: (env: CommandEnvelope, body: FoodRef): Promise<CommandOutput> => {
      return run(deps, env, async () => {
        await adultMember(deps, env.actor, body.familyId);
        const found = await loadFood(deps, body);
        const using = (await listRecipes(deps.store, body.familyId)).filter((r) => usesFood(r.data, body.foodId));
        if (using.length > 0) {
          throw new DomainError(
            'food-in-recipe',
            'This food is an ingredient of recipes of the family.',
            409,
            using.map((r) => ({ pointer: `/recipes/${r.data.recipeId}`, detail: r.data.name })),
          );
        }
        // RN-ALI-ALIMENTO-020: an ingredient of a composite food stays, as one of a recipe does (DEC-1670).
        const composites = (await listFoods(deps, body.familyId)).filter((f) => isComposite(f) && usesFood(f.composition, body.foodId));
        if (composites.length > 0) {
          throw new DomainError(
            'food-in-composite',
            'This food is an ingredient of composite foods of the family.',
            409,
            composites.map((f) => ({ pointer: `/foods/${f.foodId}`, detail: f.name })),
          );
        }
        const marked = await mealsRecord(body);
        return {
          // The recipe set guard: a recipe or composite created or edited meanwhile makes this deletion read again (cr01 ALI-006).
          puts: [await recipeSetGuard(deps.store, body.familyId)],
          deletes: [
            { familyId: body.familyId, kind: 'food', id: body.foodId, expectedVersion: found.version },
            ...(marked ? [{ familyId: body.familyId, kind: 'foodmeals' as const, id: body.foodId, expectedVersion: marked.version }] : []),
            ...(await deleteGuards(deps, body.familyId, guardsOf(found.data))),
          ],
          events: [
            event('FoodDeleted', { eventId: nextId(), kind: 'food', aggregateId: body.foodId, familyId: body.familyId, now: deps.clock.now(), data: { foodId: body.foodId } }),
          ],
          aggregateId: body.foodId,
        };
      });
    },

    /** CMD-AddFoodMeasure. */
    addFoodMeasure: (env: CommandEnvelope, body: AddFoodMeasureBody): Promise<CommandOutput> => {
      return run(deps, env, async () => {
        await adultMember(deps, env.actor, body.familyId);
        const found = await loadFood(deps, body);
        const food = addMeasure(found.data, body.measure, deps.clock.now(), nextId);
        return updatedPlan(food, found.version);
      });
    },

    /** CMD-SetFoodAllergens. */
    setFoodAllergens: (env: CommandEnvelope, body: SetFoodAllergensBody): Promise<CommandOutput> => {
      return run(deps, env, async () => {
        await adultMember(deps, env.actor, body.familyId);
        const found = await loadFood(deps, body);
        const food = setAllergens(found.data, body.allergens, body.notForDiets, deps.clock.now());
        return updatedPlan(food, found.version);
      });
    },

    /**
     * CMD-SetFoodMenuMeals (RF-ALI-ALIMENTO-019): the meals the generated menu may use the food in. A base food is not
     * copied nor changed; once the family has its copy, the copy is the one to mark.
     */
    setFoodMenuMeals: (env: CommandEnvelope, body: SetFoodMenuMealsBody): Promise<CommandOutput> => {
      return run(deps, env, async () => {
        const member = await adultMember(deps, env.actor, body.familyId);
        const meals = menuMealsOf(body.meals);
        const [current, family] = await Promise.all([mealsRecord(body), deps.store.get<FamilyFood>(body.familyId, 'food', body.foodId)]);
        if (!family) {
          const base = await deps.baseCatalog.get(body.foodId);
          // An item deactivated after the family marked it can still be changed (RN-ALI-ALIMENTO-001).
          if (!base || (!base.active && !current)) throw new NotFoundError('Food not found in the catalog.', 'food-not-found');
          if (await deps.store.get(body.familyId, 'guard', baseGuard(body.foodId))) throw new ConflictError('This base food is already in the family catalog.', 'already-in-family');
        }
        if ((current?.data.meals ?? []).join() === meals.join()) return { events: [], aggregateId: body.foodId };
        const marked = markMeals(body.familyId, body.foodId, meals, member.memberId, current);
        return { puts: [marked.put], events: [marked.event], aggregateId: body.foodId };
      });
    },
  };
}

export type FoodCommands = ReturnType<typeof foodCommands>;
