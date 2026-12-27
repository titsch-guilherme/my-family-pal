// The products the families registered for want of a match (RF-BKO-CATBASE-006, RN-BKO-CATBASE-009). A suggestion says how many
// families registered it, never which ones.
import { ConflictError, NotFoundError } from '@mfp/service-kit/errors';
import { reviseItem, type BaseItem, type BaseItemChanges } from './base-catalog.ts';
import type { FamilyFood, FoodValues } from './food.ts';

/** `duplicate`: the product is an item the catalog already has. */
export type SuggestionState = 'pending' | 'approved' | 'rejected' | 'duplicate';

export interface FoodSuggestion {
  /** The code itself: one suggestion for each, whoever typed it, and a reviewed one does not come back. */
  readonly suggestionId: string;
  readonly state: SuggestionState;
  /** What the first family typed. */
  readonly values: FoodValues;
  readonly families: number;
  readonly firstSeenAt: string;
}

/** How a suggestion leaves the queue. The reason is the operator's; the families never see it. */
export interface Settlement {
  readonly suggestionId: string;
  readonly firstSeenAt: string;
  readonly state: Exclude<SuggestionState, 'pending'>;
  /** The item it became, or the one it repeats. */
  readonly baseFoodId: string | null;
  readonly operatorId: string;
  readonly reason: string;
  readonly at: string;
}

const withoutZeros = (barcode: string): string => barcode.replace(/^0+(?=.)/, '');

/** The same code with and without the zeros that make a UPC-A an EAN-13 or a GTIN-14. */
export const barcodeForms = (barcode: string): string[] => {
  const code = withoutZeros(barcode);
  return [...new Set([barcode, ...[8, 12, 13, 14].filter((length) => length >= code.length).map((length) => code.padStart(length, '0'))])];
};

/** Only what has a code: without it, there is nothing to tell a product in the shops from a family's own dish. */
export function suggestionOf(food: FamilyFood, now: Date): FoodSuggestion | undefined {
  if (food.barcode === null || food.fromBaseFoodId !== null) return undefined;
  const { name, brand, barcode, state, category, per100, nutrientsPer100, measures, defaultMeasureId, allergens, notForDiets } = food;
  return {
    suggestionId: withoutZeros(food.barcode),
    state: 'pending',
    values: { name, brand, barcode, state, category, per100, nutrientsPer100, measures, defaultMeasureId, allergens, notForDiets },
    families: 1,
    firstSeenAt: now.toISOString(),
  };
}

export function pendingSuggestion(suggestion: FoodSuggestion | undefined): FoodSuggestion {
  if (!suggestion) throw new NotFoundError('Sugestão não encontrada.', 'suggestion_not_found');
  if (suggestion.state !== 'pending') throw new ConflictError('Esta sugestão já foi revisada.', 'suggestion_already_reviewed');
  return suggestion;
}

/** The item an approval creates, with what the operator corrected. It comes without the seal (RN-BKO-CATBASE-007). */
export function approvedItem({ values }: FoodSuggestion, edits: BaseItemChanges | undefined, nextId: () => string): BaseItem {
  const item: BaseItem = { foodId: nextId(), ...values, active: true, verified: false, source: 'reviewed-suggestion' };
  return (edits && reviseItem(item, edits, false, nextId)?.item) ?? item;
}
