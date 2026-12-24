// The family's shopping list as the screen sees it (capability lista-de-compras; QRY-GetShoppingList). Pure: the shape
// and what each change does to it, so the screen shows the change before the service answers.

export interface ShoppingAmount {
  /** In g or mL, unrounded: rounding is only for display (RN-ALI-COMPRAS-006). */
  readonly value: number;
  readonly unit: 'g' | 'mL';
  /** The measure of the food itself every recipe uses ("2 grandes"). */
  readonly measure?: { readonly quantity: number; readonly measureId: string; readonly measureName: string } | undefined;
}

export type ShoppingItem = { readonly itemId: string; readonly checkedAt?: string | undefined } & (
  | { readonly kind: 'written'; readonly text: string }
  | { readonly kind: 'menu'; readonly food: { readonly foodId: string; readonly name: string }; readonly amount: ShoppingAmount }
);

export interface ShoppingList {
  /** `false` until the family's list exists: opening it asks the service to prepare it (RN-ALI-COMPRAS-003). */
  readonly ready: boolean;
  readonly toBuy: ReadonlyArray<ShoppingItem>;
  readonly checked: ReadonlyArray<ShoppingItem>;
}

/** Most items to buy (RN-ALI-COMPRAS-016) and characters of a written item (RN-ALI-COMPRAS-002). */
export const MAX_TO_BUY = 300;
export const MAX_TEXT = 120;

export const itemName = (item: ShoppingItem): string => (item.kind === 'written' ? item.text : item.food.name);

export const withAdded = (list: ShoppingList, items: ReadonlyArray<ShoppingItem>): ShoppingList => ({ ...list, toBuy: [...list.toBuy, ...items] });

/** The text of the person: an item of the menu becomes a written one in the same place (RN-ALI-COMPRAS-008). */
export const withText = (list: ShoppingList, itemId: string, text: string): ShoppingList => ({
  ...list,
  toBuy: list.toBuy.map((i) => (i.itemId === itemId ? { itemId, kind: 'written', text } : i)),
});

/** Bought goes to the top of `checked`, unchecked to the end of `toBuy` (RN-ALI-COMPRAS-010). */
export function withChecked(list: ShoppingList, itemId: string, checked: boolean, at: string): ShoppingList {
  const item = (checked ? list.toBuy : list.checked).find((i) => i.itemId === itemId);
  if (!item) return list;
  const { toBuy, checked: bought } = without(list, itemId);
  return checked ? { ...list, toBuy, checked: [{ ...item, checkedAt: at }, ...bought] } : { ...list, toBuy: [...toBuy, { ...item, checkedAt: undefined }], checked: bought };
}

export const without = (list: ShoppingList, itemId: string): ShoppingList => ({
  ...list,
  toBuy: list.toBuy.filter((i) => i.itemId !== itemId),
  checked: list.checked.filter((i) => i.itemId !== itemId),
});

/** Moves an item to buy before another one, or to the end with `null` (RN-ALI-COMPRAS-011). */
export function withMoved(list: ShoppingList, itemId: string, beforeItemId: string | null): ShoppingList {
  const item = list.toBuy.find((i) => i.itemId === itemId);
  if (!item) return list;
  const rest = list.toBuy.filter((i) => i !== item);
  const at = beforeItemId === null ? rest.length : rest.findIndex((i) => i.itemId === beforeItemId);
  return at < 0 ? list : { ...list, toBuy: [...rest.slice(0, at), item, ...rest.slice(at)] };
}
