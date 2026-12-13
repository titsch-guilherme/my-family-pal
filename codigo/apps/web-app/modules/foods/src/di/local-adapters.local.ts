// Local-only adapters of the foods module (ADR-0067): the dev server (pnpm local:up, standalone) and the tests load this
// file; the production build (dev and prod artifacts) swaps it for `local-adapters.release.ts`, so the fake and its
// fictitious data never reach a published bundle.
import { createFakeFoodRepository } from '../adapters/outbound/fake-food-repository.ts';
import type { FoodRepository } from '../domain/food-repository.ts';

/** Fake repository of the local build; `undefined` in the release build. */
export const localRepository: (() => FoodRepository) | undefined = createFakeFoodRepository;
