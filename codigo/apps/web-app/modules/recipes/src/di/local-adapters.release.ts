// Release twin of `local-adapters.local.ts` (ADR-0067): what the production build of the recipes module gets instead of
// the fake. Same exports, no simulated code.
import type { RecipeRepository } from '../domain/recipe-repository.ts';

export const localRepository: (() => RecipeRepository) | undefined = undefined;
