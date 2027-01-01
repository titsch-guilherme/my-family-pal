import type { DiaryChanges, DietaryRestrictions, FoodDiary, LogItem, Meal, MemberTargets, PlannedReplacement, RecentAndFavorites, RecipeHit, Suggestion, SuggestionHealthWrites, SuggestionParams, TargetsInput } from './diary.ts';
import type { IngredientAmount } from './dish.ts';
import type { CompositeFoodInput, FoodDetail, FoodInput, FoodPage, FoodsContext, Macros, MeasureKind, MenuMealId } from './food.ts';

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
/** One item of a planned meal with several: what the menu has for the member, unless said otherwise. */
export interface PlannedItemLog {
  readonly itemId: string;
  readonly quantity?: number;
  readonly replacement?: PlannedReplacement;
  readonly ingredientAmounts?: readonly IngredientAmount[];
}

export interface FoodsGateway {
  getContext(call?: Call): Promise<FoodsContext | null>;
  /** QRY-SearchFoods; without text it lists the catalog (DEC-071). */
  searchFoods(familyId: string, params: { readonly text?: string; readonly category?: string; readonly cursor?: string }, call?: Call): Promise<FoodPage>;
  getFood(familyId: string, foodId: string, call?: Call): Promise<FoodDetail>;
  /** QRY-LookupFoodByBarcode: the family's or the base's food with the code; `canCreate` when nobody has it (DEC-741). */
  lookupFoodByBarcode(familyId: string, barcode: string, call?: Call): Promise<{ readonly foodId: string | null; readonly canCreate: boolean }>;
  createFood(familyId: string, input: FoodInput): Promise<{ foodId: string }>;
  /** CMD-CreateCompositeFood, CMD-UpdateCompositeFood: a food made of others (RF-ALI-ALIMENTO-018). */
  createCompositeFood(familyId: string, input: CompositeFoodInput): Promise<{ foodId: string }>;
  updateCompositeFood(familyId: string, foodId: string, changes: Omit<CompositeFoodInput, 'menuMeals'>): Promise<void>;
  /** `defaultMeasure`: the portion picked on the detail (RF-ALI-ALIMENTO-004 C01); absent keeps the base item's. */
  addFoodToFamilyCatalog(familyId: string, baseFoodId: string, defaultMeasure?: NewMeasure): Promise<{ foodId: string }>;
  updateFood(familyId: string, foodId: string, changes: { readonly name?: string; readonly category?: string; readonly values?: Macros; readonly nutrients?: Readonly<Record<string, number>> }): Promise<void>;
  deleteFood(familyId: string, foodId: string): Promise<void>;
  addFoodMeasure(familyId: string, foodId: string, measure: NewMeasure): Promise<void>;
  setFoodAllergens(familyId: string, foodId: string, allergens: readonly string[], notForDiets: readonly string[]): Promise<void>;
  /** CMD-SetFoodMenuMeals: the meals the generated menu can use the food in, of the family or of the base catalog (RF-ALI-ALIMENTO-019). */
  setFoodMenuMeals(familyId: string, foodId: string, meals: readonly MenuMealId[]): Promise<void>;

  // Diary, targets and restrictions of a member (RF-ALI-DIARIO-*, RF-ALI-MACRO-*, RF-ALI-RESTRICAO-*).
  getFoodDiary(familyId: string, memberId: string, date: string, call?: Call): Promise<FoodDiary>;
  listRecentAndFavoriteItems(familyId: string, memberId: string, call?: Call): Promise<RecentAndFavorites>;
  logFood(familyId: string, input: { readonly memberId: string; readonly date: string; readonly meal: Meal; readonly items: readonly LogItem[] }): Promise<{ entryIds: string[]; warnings: string[] }>;
  updateDiaryEntry(familyId: string, entryId: string, changes: DiaryChanges): Promise<void>;
  deleteDiaryEntry(familyId: string, entryId: string): Promise<void>;
  /** "Comi o planejado": the meal of the approved menu with the member's serving (RF-ALI-DIARIO-006, DEC-104 item 11). */
  logPlannedMeal(
    familyId: string,
    input: { readonly memberId: string; readonly date: string; readonly meal: Meal; readonly servings?: number; readonly replacement?: PlannedReplacement; readonly ingredientAmounts?: readonly IngredientAmount[]; readonly items?: readonly PlannedItemLog[] },
  ): Promise<{ entryIds: string[] }>;
  copyDiaryMeal(familyId: string, input: { readonly memberId: string; readonly fromDate: string; readonly fromMeal: Meal; readonly toDate: string; readonly toMeal: Meal }): Promise<{ entryIds: string[] }>;
  /** Family recipes in the search of "Adicionar alimento" (RF-ALI-DIARIO-005 C02). */
  searchRecipes(familyId: string, text: string, call?: Call): Promise<{ readonly items: readonly RecipeHit[] }>;
  getRecipe(familyId: string, recipeId: string, call?: Call): Promise<RecipeHit>;
  setFavoriteItem(familyId: string, memberId: string, itemKind: 'food' | 'recipe', itemId: string, favorite: boolean): Promise<void>;
  getMemberMacroTargets(familyId: string, memberId: string, includeHistory: boolean, call?: Call): Promise<MemberTargets>;
  setMemberMacroTargets(familyId: string, memberId: string, targets: TargetsInput): Promise<void>;
  deleteMemberMacroTargets(familyId: string, memberId: string): Promise<void>;
  /** CMD-SetDailyFood (RF-ALI-MACRO-013): sets how much of the food the member eats every day; `null` takes it off the list. */
  setDailyFood(familyId: string, memberId: string, foodId: string, amount: { readonly measureId: string; readonly quantity: number } | null): Promise<void>;
  /** QRY-CalculateSuggestedMacroTargets (RF-ALI-MACRO-010): an adult's suggestion; never a dependent's. */
  calculateSuggestedMacroTargets(familyId: string, memberId: string, params: SuggestionParams, call?: Call): Promise<Suggestion>;
  /** Saved name of the member's active weight goal, from the health area's goal query (QRY-ListGoals); null without one. */
  getActiveWeightGoalTitle(familyId: string, memberId: string, call?: Call): Promise<string | null>;
  /** Health area commands behind "Usar esta meta" (RN-ALI-MACRO-014, -015): weight record, weight goal and profile. */
  writeSuggestionHealth(familyId: string, memberId: string, writes: SuggestionHealthWrites, today: string): Promise<void>;
  getDietaryRestrictions(familyId: string, memberId: string, call?: Call): Promise<DietaryRestrictions>;
  setDietaryRestrictions(familyId: string, memberId: string, diet: string | null, restrictions: readonly string[]): Promise<void>;
}

/** Error codes of the service the screens explain (problem+json `code`). */
export class FoodsError extends Error {
  readonly code: string;
  /** What the refusal names (problem+json `errors[].detail`), e.g. the recipes that use a food. */
  readonly details: readonly string[];
  constructor(code: string, message = code, details: readonly string[] = []) {
    super(message);
    this.code = code;
    this.details = details;
  }
}
