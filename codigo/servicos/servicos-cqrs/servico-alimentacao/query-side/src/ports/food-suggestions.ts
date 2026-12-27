import type { StoredSuggestion } from '../domain/food-suggestion.ts';

export interface FoodSuggestions {
  /** Oldest first, from `after` on (exclusive). `next`: where the following page starts. */
  pending(options: { readonly after?: string | undefined; readonly limit: number }): Promise<{ readonly suggestions: ReadonlyArray<StoredSuggestion>; readonly next: string | undefined }>;
}
