import type { AppRecipeDetail, AppRecipeSummary, FoodDetail, FoodSummary, Meal, MemberRestrictions, RecipeDetail, RecipeInput, RecipeSummary, RecipesContext } from './recipe.ts';

export interface Call {
  readonly signal?: AbortSignal;
}

/** Outbound port of the recipes module: servico-alimentacao (codigo/contratos/nutrition) and the user's context. */
export interface RecipesGateway {
  getContext(call?: Call): Promise<RecipesContext | null>;
  /** QRY-SearchRecipes; without text it lists them all, ordered by name. */
  searchRecipes(familyId: string, params: { readonly text?: string; readonly meal?: Meal }, call?: Call): Promise<{ readonly items: readonly RecipeSummary[] }>;
  getRecipe(familyId: string, recipeId: string, call?: Call): Promise<RecipeDetail>;
  /** QRY-SearchBaseRecipes: the recipes of the app, ordered by name (RF-ALI-RECEITA-010). */
  searchAppRecipes(familyId: string, params: { readonly text?: string }, call?: Call): Promise<{ readonly items: readonly AppRecipeSummary[] }>;
  getAppRecipe(familyId: string, baseRecipeId: string, call?: Call): Promise<AppRecipeDetail>;
  /** CMD-AddRecipeToFamily: copies it to the family; `already-in-family` while the copy exists. */
  addAppRecipeToFamily(familyId: string, baseRecipeId: string): Promise<{ recipeId: string }>;
  createRecipe(familyId: string, input: RecipeInput): Promise<{ recipeId: string }>;
  updateRecipe(familyId: string, recipeId: string, changes: Partial<RecipeInput>): Promise<void>;
  deleteRecipe(familyId: string, recipeId: string): Promise<void>;
  /** QRY-SearchFoods, for the ingredients. */
  searchFoods(familyId: string, text: string, call?: Call): Promise<{ readonly items: readonly FoodSummary[] }>;
  /** QRY-LookupFoodByBarcode: the family's or the base's food with the code; `canCreate` when nobody has it (DEC-741). */
  lookupFoodByBarcode(familyId: string, barcode: string, call?: Call): Promise<{ readonly foodId: string | null; readonly canCreate: boolean }>;
  getFood(familyId: string, foodId: string, call?: Call): Promise<FoodDetail>;
  /** The family's favorite recipes (QRY-ListRecentAndFavoriteItems, items of kind recipe). */
  listFavoriteRecipes(familyId: string, memberId: string, call?: Call): Promise<readonly string[]>;
  setFavoriteRecipe(familyId: string, memberId: string, recipeId: string, favorite: boolean): Promise<void>;
  getDietaryRestrictions(familyId: string, memberId: string, call?: Call): Promise<MemberRestrictions>;
}

/** Error codes of the service the screens explain (problem+json `code`). */
export class RecipesError extends Error {
  readonly code: string;
  constructor(code: string, message = code) {
    super(message);
    this.code = code;
  }
}
