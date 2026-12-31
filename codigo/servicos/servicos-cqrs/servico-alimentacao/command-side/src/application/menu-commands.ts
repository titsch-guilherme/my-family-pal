// Commands of the family's weekly menu (capability cardapio-semanal; contracts CMD-GenerateWeeklyMenu,
// -UpdateMenuMeal, -ApproveWeeklyMenu, -DuplicateMeal, -DuplicateWeeklyMenu, -ClearMenuDay, -DiscardWeeklyMenu). Adults plan; dependents only view
// (RN-ALI-CARDAPIO-013). One record per family and week, id `<weekStart>` (RN-ALI-CARDAPIO-001).

import type { CommandOutput } from '@mfp/service-kit';
import { ConflictError, DomainError, NotFoundError } from '@mfp/service-kit/errors';
import { dailyFoodValues, type MemberDailyFoods } from '../domain/daily-foods.ts';
import { localDateOf } from '../domain/local-date.ts';
import type { Meal, RecipeSnapshot } from '../domain/diary.ts';
import { event, type DomainEvent } from '../domain/events.ts';
import { named, type Locale } from '../domain/food.ts';
import type { MemberRestrictions, MemberTargets } from '../domain/member-data.ts';
import {
  approve,
  assertNotPast,
  checkWeekStart,
  clearDay,
  copyOfWeek,
  discard,
  dishOfFood,
  foodIdsOf,
  duplicateMeal,
  newMenu,
  seesWarning,
  snapshotOf,
  updateMeal,
  withOpenComposites,
  type Dish,
  type DismissedMenuWarnings,
  type FoodMenuMeals,
  type IngredientAmount,
  type ItemAmount,
  type MenuConstraint,
  type MenuMember,
  type WeeklyMenu,
} from '../domain/menu.ts';
import { hasMeasure, picked, wholeFood, type PlateItem } from '../domain/menu-items.ts';
import { chosenDishes, plansLateSnack, type FindItem, type MealChoice, type PickedItem } from '../domain/menu-plan.ts';
import type { FamilyDirectory } from '../domain/members.ts';
import type { Put, StoredRecord } from '../ports/write-store.ts';
import type { Recipe } from '../domain/recipe.ts';
import { listMenus, packed, weekOf } from './menu-records.ts';
import { listRecipes, type RecipeDeps } from './recipe-commands.ts';
import { familyFoods, foodLoader, shoppingList } from './shopping-commands.ts';

/** The base catalog gives the category of base foods used as ingredients. */
export type MenuDeps = RecipeDeps;
import { adultMember, run, selfMember, type CommandEnvelope } from './run.ts';

export interface GenerateWeeklyMenuBody {
  readonly familyId: string;
  readonly weekStart: string;
  readonly replaceExisting?: boolean;
  readonly options?: { readonly includeLateSnack?: boolean; readonly constraints?: ReadonlyArray<MenuConstraint> };
  /** What the family chose step by step (RF-ALI-CARDAPIO-016); absent, the app chooses everything. */
  readonly plan?: { readonly choices: ReadonlyArray<MealChoice>; readonly missing: 'complete' | 'empty' };
  /** The app's language: a marked base food enters the menu with its name in it (DEC-1565). */
  readonly locale?: Locale;
}

export interface UpdateMenuMealBody {
  readonly familyId: string;
  readonly menuId: string;
  readonly date: string;
  readonly meal: Meal;
  readonly recipeId?: string;
  readonly servings?: ReadonlyArray<{ readonly memberId: string; readonly servings: number }>;
  /** Amounts of flexible ingredients set by hand (RN-ALI-CARDAPIO-018). */
  readonly ingredientAmounts?: ReadonlyArray<IngredientAmount>;
  /** The meal as it should be, with several foods and recipes (RN-ALI-CARDAPIO-026), in the place of `recipeId`. */
  readonly items?: ReadonlyArray<PickedItem>;
  /** How much a member eats of an item, set by hand (RN-ALI-CARDAPIO-026 e). */
  readonly itemAmounts?: ReadonlyArray<ItemAmount>;
  /** Members back to the calculated amounts in this meal (RN-ALI-CARDAPIO-020). */
  readonly recalculate?: ReadonlyArray<string>;
  /** The app's language, for the name of a marked base food (DEC-1565). */
  readonly locale?: Locale;
  /** Kept in the contract for compatibility; the "leftover" type no longer exists (RF-ALI-CARDAPIO-010), so it is ignored. */
  readonly leftoverOf?: { readonly date: string; readonly meal: Meal } | null;
}

export interface MenuRef {
  readonly familyId: string;
  readonly menuId: string;
}

export interface DismissMenuWarningsBody extends MenuRef {
  readonly warnings: ReadonlyArray<string>;
}

export interface DuplicateMealBody extends MenuRef {
  readonly from: { readonly date: string; readonly meal: Meal };
  readonly to: ReadonlyArray<{ readonly date: string; readonly meal: Meal }>;
}

export interface DuplicateWeeklyMenuBody {
  readonly familyId: string;
  readonly sourceWeekStart: string;
  readonly targetWeekStart: string;
  readonly replaceExisting?: boolean;
}

export interface ClearMenuDayBody extends MenuRef {
  readonly date: string;
}

export const putMenu = (menu: WeeklyMenu, expectedVersion: number): Put => ({
  record: { familyId: menu.familyId, kind: 'menu', id: menu.weekStart, version: menu.version, data: packed(menu) },
  expectedVersion,
});

const menuEvent = (type: string, input: { eventId: string; menu: WeeklyMenu; now: Date; data: Readonly<Record<string, unknown>> }): DomainEvent =>
  event(type, {
    eventId: input.eventId,
    kind: 'menu',
    aggregateId: input.menu.menuId,
    familyId: input.menu.familyId,
    now: input.now,
    data: { menuId: input.menu.menuId, weekStart: input.menu.weekStart, ...input.data },
  });

const coverageOk = (menu: WeeklyMenu) => !menu.warnings.some((w) => w.startsWith('coverage:'));

/**
 * Active members of the family with their current target, daily foods and restrictions (RN-ALI-CARDAPIO-004, -016,
 * RN-ALI-RESTRICAO-004). A daily food the family deleted no longer counts.
 */
export const loadMembers = async (deps: MenuDeps, familyId: string): Promise<MenuMember[]> => {
  const directory = (await deps.directory.get(familyId)) as FamilyDirectory;
  const loadFood = foodLoader(deps);
  const active = directory.members.filter((m) => m.status === 'active');
  return Promise.all(
    active.map(async (m) => {
      const [targets, restrictions, daily] = await Promise.all([
        deps.store.get<MemberTargets>(familyId, 'targets', m.memberId),
        deps.store.get<MemberRestrictions>(familyId, 'restrictions', m.memberId),
        deps.store.get<MemberDailyFoods>(familyId, 'dailyfoods', m.memberId),
      ]);
      const dailyFoods = await Promise.all(
        (daily?.data.items ?? []).map(async (item) => {
          const food = await loadFood(familyId, item.foodId);
          return food ? [{ ...item, values: dailyFoodValues(item, food) }] : [];
        }),
      );
      const r = restrictions?.data;
      return {
        memberId: m.memberId,
        targets: targets?.data.targets ?? null,
        dailyFoods: dailyFoods.flat(),
        restrictions: r ? { excludedAllergens: r.excludedAllergens, diet: r.diet } : undefined,
      };
    }),
  );
};

/** The food as a dish of one serving, while it is marked for some meal. */
const markedDish = async (deps: MenuDeps, familyId: string, { foodId, meals }: FoodMenuMeals, locale: Locale | undefined): Promise<Dish[]> => {
  const food = meals.length > 0 ? await foodLoader(deps)(familyId, foodId) : null;
  return food ? [dishOfFood(named(food, locale), meals)] : [];
};

/**
 * What the family can plan with: its recipes and the foods marked for at least one meal, as dishes of one serving, base
 * foods named in `locale` (RF-ALI-ALIMENTO-019).
 */
export const loadDishes = async (deps: MenuDeps, familyId: string, locale: Locale | undefined): Promise<Dish[]> => {
  const markedFoods = async () => {
    const marked = await deps.store.list<FoodMenuMeals>(familyId, 'foodmeals');
    return (await Promise.all(marked.map(({ data }) => markedDish(deps, familyId, data, locale)))).flat();
  };
  const [recipes, marked, foods] = await Promise.all([listRecipes(deps.store, familyId), markedFoods(), familyFoods(deps, familyId)]);
  return [...recipes.map((r): Dish => r.data), ...marked].map((dish) => withOpenComposites(dish, foods));
};

/** RN-ALI-CARDAPIO-027: any food or recipe someone may pick, marked for a meal or not. `dishes` are the family's (`loadDishes`). */
export const itemFinder = async (deps: MenuDeps, familyId: string, picks: ReadonlyArray<PickedItem>, locale: Locale | undefined, dishes?: ReadonlyArray<Dish>): Promise<FindItem> => {
  if (picks.length === 0) return () => undefined;
  const foods = await familyFoods(deps, familyId);
  const load = async ({ itemKind, itemId }: PickedItem): Promise<Dish | undefined> => {
    const known = dishes?.find((d) => d.recipeId === itemId && !d.food === (itemKind === 'recipe'));
    if (known) return known;
    if (itemKind === 'recipe') return dishes ? undefined : (await deps.store.get<Recipe>(familyId, 'recipe', itemId))?.data;
    const food = foods.get(itemId) ?? (await deps.baseCatalog.get(itemId));
    return food && !('active' in food && !food.active) ? dishOfFood(named(food, locale), []) : undefined;
  };
  const distinct = [...new Map(picks.map((p) => [`${p.itemKind}#${p.itemId}`, p])).entries()];
  const found = new Map(
    await Promise.all(
      distinct.map(async ([key, pick]) => {
        const dish = await load(pick);
        return [key, dish && withOpenComposites(dish, foods)] as const;
      }),
    ),
  );
  return ({ itemKind, itemId }) => found.get(`${itemKind}#${itemId}`);
};

/**
 * The items a meal should have. One that the meal already has stays as it was copied, so a change to another item does not
 * change it; a food, from any meal of the menu (RF-ALI-ALIMENTO-019). Without a measure, it is the default one of the food
 * and not that of the copy; the copy's only when the food left the catalog.
 */
export const plateItems = async (deps: MenuDeps, familyId: string, menu: WeeklyMenu, slot: { readonly date: string; readonly meal: Meal }, picks: ReadonlyArray<PickedItem>, locale: Locale | undefined): Promise<PlateItem[]> => {
  const copies = menu.meals.flatMap((m) => (m.items ?? [m]).map(({ recipe }) => ({ recipe, here: m.date === slot.date && m.meal === slot.meal })));
  const copyOf = ({ itemKind, itemId }: PickedItem) => {
    const same = copies.filter(({ recipe, here }) => recipe.recipeId === itemId && !recipe.food === (itemKind === 'recipe') && (here || recipe.food));
    return (same.find((c) => c.here) ?? same[0])?.recipe;
  };
  const isEnough = (pick: PickedItem) => {
    const copy = copyOf(pick);
    return copy !== undefined && (!copy.food || (pick.measureId !== undefined && hasMeasure(copy.food, pick.measureId)));
  };
  const find = await itemFinder(deps, familyId, picks.filter((p) => !isEnough(p)), locale);
  return picks.map((pick) => {
    const dish = find(pick);
    if (dish && (dish.ingredients.length === 0 || dish.servings < 1)) throw new DomainError('recipe-not-eligible', 'The recipe has no ingredient or serving.');
    const copy = copyOf(pick);
    const measureId = pick.measureId ?? dish?.food?.measureId;
    // The copy may be from before the food got this measure.
    const recipe = copy && (!dish || !copy.food || hasMeasure(copy.food, measureId!)) ? copy : dish && snapshotOf(dish);
    if (!recipe) throw new NotFoundError('Recipe or food not found in the family.', 'recipe-not-found');
    return picked(recipe, pick.quantity, measureId);
  });
};

/**
 * The dish for a meal of the menu: a recipe of the family or a food marked for it. A food already in this menu is kept as
 * it was copied (RF-ALI-ALIMENTO-019); when it is an item of a plate, in the serving of the food and not in what was picked there.
 */
export const dishFor = async (deps: MenuDeps, familyId: string, menu: WeeklyMenu, recipeId: string, locale: Locale | undefined): Promise<RecipeSnapshot> => {
  const planned = menu.meals.find((m) => m.recipe.food && m.recipe.recipeId === recipeId)?.recipe;
  if (planned) return planned;
  const onPlate = menu.meals.flatMap((m) => m.items ?? []).find((i) => i.recipe.food && i.recipe.recipeId === recipeId)?.recipe;
  if (onPlate) {
    // Alone, the dish is stored as it is, so it needs the measures that the copy of a plate leaves out.
    const alone = (recipe: RecipeSnapshot): RecipeSnapshot => ({ ...recipe, food: wholeFood(recipe.food!) });
    const pick: PickedItem = { itemKind: 'food', itemId: recipeId, quantity: 1 };
    const current = (await itemFinder(deps, familyId, [pick], locale))(pick);
    if (!current?.food) return alone(onPlate);
    const { measureId, quantity } = current.food;
    return hasMeasure(onPlate.food!, measureId) ? alone(picked(onPlate, quantity, measureId).recipe) : snapshotOf(current);
  }
  const recipe = await deps.store.get<Recipe>(familyId, 'recipe', recipeId);
  const marked = recipe ? undefined : await deps.store.get<FoodMenuMeals>(familyId, 'foodmeals', recipeId);
  const dish = recipe?.data ?? (marked ? (await markedDish(deps, familyId, marked.data, locale))[0] : undefined);
  if (!dish) throw new NotFoundError('Recipe not found in the family.', 'recipe-not-found');
  return snapshotOf(withOpenComposites(dish, await familyFoods(deps, familyId)));
};

export function menuCommands(deps: MenuDeps) {
  const nextId = () => deps.ids.next();
  const now = () => deps.clock.now();
  const today = (env: CommandEnvelope) => localDateOf(now(), env.timeZone);

  const shopping = shoppingList(deps);

  const findMenu = async (ref: MenuRef): Promise<StoredRecord<WeeklyMenu>> => {
    const found = (await listMenus(deps.store, ref.familyId)).find((r) => r.data.menuId === ref.menuId);
    if (!found) throw new NotFoundError('Menu not found in the family.', 'menu-not-found');
    return found;
  };

  /** RN-ALI-CARDAPIO-001/-002: one menu per week; replacing needs the flag the client sends after the confirmation. */
  const existingFor = async (familyId: string, weekStart: string, replace: boolean | undefined) => {
    const current = await weekOf(deps.store, familyId, weekStart);
    if (current.menu && !replace) throw new ConflictError('The week already has a menu; confirm to replace it.', 'menu-exists');
    return current;
  };

  const changeMenu = (env: CommandEnvelope, ref: MenuRef, change: (menu: WeeklyMenu, members: MenuMember[], by: string, at: Date) => Promise<{ menu: WeeklyMenu; changed: ReadonlyArray<{ date: string; meal: Meal }> }>) =>
    run(deps, env, async () => {
      const member = await adultMember(deps, env.actor, ref.familyId);
      const stored = await findMenu(ref);
      assertNotPast(stored.data.weekStart, today(env));
      const members = await loadMembers(deps, ref.familyId);
      const { menu, changed } = await change(stored.data, members, member.memberId, now());
      return {
        // RN-ALI-COMPRAS-007: the shopping list follows an approved menu; a draft does not touch it.
        puts: [putMenu(menu, stored.version), ...(menu.status === 'approved' ? [await shopping.withMenu(env, menu)] : [])],
        events: [menuEvent('WeeklyMenuUpdated', { eventId: nextId(), menu, now: now(), data: { changed: changed.map((c) => ({ date: c.date, meal: c.meal })) } })],
        aggregateId: menu.menuId,
      };
    });

  const loadFood = foodLoader(deps);

  /** Category of each food of the dishes: the family's copy, else the base item (for `exclude_category`). */
  const categoriesOf = async (familyId: string, recipes: ReadonlyArray<Dish>) => {
    const ids = [...new Set(recipes.flatMap((r) => foodIdsOf(r)))];
    const found = await Promise.all(
      ids.map(async (foodId) => [foodId, (await loadFood(familyId, foodId))?.category ?? null] as const),
    );
    return new Map(found);
  };

  return {
    /** CMD-GenerateWeeklyMenu (RF-ALI-CARDAPIO-002, -006, -009; RF-ALI-RESTRICAO-004; RF-ALI-ALIMENTO-019). */
    generateWeeklyMenu: (env: CommandEnvelope, body: GenerateWeeklyMenuBody): Promise<CommandOutput> =>
      run(deps, env, async () => {
        const member = await adultMember(deps, env.actor, body.familyId);
        const weekStart = checkWeekStart(body.weekStart);
        assertNotPast(weekStart, today(env));
        const current = await existingFor(body.familyId, weekStart, body.replaceExisting);
        const [dishes, members] = await Promise.all([loadDishes(deps, body.familyId, body.locale), loadMembers(deps, body.familyId)]);
        const choices = body.plan?.choices ?? [];
        const constraints = body.options?.constraints ?? [];
        const findItem = await itemFinder(deps, body.familyId, choices.flatMap((c) => c.items ?? []), body.locale, dishes);
        const chosen = chosenDishes(choices, dishes, weekStart, { findItem, locale: body.locale });
        const categories = constraints.some((c) => c.type === 'exclude_category') ? await categoriesOf(body.familyId, dishes) : new Map<string, string | null>();
        const menu = newMenu({
          familyId: body.familyId,
          menuId: nextId(),
          weekStart,
          recipes: dishes,
          members,
          includeLateSnack: plansLateSnack(body.options?.includeLateSnack, choices, current.menu?.includeLateSnack),
          constraints,
          categoryOf: (foodId) => categories.get(foodId) ?? null,
          ...(body.plan ? { plan: { chosen, missing: body.plan.missing, past: { before: today(env), meals: current.menu?.meals ?? [] } } } : {}),
          createdBy: member.memberId,
          now: now(),
          previousVersion: current.version,
        });
        return {
          puts: [putMenu(menu, current.version)],
          events: [menuEvent('WeeklyMenuGenerated', { eventId: nextId(), menu, now: now(), data: { replaced: Boolean(current.menu), mealCount: menu.meals.length } })],
          aggregateId: menu.menuId,
          result: { menuId: menu.menuId, coverageOk: coverageOk(menu), warnings: menu.warnings },
        };
      }),

    /** CMD-UpdateMenuMeal (RF-ALI-CARDAPIO-004, RF-ALI-CARDAPIO-005 C02). */
    updateMenuMeal: (env: CommandEnvelope, body: UpdateMenuMealBody): Promise<CommandOutput> =>
      changeMenu(env, body, async (menu, members, by, at) => {
        const items = body.items ? await plateItems(deps, body.familyId, menu, body, body.items, body.locale) : undefined;
        const recipe = body.recipeId && !items ? await dishFor(deps, body.familyId, menu, body.recipeId, body.locale) : undefined;
        const input = {
          date: body.date,
          meal: body.meal,
          ...(recipe ? { recipe } : {}),
          ...(items ? { items, locale: body.locale } : {}),
          ...(body.itemAmounts?.length ? { itemAmounts: body.itemAmounts } : {}),
          ...(body.servings?.length ? { servings: body.servings } : {}),
          ...(body.ingredientAmounts?.length ? { ingredientAmounts: body.ingredientAmounts } : {}),
          ...(body.recalculate?.length ? { recalculate: body.recalculate } : {}),
        };
        return { menu: updateMeal(menu, input, members, by, at), changed: [{ date: body.date, meal: body.meal }] };
      }),

    /** CMD-DuplicateMeal (RF-ALI-CARDAPIO-010). */
    duplicateMeal: (env: CommandEnvelope, body: DuplicateMealBody): Promise<CommandOutput> =>
      changeMenu(env, body, async (menu, members, by, at) => ({ menu: duplicateMeal(menu, body.from, body.to, members, by, at), changed: body.to })),

    /** CMD-ClearMenuDay (RF-ALI-CARDAPIO-019). */
    clearMenuDay: (env: CommandEnvelope, body: ClearMenuDayBody): Promise<CommandOutput> =>
      changeMenu(env, body, async (current, members, by, at) => {
        const { menu, cleared } = clearDay(current, body.date, members, by, at);
        return { menu, changed: cleared };
      }),

    /** CMD-DiscardWeeklyMenu (RF-ALI-CARDAPIO-020): there is no undo, so the client asks first. */
    discardWeeklyMenu: (env: CommandEnvelope, body: MenuRef): Promise<CommandOutput> =>
      run(deps, env, async () => {
        const member = await adultMember(deps, env.actor, body.familyId);
        const { data: menu, version } = await findMenu(body);
        assertNotPast(menu.weekStart, today(env));
        const left = discard(menu, member.memberId, now());
        const list = await shopping.withoutMenu(env, menu);
        return {
          puts: [{ record: { familyId: menu.familyId, kind: 'menu', id: menu.weekStart, version: left.version, data: left }, expectedVersion: version }, ...(list ? [list] : [])],
          events: [menuEvent('WeeklyMenuDiscarded', { eventId: nextId(), menu, now: now(), data: {} })],
          aggregateId: menu.menuId,
        };
      }),

    /**
     * CMD-DismissMenuSetupGuide (RF-ALI-CARDAPIO-013 C06, RN-ALI-CARDAPIO-014): hides the menu's first-use guide only
     * for the member who dismissed it, on all of his devices. Dismissing again changes nothing.
     */
    dismissMenuSetupGuide: (env: CommandEnvelope, body: { readonly familyId: string }): Promise<CommandOutput> =>
      run(deps, env, async () => {
        const member = await adultMember(deps, env.actor, body.familyId);
        const id = `${member.memberId}#menu`;
        const current = await deps.store.get<{ dismissedAt: string }>(body.familyId, 'guide', id);
        if (current) return { events: [], aggregateId: member.memberId };
        const at = now();
        return {
          puts: [{ record: { familyId: body.familyId, kind: 'guide', id, version: 1, data: { memberId: member.memberId, guide: 'menu', dismissedAt: at.toISOString() } }, expectedVersion: 0 }],
          events: [event('MenuSetupGuideDismissed', { eventId: nextId(), kind: 'guide', aggregateId: id, familyId: body.familyId, now: at, data: { memberId: member.memberId } })],
          aggregateId: member.memberId,
        };
      }),

    /**
     * CMD-DismissMenuWarnings (RF-ALI-CARDAPIO-009 C05, RN-ALI-CARDAPIO-015): hides warnings of a menu only for the member
     * who dismissed them. The record names the version of the menu, so any change to it brings back the ones that still
     * apply. Codes the menu no longer has are ignored, and dismissing again changes nothing.
     */
    dismissMenuWarnings: (env: CommandEnvelope, body: DismissMenuWarningsBody): Promise<CommandOutput> =>
      run(deps, env, async () => {
        const member = await selfMember(deps, env.actor, body.familyId);
        const { data: menu } = await findMenu(body);
        const id = `${member.memberId}#${menu.weekStart}`;
        const current = await deps.store.get<DismissedMenuWarnings>(body.familyId, 'menuwarnings', id);
        const same = current?.data.menuId === menu.menuId && current.data.menuVersion === menu.version;
        const before = same ? current.data.warnings : [];
        const added = body.warnings.filter((w) => menu.warnings.includes(w) && seesWarning(member, w) && !before.includes(w));
        if (added.length === 0) return { events: [], aggregateId: menu.menuId };
        const at = now();
        const data: DismissedMenuWarnings = {
          memberId: member.memberId,
          weekStart: menu.weekStart,
          menuId: menu.menuId,
          menuVersion: menu.version,
          warnings: [...before, ...added],
          dismissedAt: at.toISOString(),
        };
        const version = (current?.version ?? 0) + 1;
        return {
          puts: [{ record: { familyId: body.familyId, kind: 'menuwarnings', id, version, data }, expectedVersion: current?.version ?? 0 }],
          events: [event('MenuWarningsDismissed', { eventId: nextId(), kind: 'menuwarnings', aggregateId: id, familyId: body.familyId, now: at, data: { memberId: member.memberId, weekStart: menu.weekStart } })],
          aggregateId: menu.menuId,
        };
      }),

    /** CMD-ApproveWeeklyMenu (RF-ALI-CARDAPIO-005). */
    approveWeeklyMenu: (env: CommandEnvelope, body: MenuRef): Promise<CommandOutput> =>
      run(deps, env, async () => {
        const member = await adultMember(deps, env.actor, body.familyId);
        const stored = await findMenu(body);
        assertNotPast(stored.data.weekStart, today(env));
        const menu = approve(stored.data, await loadMembers(deps, body.familyId), member.memberId, now());
        return {
          // RN-ALI-COMPRAS-003: approving fills the shopping list, in the same transaction.
          puts: [putMenu(menu, stored.version), await shopping.withMenu(env, menu)],
          events: [menuEvent('WeeklyMenuApproved', { eventId: nextId(), menu, now: now(), data: {} })],
          aggregateId: menu.menuId,
          };
      }),

    /** CMD-DuplicateWeeklyMenu (RF-ALI-CARDAPIO-012). */
    duplicateWeeklyMenu: (env: CommandEnvelope, body: DuplicateWeeklyMenuBody): Promise<CommandOutput> =>
      run(deps, env, async () => {
        const member = await adultMember(deps, env.actor, body.familyId);
        const sourceWeek = checkWeekStart(body.sourceWeekStart);
        const targetWeek = checkWeekStart(body.targetWeekStart);
        assertNotPast(targetWeek, today(env));
        if (sourceWeek === targetWeek) throw new DomainError('same-week', 'Choose another week as the destination.');
        const { menu: source } = await weekOf(deps.store, body.familyId, sourceWeek);
        if (!source) throw new NotFoundError('Menu not found in the family.', 'menu-not-found');
        const current = await existingFor(body.familyId, targetWeek, body.replaceExisting);
        const menu = copyOfWeek(source, {
          familyId: body.familyId,
          menuId: nextId(),
          weekStart: targetWeek,
          members: await loadMembers(deps, body.familyId),
          createdBy: member.memberId,
          now: now(),
          previousVersion: current.version,
        });
        return {
          puts: [putMenu(menu, current.version)],
          events: [menuEvent('WeeklyMenuGenerated', { eventId: nextId(), menu, now: now(), data: { replaced: Boolean(current.menu), mealCount: menu.meals.length } })],
          aggregateId: menu.menuId,
          };
      }),
  };
}

export type MenuCommands = ReturnType<typeof menuCommands>;
