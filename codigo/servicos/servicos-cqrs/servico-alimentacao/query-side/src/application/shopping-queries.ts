// Query of the family's shopping list (QRY-GetShoppingList). Any member with an account reads it
// (RN-ALI-COMPRAS-013). What only time changes is applied here, because the command side saves it on the next change:
// an ended week leaves the lines (RN-ALI-COMPRAS-009) and a bought item goes away after 30 days (RN-ALI-COMPRAS-012).

import type { Actor } from '@mfp/service-kit';
import { memberOf } from '../domain/access.ts';
import { addDays } from '../domain/dates.ts';
import { localDateOf } from '../domain/local-date.ts';
import type { ReadModel } from '../ports/read-model.ts';

export interface ShoppingListQuery {
  readonly actor: Actor;
  readonly familyId: string;
  readonly timeZone: string;
}

const LIST_ID = 'list';
const CHECKED_DAYS = 30;

type StoredItem = { readonly itemId: string; readonly checkedAt?: string } & (
  | { readonly kind: 'written'; readonly text: string }
  | {
      readonly kind: 'menu';
      readonly foodId: string;
      readonly name: string;
      readonly unit: 'g' | 'mL';
      readonly measure: { readonly measureId: string; readonly measureName: string; readonly baseAmount: number } | null;
      readonly weeks: Readonly<Record<string, number>>;
      readonly loose: number;
    }
);

/** The list as the command side stores it (only what the query reads). */
export interface ShoppingListRecord {
  readonly toBuy: ReadonlyArray<StoredItem>;
  readonly checked: ReadonlyArray<StoredItem>;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

/** An item as the contract answers it. */
type ItemView = { readonly itemId: string; readonly checkedAt?: string } & (
  | { readonly kind: 'written'; readonly text: string }
  | {
      readonly kind: 'menu';
      readonly food: { readonly foodId: string; readonly name: string };
      readonly amount: { readonly value: number; readonly unit: 'g' | 'mL'; readonly measure?: { readonly quantity: number; readonly measureId: string; readonly measureName: string } };
    }
);

/** The item as the contract answers it, or nothing when its amount is gone with the weeks that ended. */
const itemView = (item: StoredItem, counts: (week: string) => boolean): ItemView[] => {
  const checked = item.checkedAt ? { checkedAt: item.checkedAt } : {};
  if (item.kind === 'written') return [{ itemId: item.itemId, kind: item.kind, text: item.text, ...checked }];
  const value = round2(Object.entries(item.weeks).reduce((sum, [week, amount]) => (counts(week) ? sum + amount : sum), item.loose));
  if (value <= 0) return [];
  const { measure } = item;
  return [
    {
      itemId: item.itemId,
      kind: item.kind,
      food: { foodId: item.foodId, name: item.name },
      amount: {
        value,
        unit: item.unit,
        ...(measure ? { measure: { quantity: Math.max(0.01, round2(value / measure.baseAmount)), measureId: measure.measureId, measureName: measure.measureName } } : {}),
      },
      ...checked,
    },
  ];
};

export function createShoppingQueries(views: ReadModel, clock: { now(): Date }) {
  return {
    /** QRY-GetShoppingList (RF-ALI-COMPRAS-001). `ready: false` until the list exists: the client prepares it. */
    getShoppingList: async (q: ShoppingListQuery) => {
      await memberOf(views, q.actor, q.familyId);
      const list = await views.getRecord<ShoppingListRecord>(q.familyId, 'shopping', LIST_ID);
      if (!list) return { ready: false, toBuy: [], checked: [] };
      const now = clock.now();
      const today = localDateOf(now, q.timeZone);
      const since = new Date(now.getTime() - CHECKED_DAYS * 86_400_000).toISOString();
      return {
        ready: true,
        toBuy: list.toBuy.flatMap((i) => itemView(i, (week) => addDays(week, 6) >= today)),
        checked: list.checked.filter((i) => i.checkedAt! > since).flatMap((i) => itemView(i, () => true)),
      };
    },
  };
}
