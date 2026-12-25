import type { FoodState, Macros, ReadOptions } from './base-catalog.ts';

/** A product the families registered and the catalog does not have (RF-BKO-CATBASE-006). It never says which families. */
export interface FoodSuggestion {
  readonly id: string;
  readonly name: string;
  readonly barcode: string | null;
  /** `null` when a value is missing. */
  readonly values: Macros | null;
  readonly state: FoodState;
  readonly families: number;
  readonly sentAt: Date;
  /** Item that looks like it. */
  readonly similarTo: string | null;
}

export interface SuggestionPage {
  readonly suggestions: readonly FoodSuggestion[];
  readonly nextCursor: string | null;
}

export type SuggestionDecision = { readonly type: 'approve' } | { readonly type: 'reject' } | { readonly type: 'merge'; readonly itemId: string };

export interface SuggestionReview {
  readonly suggestion: FoodSuggestion;
  readonly decision: SuggestionDecision;
  readonly reason: string;
}

/** Port: the queue, oldest first. Reviews reject with `CatalogRefusal`. */
export interface SuggestionQueue {
  list(options?: ReadOptions & { readonly cursor?: string | undefined }): Promise<SuggestionPage>;
  prepareReview(review: SuggestionReview): Promise<string>;
  review(review: SuggestionReview, confirmationId: string): Promise<void>;
}
