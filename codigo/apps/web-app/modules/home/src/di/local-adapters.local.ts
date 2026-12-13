// Local-only adapters of the home module (ADR-0067): the dev server (pnpm local:up, standalone) and the tests load this
// file; the production build (dev and prod artifacts) swaps it for `local-adapters.release.ts`, so the fake and its
// fictitious data never reach a published bundle.
import { createFakeDayHighlightRepository } from '../adapters/outbound/fake-day-highlight-repository.ts';
import type { DayHighlightRepository } from '../domain/day-highlight-repository.ts';

/** Fake repository of the local build; `undefined` in the release build. */
export const localRepository: (() => DayHighlightRepository) | undefined = createFakeDayHighlightRepository;
