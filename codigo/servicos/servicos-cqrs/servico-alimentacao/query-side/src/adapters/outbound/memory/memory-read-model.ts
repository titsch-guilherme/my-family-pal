import type { BaseFoodView, FamilyFoodView } from '../../../domain/food-view.ts';
import type { BaseCatalogSource, FoodReadModel, WriteModelSource } from '../../../ports/read-model.ts';

const key = (familyId: string, foodId: string) => `${familyId}#${foodId}`;

/** In-memory read model (local and tests). */
export class MemoryReadModel implements FoodReadModel {
  readonly foods = new Map<string, FamilyFoodView>();

  async getFamilyFood(familyId: string, foodId: string) {
    const found = this.foods.get(key(familyId, foodId));
    return found ? structuredClone(found) : undefined;
  }

  async listFamilyFoods(familyId: string) {
    return [...this.foods.values()].filter((f) => f.familyId === familyId).map((f) => structuredClone(f));
  }

  async putFamilyFoodIfNewer(view: FamilyFoodView): Promise<'applied' | 'skipped'> {
    const current = this.foods.get(key(view.familyId, view.foodId));
    if (current && current.version >= view.version) return 'skipped';
    this.foods.set(key(view.familyId, view.foodId), structuredClone(view));
    return 'applied';
  }

  async deleteFamilyFood(familyId: string, foodId: string) {
    this.foods.delete(key(familyId, foodId));
  }
}

/** Write model stand-in for tests: the command side's records, by family and food. */
export class MemoryWriteModelSource implements WriteModelSource {
  readonly foods = new Map<string, FamilyFoodView>();

  put(view: FamilyFoodView) {
    this.foods.set(key(view.familyId, view.foodId), view);
  }

  remove(familyId: string, foodId: string) {
    this.foods.delete(key(familyId, foodId));
  }

  async getFamilyFood(familyId: string, foodId: string) {
    return this.foods.get(key(familyId, foodId));
  }
}

export class MemoryBaseCatalog implements BaseCatalogSource {
  readonly #items: Map<string, BaseFoodView>;

  constructor(items: ReadonlyArray<BaseFoodView>) {
    this.#items = new Map(items.map((i) => [i.foodId, i]));
  }

  async list() {
    return [...this.#items.values()];
  }

  async get(foodId: string) {
    return this.#items.get(foodId);
  }
}
