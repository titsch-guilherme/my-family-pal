// Release twin of `local-adapters.local.ts` (ADR-0067): what the production build of the assistant module gets instead of
// the fake. Same exports, no simulated code.
import type { AssistantSuggestionRepository } from '../domain/assistant-suggestion-repository.ts';

export const localRepository: (() => AssistantSuggestionRepository) | undefined = undefined;
