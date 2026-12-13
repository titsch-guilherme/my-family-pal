import type { BaseFoodView, FamilyFoodView } from '../domain/food-view.ts';

/**
 * Read model (table `-read`): family foods, projected from the write table. Every read REQUIRES the family id
 * (ADR-0020). Writes are done only by the projector and only move forward (`IfNewer`).
 */
export interface FoodReadModel {
  getFamilyFood(familyId: string, foodId: string): Promise<FamilyFoodView | undefined>;
  listFamilyFoods(familyId: string): Promise<FamilyFoodView[]>;
  putFamilyFoodIfNewer(view: FamilyFoodView): Promise<'applied' | 'skipped'>;
  deleteFamilyFood(familyId: string, foodId: string): Promise<void>;
}

/** Base catalog (ADR-0046): operator-kept reference data, the service's own versioned copy. Read only. */
export interface BaseCatalogSource {
  list(): Promise<BaseFoodView[]>;
  get(foodId: string): Promise<BaseFoodView | undefined>;
}

/** Current state an event points to, read from the service's own write table (the events stay thin, RNF-PRIV-004). */
export interface WriteModelSource {
  getFamilyFood(familyId: string, foodId: string): Promise<FamilyFoodView | undefined>;
}
