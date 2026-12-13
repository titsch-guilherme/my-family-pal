// Release twin of `local-adapters.local.ts` (ADR-0067): what the production build of the foods module gets instead of
// the fake. Same exports, no simulated code.
import type { FoodRepository } from '../domain/food-repository.ts';

export const localRepository: (() => FoodRepository) | undefined = undefined;
