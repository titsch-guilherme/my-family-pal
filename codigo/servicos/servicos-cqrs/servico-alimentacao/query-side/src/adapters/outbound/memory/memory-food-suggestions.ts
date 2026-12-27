import type { StoredSuggestion } from '../../../domain/food-suggestion.ts';
import type { FoodSuggestions } from '../../../ports/food-suggestions.ts';

/** In-memory adapter: tests and local runs. */
export class MemoryFoodSuggestions implements FoodSuggestions {
  readonly #suggestions: ReadonlyArray<StoredSuggestion>;

  constructor(suggestions: ReadonlyArray<StoredSuggestion> = []) {
    this.#suggestions = suggestions;
  }

  async pending({ after = '', limit }: Parameters<FoodSuggestions['pending']>[0]): ReturnType<FoodSuggestions['pending']> {
    const keyOf = ({ firstSeenAt, suggestionId }: StoredSuggestion) => `${firstSeenAt}#${suggestionId}`;
    const rows = this.#suggestions
      .filter((suggestion) => suggestion.state === 'pending' && keyOf(suggestion) > after)
      .sort((a, b) => (keyOf(a) < keyOf(b) ? -1 : 1));
    const suggestions = rows.slice(0, limit);
    const last = suggestions.at(-1);
    return { suggestions, next: rows.length > limit && last ? keyOf(last) : undefined };
  }
}
