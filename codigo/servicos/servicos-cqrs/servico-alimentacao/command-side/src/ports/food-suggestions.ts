import type { IdempotencyRecord } from '@mfp/service-kit';
import type { FoodSuggestion, Settlement } from '../domain/food-suggestion.ts';

export interface FoodSuggestionStore {
  /**
   * Puts the product in the queue, or counts one more family if someone suggested it before. `false` when this family already
   * counts: only its own partition remembers it, so the queue never says who suggested what.
   */
  add(familyId: string, suggestion: FoodSuggestion): Promise<boolean>;
  findMany(suggestionIds: ReadonlyArray<string>): Promise<ReadonlyMap<string, FoodSuggestion>>;
  /** Takes it out of the queue. `false` when someone reviewed it first. */
  settle(settlement: Settlement, idempotency?: IdempotencyRecord): Promise<boolean>;
}
