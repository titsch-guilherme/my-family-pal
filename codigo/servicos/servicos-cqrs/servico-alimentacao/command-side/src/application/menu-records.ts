// The menus of the family in the write model. The record of a week whose menu was discarded stays there without the menu
// (RN-ALI-CARDAPIO-025), so whoever wants a menu reads it here.
import { DomainError } from '@mfp/service-kit/errors';
import type { RecipeSnapshot } from '../domain/diary.ts';
import type { DiscardedMenu, MenuMeal, WeeklyMenu } from '../domain/menu.ts';
import type { StoredRecord, WriteStore } from '../ports/write-store.ts';

type MenuRecord = StoredRecord<WeeklyMenu | DiscardedMenu>;

/** What the menu may take, in bytes: a DynamoDB item has at most 400 KB, and the envelope and the attribute names count too. */
const MENU_BYTES_MAX = 380_000;

/** The items of a stored menu say where their dish is in `dishes`, so one that repeats in the week is kept once (ADR-0096 §5). */
interface PackedDishes {
  readonly dishes?: ReadonlyArray<RecipeSnapshot>;
}

/** The menu as it is stored. One without items, or read by a version from before them, stays as it always was. */
export const packed = (menu: WeeklyMenu): WeeklyMenu => {
  const dishes = new Map<string, { readonly at: number; readonly recipe: RecipeSnapshot }>();
  const placeOf = (recipe: RecipeSnapshot): number => {
    const key = JSON.stringify(recipe);
    if (!dishes.has(key)) dishes.set(key, { at: dishes.size, recipe });
    return dishes.get(key)!.at;
  };
  const meals = menu.meals.map((m) => (m.items ? { ...m, items: m.items.map(({ recipe, ...item }) => ({ ...item, dish: placeOf(recipe) })) } : m));
  const stored = dishes.size === 0 ? menu : ({ ...menu, meals, dishes: [...dishes.values()].map((d) => d.recipe) } as unknown as WeeklyMenu);
  if (Buffer.byteLength(JSON.stringify(stored)) > MENU_BYTES_MAX) throw new DomainError('menu-too-large', 'The menu of this week is too large to save; take some items out of it.', 422);
  return stored;
};

/** The menu as the domain knows it, with the dish in each item. */
export const unpacked = <T extends WeeklyMenu | DiscardedMenu>(stored: T): T => {
  const { dishes, ...menu } = stored as T & PackedDishes;
  if (!dishes) return stored;
  const meals = (menu as unknown as WeeklyMenu).meals.map((m): MenuMeal => (m.items ? { ...m, items: (m.items as unknown as ReadonlyArray<{ dish: number }>).map(({ dish, ...item }) => ({ ...item, recipe: dishes[dish]! })) as unknown as NonNullable<MenuMeal['items']> } : m));
  return { ...menu, meals } as unknown as T;
};

const isMenu = (record: MenuRecord): record is StoredRecord<WeeklyMenu> => record.data.status !== 'discarded';

/** The menu of a week, and the version its record is at: 0 when the week never had one. */
export const weekOf = async (store: WriteStore, familyId: string, weekStart: string): Promise<{ readonly menu: WeeklyMenu | undefined; readonly version: number }> => {
  const record = await store.get<WeeklyMenu | DiscardedMenu>(familyId, 'menu', weekStart);
  return { menu: record && isMenu(record) ? unpacked(record.data) : undefined, version: record?.version ?? 0 };
};

export const listMenus = async (store: WriteStore, familyId: string): Promise<ReadonlyArray<StoredRecord<WeeklyMenu>>> => (await store.list<WeeklyMenu | DiscardedMenu>(familyId, 'menu')).filter(isMenu).map((r) => ({ ...r, data: unpacked(r.data) }));
