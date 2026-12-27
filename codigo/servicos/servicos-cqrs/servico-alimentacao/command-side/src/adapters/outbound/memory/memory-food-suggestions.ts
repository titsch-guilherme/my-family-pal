import type { FoodSuggestion, Settlement } from '../../../domain/food-suggestion.ts';
import type { FoodSuggestionStore } from '../../../ports/food-suggestions.ts';

/** In-memory adapter: tests and local runs. */
export class MemoryFoodSuggestions implements FoodSuggestionStore {
  readonly suggestions = new Map<string, FoodSuggestion>();
  readonly settled: Settlement[] = [];
  readonly #counted = new Set<string>();

  async add(familyId: string, suggestion: FoodSuggestion): Promise<boolean> {
    const mark = `${familyId}#${suggestion.suggestionId}`;
    if (this.#counted.has(mark)) return false;
    this.#counted.add(mark);
    const known = this.suggestions.get(suggestion.suggestionId);
    this.suggestions.set(suggestion.suggestionId, known ? { ...known, families: known.families + 1 } : suggestion);
    return true;
  }

  async findMany(suggestionIds: ReadonlyArray<string>): Promise<ReadonlyMap<string, FoodSuggestion>> {
    return new Map(suggestionIds.flatMap((id) => (this.suggestions.has(id) ? [[id, this.suggestions.get(id)!] as const] : [])));
  }

  async settle(settlement: Settlement): Promise<boolean> {
    const found = this.suggestions.get(settlement.suggestionId);
    if (found?.state !== 'pending') return false;
    this.suggestions.set(settlement.suggestionId, { ...found, state: settlement.state });
    this.settled.push(settlement);
    return true;
  }
}
