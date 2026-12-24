export interface RecipeRef {
  readonly familyId: string;
  readonly recipeId: string;
}

/** Where the items of the base catalog are used, in every family. */
export interface RecipeUsage {
  recipesWith(foodIds: ReadonlySet<string>): AsyncIterable<RecipeRef>;
}
