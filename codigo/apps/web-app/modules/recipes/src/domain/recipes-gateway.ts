import type { FoodDetail, FoodSummary, Meal, MemberRestrictions, RecipeDetail, RecipeInput, RecipePage, RecipesContext } from './recipe.ts';

export interface Call {
  readonly signal?: AbortSignal;
}

/** Outbound port of the recipes module: servico-alimentacao (codigo/contratos/nutrition) and the user's context. */
export interface RecipesGateway {
  getContext(call?: Call): Promise<RecipesContext | null>;
  /** QRY-SearchRecipes; without text it lists them all, ordered by name. */
  searchRecipes(familyId: string, params: { readonly text?: string; readonly meal?: Meal; readonly cursor?: string }, call?: Call): Promise<RecipePage>;
  getRecipe(familyId: string, recipeId: string, call?: Call): Promise<RecipeDetail>;
  createRecipe(familyId: string, input: RecipeInput): Promise<{ recipeId: string }>;
  updateRecipe(familyId: string, recipeId: string, changes: Partial<RecipeInput>): Promise<void>;
  deleteRecipe(familyId: string, recipeId: string): Promise<void>;
  /** QRY-SearchFoods, for the ingredients. */
  searchFoods(familyId: string, text: string, call?: Call): Promise<{ readonly items: readonly FoodSummary[] }>;
  getFood(familyId: string, foodId: string, call?: Call): Promise<FoodDetail>;
  /** The member's favorite recipes (QRY-ListRecentAndFavoriteItems, items of kind recipe). */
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
