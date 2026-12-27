import type { BaseRecipeView } from '../../../domain/base-recipe-view.ts';
import { type BaseFoodView, type FamilyFoodView, matches, normalize } from '../../../domain/food-view.ts';
import type { BaseCatalogSource, BaseRecipeSource, BaseSearch, DocProgress, FoodReadModel, MirroredKind, MirroredRecord, ReadModel, WriteModelSource } from '../../../ports/read-model.ts';
import { MemoryMirror } from './memory-mirror.ts';

const key = (familyId: string, foodId: string) => `${familyId}#${foodId}`;

/** In-memory read model (local and tests): family foods, the mirrored records and the family directory. */
export class MemoryReadModel extends MemoryMirror implements FoodReadModel, ReadModel {
  readonly foods = new Map<string, FamilyFoodView>();
  readonly removedFoods = new Set<string>();

  async getFamilyFood(familyId: string, foodId: string) {
    const found = this.foods.get(key(familyId, foodId));
    return found ? structuredClone(found) : undefined;
  }

  async listFamilyFoods(familyId: string) {
    return [...this.foods.values()].filter((f) => f.familyId === familyId).map((f) => structuredClone(f));
  }

  async putFamilyFoodIfNewer(view: FamilyFoodView): Promise<'applied' | 'skipped'> {
    if (this.removedFoods.has(key(view.familyId, view.foodId))) return 'skipped';
    const current = this.foods.get(key(view.familyId, view.foodId));
    if (current && current.version >= view.version) return 'skipped';
    this.foods.set(key(view.familyId, view.foodId), structuredClone(view));
    return 'applied';
  }

  async deleteFamilyFood(familyId: string, foodId: string) {
    this.foods.delete(key(familyId, foodId));
    this.removedFoods.add(key(familyId, foodId));
  }

  async progressOf(familyId: string, kind: 'food' | MirroredKind, id: string): Promise<DocProgress> {
    if (kind === 'food') {
      if (this.removedFoods.has(key(familyId, id))) return 'removed';
      const food = this.foods.get(key(familyId, id));
      return food && { version: food.version };
    }
    const found = this.records.get(`${familyId}#${kind}#${id}`);
    return found && (found.deleted ? 'removed' : { version: found.version });
  }
}

/** Write model stand-in for tests: the command side's records, by family and food. */
export class MemoryWriteModelSource implements WriteModelSource {
  readonly foods = new Map<string, FamilyFoodView>();
  readonly records = new Map<string, MirroredRecord>();

  putRecord(record: MirroredRecord) {
    this.records.set(`${record.familyId}#${record.kind}#${record.id}`, record);
  }

  removeRecord(familyId: string, kind: MirroredKind, id: string) {
    this.records.delete(`${familyId}#${kind}#${id}`);
  }

  async listRecords(familyId: string, kind: MirroredKind, idPrefix: string) {
    const prefix = `${familyId}#${kind}#${idPrefix}`;
    return [...this.records.entries()].filter(([k]) => k.startsWith(prefix)).sort(([a], [b]) => a.localeCompare(b)).map(([, r]) => r);
  }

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

  async search(q: BaseSearch) {
    const all = [...this.#items.values()]
      .filter((b) => b.active && !q.exclude.has(b.foodId) && (q.category === undefined || b.category === q.category) && matches(b, q.needle))
      .sort((a, b) => normalize(a.name).localeCompare(normalize(b.name)));
    return { items: all.slice(q.offset, q.offset + q.limit), total: all.length };
  }

  async get(foodId: string) {
    return this.#items.get(foodId);
  }

  async getMany(foodIds: ReadonlyArray<string>) {
    return new Map(foodIds.flatMap((id) => (this.#items.has(id) ? [[id, this.#items.get(id)!] as const] : [])));
  }

  async byBarcode(barcode: string) {
    return [...this.#items.values()].find((b) => b.active && b.barcode === barcode);
  }
}

export class MemoryBaseRecipes implements BaseRecipeSource {
  readonly #items: ReadonlyArray<BaseRecipeView>;

  constructor(items: ReadonlyArray<BaseRecipeView>) {
    this.#items = items;
  }

  async list() {
    return this.#items;
  }
}
