import type { HistoryEntry, ManagedBaseFood } from '../../../domain/base-catalog.ts';
import type { HistoryPage, ManagedBaseCatalog } from '../../../ports/base-catalog-management.ts';

/** In-memory adapter: tests and local runs. */
export class MemoryManagedBaseCatalog implements ManagedBaseCatalog {
  readonly #foods: ReadonlyArray<ManagedBaseFood>;
  readonly #history: Readonly<Record<string, ReadonlyArray<HistoryEntry>>>;

  constructor(foods: ReadonlyArray<ManagedBaseFood>, history: Readonly<Record<string, ReadonlyArray<HistoryEntry>>> = {}) {
    this.#foods = foods;
    this.#history = history;
  }

  async list(): Promise<ReadonlyArray<ManagedBaseFood>> {
    return this.#foods;
  }

  async get(foodId: string): Promise<ManagedBaseFood | undefined> {
    return this.#foods.find((food) => food.foodId === foodId);
  }

  async history(foodId: string, { limit, before = Infinity }: HistoryPage): Promise<ReadonlyArray<HistoryEntry>> {
    return (this.#history[foodId] ?? []).filter(({ version }) => version < before).sort((a, b) => b.version - a.version).slice(0, limit);
  }
}
