// Release twin of `local-adapters.local.ts` (ADR-0067): what the production build of the home module gets instead of
// the fake. Same exports, no simulated code.
import type { DayHighlightRepository } from '../domain/day-highlight-repository.ts';

export const localRepository: (() => DayHighlightRepository) | undefined = undefined;
