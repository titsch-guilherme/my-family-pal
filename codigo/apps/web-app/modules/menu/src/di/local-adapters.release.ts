// Release twin of `local-adapters.local.ts` (ADR-0067): what the production build of the menu module gets instead of
// the fake. Same exports, no simulated code.
import type { PlannedMealRepository } from '../domain/planned-meal-repository.ts';

export const localRepository: (() => PlannedMealRepository) | undefined = undefined;
