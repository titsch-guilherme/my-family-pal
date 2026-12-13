import type { FoodDetail, FoodInput, FoodPage, FoodsContext, Macros, MeasureKind } from './food.ts';

export interface NewMeasure {
  readonly measureId?: string;
  readonly kind: MeasureKind;
  readonly name?: string;
  readonly baseAmount: number;
}

export interface Call {
  readonly signal?: AbortSignal;
}

/** Outbound port of the foods module: servico-alimentacao (codigo/contratos/nutrition) and the user's context. */
export interface FoodsGateway {
  getContext(call?: Call): Promise<FoodsContext | null>;
  /** QRY-SearchFoods; without text it lists the catalog (DEC-071). */
  searchFoods(familyId: string, params: { readonly text?: string; readonly category?: string; readonly cursor?: string }, call?: Call): Promise<FoodPage>;
  getFood(familyId: string, foodId: string, call?: Call): Promise<FoodDetail>;
  createFood(familyId: string, input: FoodInput): Promise<{ foodId: string }>;
  /** `defaultMeasure`: the portion picked on the detail (RF-ALI-ALIMENTO-004 C01); absent keeps the base item's. */
  addFoodToFamilyCatalog(familyId: string, baseFoodId: string, defaultMeasure?: NewMeasure): Promise<{ foodId: string }>;
  updateFood(familyId: string, foodId: string, changes: { readonly name?: string; readonly category?: string; readonly values?: Macros; readonly nutrients?: Readonly<Record<string, number>> }): Promise<void>;
  deleteFood(familyId: string, foodId: string): Promise<void>;
  addFoodMeasure(familyId: string, foodId: string, measure: NewMeasure): Promise<void>;
  setFoodAllergens(familyId: string, foodId: string, allergens: readonly string[], notForDiets: readonly string[]): Promise<void>;
}

/** Error codes of the service the screens explain (problem+json `code`). */
export class FoodsError extends Error {
  readonly code: string;
  constructor(code: string, message = code) {
    super(message);
    this.code = code;
  }
}
