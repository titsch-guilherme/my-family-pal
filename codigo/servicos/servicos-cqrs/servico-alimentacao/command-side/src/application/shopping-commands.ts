// Commands of the family's shopping list (capability lista-de-compras; contracts CMD-PrepareShoppingList,
// -AddShoppingItems, -UpdateShoppingItem, -SetShoppingItemsChecked, -RemoveShoppingItem, -ClearCheckedShoppingItems,
// -RestoreShoppingItems). Any member with an account changes it (RN-ALI-COMPRAS-013). One record per family, read again
// and retried when someone else changed it meanwhile, so each change counts per item (RN-ALI-COMPRAS-014).

import type { CommandOutput } from '@mfp/service-kit';
import { event } from '../domain/events.ts';
import type { FamilyFood } from '../domain/food.ts';
import { localDateOf } from '../domain/local-date.ts';
import { snapshotOf, withOpenComposites, type MenuMeal, type WeeklyMenu } from '../domain/menu.ts';
import type { Recipe } from '../domain/recipe.ts';
import {
  LIST_ID,
  addItems,
  addNewFoods,
  clearChecked,
  editItem,
  emptyList,
  moveItem,
  newFoods,
  placeMenu,
  removeItem,
  restoreItems,
  setChecked,
  settle,
  weekEnded,
  type ShoppingList,
} from '../domain/shopping.ts';
import type { Put, StoredRecord } from '../ports/write-store.ts';
import { listMenus } from './menu-records.ts';
import type { RecipeDeps } from './recipe-commands.ts';
import { selfMember, run, type CommandEnvelope } from './run.ts';

export interface ShoppingListRef {
  readonly familyId: string;
}
export interface AddShoppingItemsBody extends ShoppingListRef {
  readonly texts: ReadonlyArray<string>;
}
export interface UpdateShoppingItemBody extends ShoppingListRef {
  readonly itemId: string;
  readonly text?: string;
  readonly beforeItemId?: string | null;
}
export interface SetShoppingItemsCheckedBody extends ShoppingListRef {
  readonly itemIds: ReadonlyArray<string>;
  readonly checked: boolean;
}
export interface RemoveShoppingItemBody extends ShoppingListRef {
  readonly itemId: string;
}
export interface RestoreShoppingItemsBody extends ShoppingListRef {
  readonly itemIds: ReadonlyArray<string>;
}

type Change = 'prepared' | 'added' | 'updated' | 'checked' | 'unchecked' | 'removed' | 'cleared' | 'restored';

/** The family's copy of a food, else the base item, also one deactivated after the family started to use it. */
export const foodLoader = (deps: RecipeDeps) => async (familyId: string, foodId: string) =>
  (await deps.store.get<FamilyFood>(familyId, 'food', foodId))?.data ?? (await deps.baseCatalog.get(foodId));

/** The family's own foods by id, for the composite ones of a dish (`withOpenComposites`). */
export const familyFoods = async (deps: RecipeDeps, familyId: string): Promise<ReadonlyMap<string, FamilyFood>> =>
  new Map((await deps.store.list<FamilyFood>(familyId, 'food')).map((r) => [r.id, r.data]));

/** Reads and saves the list, for its own commands and for the menu's, which change it in the same transaction. */
export function shoppingList(deps: RecipeDeps) {
  const loadFood = foodLoader(deps);
  const now = () => deps.clock.now();

  /** A menu from before the list has no ingredients in its meals: the family's current recipes give them. */
  const withIngredients = async (menu: WeeklyMenu): Promise<WeeklyMenu> => {
    const missing = (m: MenuMeal) => !m.items && !m.recipe.food && !m.recipe.ingredientsPerServing;
    const ids = [...new Set(menu.meals.filter(missing).map((m) => m.recipe.recipeId))];
    if (ids.length === 0) return menu;
    const [foods, found] = await Promise.all([familyFoods(deps, menu.familyId), Promise.all(ids.map((id) => deps.store.get<Recipe>(menu.familyId, 'recipe', id)))]);
    const recipes = new Map(found.flatMap((r) => (r ? [[r.id, snapshotOf(withOpenComposites(r.data, foods)).ingredientsPerServing] as const] : [])));
    return { ...menu, meals: menu.meals.map((m) => (missing(m) ? { ...m, recipe: { ...m.recipe, ingredientsPerServing: recipes.get(m.recipe.recipeId) ?? [] } } : m)) };
  };

  /** Gives the new foods their place, by category (RN-ALI-COMPRAS-011). */
  const complete = async (list: ShoppingList): Promise<ShoppingList> => {
    const foods = await Promise.all(newFoods(list).map(async ({ foodId }) => [foodId, (await loadFood(list.familyId, foodId))?.category] as const));
    const categories = new Map(foods);
    return addNewFoods(list, (foodId) => categories.get(foodId), () => deps.ids.next());
  };

  const read = (familyId: string): Promise<StoredRecord<ShoppingList> | undefined> => deps.store.get<ShoppingList>(familyId, 'shopping', LIST_ID);

  /**
   * The list as of today. On the first use it is made from the menus already approved, counting from today on
   * (RN-ALI-COMPRAS-003).
   */
  const open = async (env: CommandEnvelope, familyId: string, stored: StoredRecord<ShoppingList> | undefined, except?: string): Promise<ShoppingList> => {
    const today = localDateOf(now(), env.timeZone);
    if (stored) return settle(stored.data, today, now());
    const menus = (await listMenus(deps.store, familyId)).map((r) => r.data);
    const current = menus.filter((m) => m.status === 'approved' && m.weekStart !== except && !weekEnded(m.weekStart, today));
    const filled = await Promise.all(current.map(withIngredients));
    return complete(filled.reduce((list, menu) => placeMenu(list, menu, today), emptyList(familyId, now())));
  };

  const put = (list: ShoppingList, stored: StoredRecord<ShoppingList> | undefined): Put => {
    const version = (stored?.version ?? 0) + 1;
    return {
      record: { familyId: list.familyId, kind: 'shopping', id: LIST_ID, version, data: { ...list, updatedAt: now().toISOString(), version } },
      expectedVersion: stored?.version ?? 0,
    };
  };

  return {
    read,
    open,
    put,
    /** The list after a change of an approved menu (RF-ALI-COMPRAS-002, -003). */
    withMenu: async (env: CommandEnvelope, menu: WeeklyMenu): Promise<Put> => {
      const stored = await read(menu.familyId);
      const [list, filled] = await Promise.all([open(env, menu.familyId, stored, menu.weekStart), withIngredients(menu)]);
      return put(await complete(placeMenu(list, filled, localDateOf(now(), env.timeZone))), stored);
    },
    /**
     * The list after a menu is discarded (RN-ALI-CARDAPIO-025): the week asks for nothing more, and what was bought stays.
     * A week the list never had needs no change, as with a menu that was never approved.
     */
    withoutMenu: async (env: CommandEnvelope, { familyId, weekStart }: Pick<WeeklyMenu, 'familyId' | 'weekStart'>): Promise<Put | undefined> => {
      const stored = await read(familyId);
      if (!stored?.data.weeks[weekStart]) return undefined;
      return put(placeMenu(await open(env, familyId, stored), { weekStart, meals: [] }, localDateOf(now(), env.timeZone)), stored);
    },
  };
}

export function shoppingCommands(deps: RecipeDeps) {
  const shopping = shoppingList(deps);

  const change = (env: CommandEnvelope, familyId: string, kind: Change, decide: (list: ShoppingList, at: Date) => ShoppingList | { readonly list: ShoppingList; readonly itemIds: string[] }): Promise<CommandOutput> =>
    run(deps, env, async () => {
      await selfMember(deps, env.actor, familyId);
      const stored = await shopping.read(familyId);
      const at = deps.clock.now();
      const decided = decide(await shopping.open(env, familyId, stored), at);
      const { list, itemIds } = 'list' in decided ? decided : { list: decided, itemIds: undefined };
      return {
        puts: [shopping.put(list, stored)],
        events: [event('ShoppingListUpdated', { eventId: deps.ids.next(), kind: 'shopping', aggregateId: LIST_ID, familyId, now: at, data: { change: kind } })],
        aggregateId: LIST_ID,
        ...(itemIds ? { result: { itemIds } } : {}),
      };
    });

  return {
    /** CMD-PrepareShoppingList (RF-ALI-COMPRAS-001, -002): first use; with a list already there, nothing changes. */
    prepareShoppingList: async (env: CommandEnvelope, body: ShoppingListRef): Promise<CommandOutput> =>
      run(deps, env, async () => {
        await selfMember(deps, env.actor, body.familyId);
        if (await shopping.read(body.familyId)) return { events: [], aggregateId: LIST_ID };
        return {
          puts: [shopping.put(await shopping.open(env, body.familyId, undefined), undefined)],
          events: [event('ShoppingListUpdated', { eventId: deps.ids.next(), kind: 'shopping', aggregateId: LIST_ID, familyId: body.familyId, now: deps.clock.now(), data: { change: 'prepared' } })],
          aggregateId: LIST_ID,
        };
      }),

    /** CMD-AddShoppingItems (RF-ALI-COMPRAS-004). */
    addShoppingItems: (env: CommandEnvelope, body: AddShoppingItemsBody) => change(env, body.familyId, 'added', (list) => addItems(list, body.texts, () => deps.ids.next())),

    /** CMD-UpdateShoppingItem (RF-ALI-COMPRAS-004, -006): the text, the place, or both. */
    updateShoppingItem: (env: CommandEnvelope, body: UpdateShoppingItemBody) =>
      change(env, body.familyId, 'updated', (list) => {
        const edited = body.text === undefined ? list : editItem(list, body.itemId, body.text);
        return body.beforeItemId === undefined ? edited : moveItem(edited, body.itemId, body.beforeItemId);
      }),

    /** CMD-SetShoppingItemsChecked (RF-ALI-COMPRAS-005). */
    setShoppingItemsChecked: (env: CommandEnvelope, body: SetShoppingItemsCheckedBody) =>
      change(env, body.familyId, body.checked ? 'checked' : 'unchecked', (list, at) => setChecked(list, body.itemIds, body.checked, at)),

    /** CMD-RemoveShoppingItem (RF-ALI-COMPRAS-004 C05). */
    removeShoppingItem: (env: CommandEnvelope, body: RemoveShoppingItemBody) => change(env, body.familyId, 'removed', (list, at) => removeItem(list, body.itemId, at)),

    /** CMD-ClearCheckedShoppingItems (RF-ALI-COMPRAS-007). */
    clearCheckedShoppingItems: (env: CommandEnvelope, body: ShoppingListRef) => change(env, body.familyId, 'cleared', (list, at) => clearChecked(list, at)),

    /** CMD-RestoreShoppingItems (RF-ALI-COMPRAS-004 C05, -007 C01): "Desfazer". */
    restoreShoppingItems: (env: CommandEnvelope, body: RestoreShoppingItemsBody) => change(env, body.familyId, 'restored', (list) => restoreItems(list, body.itemIds)),
  };
}

export type ShoppingCommands = ReturnType<typeof shoppingCommands>;
