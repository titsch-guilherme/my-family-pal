// Local-only adapters of the assistant module (ADR-0067): the dev server (pnpm local:up, standalone) and the tests load this
// file; the production build (dev and prod artifacts) swaps it for `local-adapters.release.ts`, so the fake and its
// fictitious data never reach a published bundle.
import { createFakeAssistantSuggestionRepository } from '../adapters/outbound/fake-assistant-suggestion-repository.ts';
import type { AssistantSuggestionRepository } from '../domain/assistant-suggestion-repository.ts';

/** Fake repository of the local build; `undefined` in the release build. */
export const localRepository: (() => AssistantSuggestionRepository) | undefined = createFakeAssistantSuggestionRepository;
